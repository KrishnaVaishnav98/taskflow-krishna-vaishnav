import type { User, Project, Task } from '@/types'
import { SEED_USERS, SEED_PROJECTS, SEED_TASKS } from './data'

interface StoredUser extends User {
  password: string
}

class InMemoryDB {
  users: Map<string, StoredUser> = new Map()
  projects: Map<string, Project> = new Map()
  tasks: Map<string, Task> = new Map()

  constructor() {
    this.seed()
  }

  private seed() {
    SEED_USERS.forEach((u) => this.users.set(u.id, { ...u }))
    SEED_PROJECTS.forEach((p) => this.projects.set(p.id, { ...p }))
    SEED_TASKS.forEach((t) => this.tasks.set(t.id, { ...t }))
  }

  findUserByEmail(email: string): StoredUser | undefined {
    return [...this.users.values()].find((u) => u.email === email)
  }

  getProjectsForUser(userId: string): Project[] {
    const owned = [...this.projects.values()].filter((p) => p.owner_id === userId)
    const assignedProjectIds = new Set(
      [...this.tasks.values()].filter((t) => t.assignee_id === userId).map((t) => t.project_id),
    )
    const assigned = [...this.projects.values()].filter(
      (p) => assignedProjectIds.has(p.id) && p.owner_id !== userId,
    )
    return [...owned, ...assigned]
  }

  getTasksForProject(projectId: string): Task[] {
    return [...this.tasks.values()].filter((t) => t.project_id === projectId)
  }

  getAllUsers(): User[] {
    return [...this.users.values()].map(({ password: _, ...user }) => user)
  }

  getAllTasks(): Task[] {
    return [...this.tasks.values()]
  }
}

export const db = new InMemoryDB()
