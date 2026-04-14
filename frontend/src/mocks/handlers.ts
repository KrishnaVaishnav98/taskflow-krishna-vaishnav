import { http, HttpResponse, delay } from 'msw'
import { db } from './db'
import type {
  Task,
  Project,
  AuthResponse,
  ProjectWithTasks,
} from '@/types'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000'

function uuid(): string {
  return crypto.randomUUID()
}

function now(): string {
  return new Date().toISOString()
}

function extractUserId(request: Request): string | null {
  const auth = request.headers.get('Authorization')
  if (!auth?.startsWith('Bearer ')) return null
  try {
    const payload = auth.slice(7).split('.')[1]
    const decoded = JSON.parse(atob(payload))
    return decoded.user_id || null
  } catch {
    return null
  }
}

function createMockJWT(userId: string, email: string): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = btoa(
    JSON.stringify({
      user_id: userId,
      email,
      exp: Math.floor(Date.now() / 1000) + 86400,
    }),
  )
  const signature = btoa('mock-signature')
  return `${header}.${payload}.${signature}`
}

function requireAuth(request: Request): string | ReturnType<typeof HttpResponse.json> {
  const userId = extractUserId(request)
  if (!userId || !db.users.has(userId)) {
    return HttpResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  return userId
}

export const handlers = [
  // ── Auth ────────────────────────────────────────────────
  http.post(`${API_BASE}/auth/register`, async ({ request }) => {
    await delay(300)
    const body = (await request.json()) as Record<string, string>
    const { name, email, password } = body

    const errors: Record<string, string> = {}
    if (!name?.trim()) errors.name = 'is required'
    if (!email?.trim()) errors.email = 'is required'
    if (!password || password.length < 6)
      errors.password = 'must be at least 6 characters'
    if (Object.keys(errors).length > 0) {
      return HttpResponse.json(
        { error: 'validation failed', fields: errors },
        { status: 400 },
      )
    }

    if (db.findUserByEmail(email)) {
      return HttpResponse.json(
        { error: 'validation failed', fields: { email: 'already taken' } },
        { status: 400 },
      )
    }

    const id = uuid()
    const user = { id, name: name.trim(), email: email.trim(), password }
    db.users.set(id, user)

    const token = createMockJWT(id, email)
    const response: AuthResponse = {
      token,
      user: { id, name: user.name, email: user.email },
    }
    return HttpResponse.json(response, { status: 201 })
  }),

  http.post(`${API_BASE}/auth/login`, async ({ request }) => {
    await delay(300)
    const body = (await request.json()) as Record<string, string>
    const { email, password } = body

    const errors: Record<string, string> = {}
    if (!email?.trim()) errors.email = 'is required'
    if (!password) errors.password = 'is required'
    if (Object.keys(errors).length > 0) {
      return HttpResponse.json(
        { error: 'validation failed', fields: errors },
        { status: 400 },
      )
    }

    const user = db.findUserByEmail(email)
    if (!user || user.password !== password) {
      return HttpResponse.json(
        { error: 'invalid email or password' },
        { status: 401 },
      )
    }

    const token = createMockJWT(user.id, user.email)
    const response: AuthResponse = {
      token,
      user: { id: user.id, name: user.name, email: user.email },
    }
    return HttpResponse.json(response, { status: 200 })
  }),

  // ── Users (helper for assignee dropdown) ────────────────
  http.get(`${API_BASE}/users`, async ({ request }) => {
    await delay(200)
    const auth = requireAuth(request)
    if (typeof auth !== 'string') return auth
    return HttpResponse.json({ users: db.getAllUsers() })
  }),

  // ── All tasks (for dashboard, my-tasks, activity) ───────
  http.get(`${API_BASE}/tasks`, async ({ request }) => {
    await delay(300)
    const auth = requireAuth(request)
    if (typeof auth !== 'string') return auth
    return HttpResponse.json({ tasks: db.getAllTasks() })
  }),

  // ── Projects ────────────────────────────────────────────
  http.get(`${API_BASE}/projects`, async ({ request }) => {
    await delay(400)
    const auth = requireAuth(request)
    if (typeof auth !== 'string') return auth

    const projects = db.getProjectsForUser(auth)
    return HttpResponse.json({ projects })
  }),

  http.post(`${API_BASE}/projects`, async ({ request }) => {
    await delay(300)
    const auth = requireAuth(request)
    if (typeof auth !== 'string') return auth

    const body = (await request.json()) as Record<string, string>
    if (!body.name?.trim()) {
      return HttpResponse.json(
        { error: 'validation failed', fields: { name: 'is required' } },
        { status: 400 },
      )
    }

    const project: Project = {
      id: uuid(),
      name: body.name.trim(),
      description: body.description?.trim() || '',
      owner_id: auth,
      created_at: now(),
    }
    db.projects.set(project.id, project)
    return HttpResponse.json(project, { status: 201 })
  }),

  http.get(`${API_BASE}/projects/:id`, async ({ request, params }) => {
    await delay(300)
    const auth = requireAuth(request)
    if (typeof auth !== 'string') return auth

    const project = db.projects.get(params.id as string)
    if (!project) {
      return HttpResponse.json({ error: 'not found' }, { status: 404 })
    }

    const tasks = db.getTasksForProject(project.id)
    const response: ProjectWithTasks = { ...project, tasks }
    return HttpResponse.json(response)
  }),

  http.patch(`${API_BASE}/projects/:id`, async ({ request, params }) => {
    await delay(300)
    const auth = requireAuth(request)
    if (typeof auth !== 'string') return auth

    const project = db.projects.get(params.id as string)
    if (!project) {
      return HttpResponse.json({ error: 'not found' }, { status: 404 })
    }
    if (project.owner_id !== auth) {
      return HttpResponse.json({ error: 'forbidden' }, { status: 403 })
    }

    const body = (await request.json()) as Record<string, string>
    if (body.name !== undefined) project.name = body.name.trim()
    if (body.description !== undefined)
      project.description = body.description.trim()
    db.projects.set(project.id, project)
    return HttpResponse.json(project)
  }),

  http.delete(`${API_BASE}/projects/:id`, async ({ request, params }) => {
    await delay(300)
    const auth = requireAuth(request)
    if (typeof auth !== 'string') return auth

    const project = db.projects.get(params.id as string)
    if (!project) {
      return HttpResponse.json({ error: 'not found' }, { status: 404 })
    }
    if (project.owner_id !== auth) {
      return HttpResponse.json({ error: 'forbidden' }, { status: 403 })
    }

    // Delete associated tasks
    db.getTasksForProject(project.id).forEach((t) => db.tasks.delete(t.id))
    db.projects.delete(project.id)
    return new HttpResponse(null, { status: 204 })
  }),

  // ── Tasks ───────────────────────────────────────────────
  http.get(
    `${API_BASE}/projects/:id/tasks`,
    async ({ request, params }) => {
      await delay(300)
      const auth = requireAuth(request)
      if (typeof auth !== 'string') return auth

      const project = db.projects.get(params.id as string)
      if (!project) {
        return HttpResponse.json({ error: 'not found' }, { status: 404 })
      }

      let tasks = db.getTasksForProject(project.id)

      const url = new URL(request.url)
      const status = url.searchParams.get('status')
      const assignee = url.searchParams.get('assignee')

      if (status) tasks = tasks.filter((t) => t.status === status)
      if (assignee) tasks = tasks.filter((t) => t.assignee_id === assignee)

      return HttpResponse.json({ tasks })
    },
  ),

  http.post(
    `${API_BASE}/projects/:id/tasks`,
    async ({ request, params }) => {
      await delay(300)
      const auth = requireAuth(request)
      if (typeof auth !== 'string') return auth

      const project = db.projects.get(params.id as string)
      if (!project) {
        return HttpResponse.json({ error: 'not found' }, { status: 404 })
      }

      const body = (await request.json()) as Record<string, string>
      if (!body.title?.trim()) {
        return HttpResponse.json(
          { error: 'validation failed', fields: { title: 'is required' } },
          { status: 400 },
        )
      }

      const timestamp = now()
      const task: Task = {
        id: uuid(),
        title: body.title.trim(),
        description: body.description?.trim() || '',
        status: 'todo',
        priority: (['low', 'medium', 'high'].includes(body.priority)
          ? body.priority
          : 'medium') as Task['priority'],
        project_id: project.id,
        assignee_id: body.assignee_id || null,
        due_date: body.due_date || null,
        created_at: timestamp,
        updated_at: timestamp,
      }
      db.tasks.set(task.id, task)
      return HttpResponse.json(task, { status: 201 })
    },
  ),

  http.patch(`${API_BASE}/tasks/:id`, async ({ request, params }) => {
    await delay(200)
    const auth = requireAuth(request)
    if (typeof auth !== 'string') return auth

    const task = db.tasks.get(params.id as string)
    if (!task) {
      return HttpResponse.json({ error: 'not found' }, { status: 404 })
    }

    const body = (await request.json()) as Record<string, unknown>
    if (body.title !== undefined) task.title = (body.title as string).trim()
    if (body.description !== undefined)
      task.description = (body.description as string).trim()
    if (
      body.status !== undefined &&
      ['todo', 'in_progress', 'done'].includes(body.status as string)
    )
      task.status = body.status as Task['status']
    if (
      body.priority !== undefined &&
      ['low', 'medium', 'high'].includes(body.priority as string)
    )
      task.priority = body.priority as Task['priority']
    if (body.assignee_id !== undefined)
      task.assignee_id = (body.assignee_id as string | null) || null
    if (body.due_date !== undefined)
      task.due_date = (body.due_date as string | null) || null

    task.updated_at = now()
    db.tasks.set(task.id, task)
    return HttpResponse.json(task)
  }),

  http.delete(`${API_BASE}/tasks/:id`, async ({ request, params }) => {
    await delay(200)
    const auth = requireAuth(request)
    if (typeof auth !== 'string') return auth

    const task = db.tasks.get(params.id as string)
    if (!task) {
      return HttpResponse.json({ error: 'not found' }, { status: 404 })
    }

    db.tasks.delete(task.id)
    return new HttpResponse(null, { status: 204 })
  }),
]
