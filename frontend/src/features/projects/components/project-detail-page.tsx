import { useState, useMemo, useRef, useCallback } from 'react'
import { useParams, Link, useSearchParams } from 'react-router-dom'
import {
  DndContext, DragOverlay, PointerSensor, TouchSensor,
  useSensor, useSensors,
  type DragStartEvent, type DragEndEvent, type CollisionDetection,
} from '@dnd-kit/core'
import { motion } from 'framer-motion'
import { ArrowLeft, Search, Users, LayoutGrid, List, Plus } from 'lucide-react'
import { useProject } from '../hooks/use-projects'
import { useCreateTask, useUpdateTask, useDeleteTask } from '@/features/tasks/hooks/use-tasks'
import { useUsers } from '@/features/tasks/hooks/use-users'
import { KanbanColumn } from '@/features/tasks/components/kanban-column'
import { TaskCard } from '@/features/tasks/components/task-card'
import { TaskPanel } from '@/features/tasks/components/task-panel'
import { Skeleton } from '@/components/ui/skeleton'
import { KeyboardShortcutsModal } from '@/components/keyboard-shortcuts-modal'
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts'
import { cn } from '@/lib/utils'
import type { Task, TaskStatus } from '@/types'
import { toast } from 'sonner'

const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done']

const pointerInDroppable: CollisionDetection = ({ droppableRects, pointerCoordinates }) => {
  if (!pointerCoordinates) return []
  const collisions: { id: string; data: { droppableContainer: unknown } }[] = []
  for (const [id, rect] of droppableRects) {
    if (pointerCoordinates.x >= rect.left && pointerCoordinates.x <= rect.right && pointerCoordinates.y >= rect.top && pointerCoordinates.y <= rect.bottom) {
      collisions.push({ id: id as string, data: { droppableContainer: rect } })
    }
  }
  return collisions
}

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: project, isLoading, error } = useProject(id!)
  const { data: users = [] } = useUsers()
  const createTask = useCreateTask(id!)
  const updateTask = useUpdateTask(id!)
  const deleteTask = useDeleteTask(id!)

  const [panelOpen, setPanelOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>('todo')
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [mobileTab, setMobileTab] = useState<TaskStatus>('todo')
  const [showShortcuts, setShowShortcuts] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  const searchQuery = searchParams.get('q') || ''
  const filterAssignee = searchParams.get('assignee') || ''

  useKeyboardShortcuts({
    onCreateTask: () => { setEditingTask(null); setDefaultStatus('todo'); setPanelOpen(true) },
    onClosePanel: () => { setPanelOpen(false); setShowShortcuts(false) },
    onFocusSearch: () => searchRef.current?.focus(),
    onShowHelp: () => setShowShortcuts(true),
  })

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
  )

  const filteredTasks = useMemo(() => {
    if (!project?.tasks) return []
    let tasks = project.tasks
    if (searchQuery) { const q = searchQuery.toLowerCase(); tasks = tasks.filter((t) => t.title.toLowerCase().includes(q)) }
    if (filterAssignee) tasks = tasks.filter((t) => t.assignee_id === filterAssignee)
    return tasks
  }, [project?.tasks, searchQuery, filterAssignee])

  const tasksByStatus = useMemo(() => {
    const g: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], done: [] }
    filteredTasks.forEach((t) => g[t.status].push(t))
    return g
  }, [filteredTasks])

  const stats = useMemo(() => {
    const total = project?.tasks.length || 0
    const done = project?.tasks.filter((t) => t.status === 'done').length || 0
    return { total, done, pct: total > 0 ? Math.round((done / total) * 100) : 0 }
  }, [project?.tasks])

  const handleDragStart = useCallback((e: DragStartEvent) => {
    setActiveTask(filteredTasks.find((t) => t.id === e.active.id) || null)
  }, [filteredTasks])

  const handleDragEnd = useCallback((e: DragEndEvent) => {
    setActiveTask(null)
    const { active, over } = e
    if (!over) return
    const taskId = active.id as string
    const task = filteredTasks.find((t) => t.id === taskId)
    if (!task) return
    const target = over.id as TaskStatus
    if (!STATUSES.includes(target) || target === task.status) return
    updateTask.mutate(
      { taskId, input: { status: target } },
      {
        onSuccess: () => toast.success(`Moved to ${target === 'in_progress' ? 'In Progress' : target === 'todo' ? 'To Do' : 'Done'}`),
        onError: () => toast.error('Failed to update task'),
      },
    )
  }, [filteredTasks, updateTask])

  const handleAddTask = (status: TaskStatus) => { setEditingTask(null); setDefaultStatus(status); setPanelOpen(true) }
  const handleEditTask = (task: Task) => { setEditingTask(task); setPanelOpen(true) }
  const handleDeleteTask = (taskId: string) => { deleteTask.mutate(taskId, { onSuccess: () => { toast.success('Task deleted'); setPanelOpen(false) }, onError: () => toast.error('Failed to delete task') }) }
  const handleCreateTask = (data: Record<string, unknown>) => {
    createTask.mutate({ title: data.title as string, description: (data.description as string) || undefined, priority: data.priority as Task['priority'], assignee_id: (data.assignee_id as string) || undefined, due_date: (data.due_date as string) || undefined },
      { onSuccess: () => { toast.success('Task created'); setPanelOpen(false) }, onError: () => toast.error('Failed to create task') })
  }
  const handleUpdateTask = (taskId: string, data: Record<string, unknown>) => {
    updateTask.mutate({ taskId, input: { title: data.title as string, description: data.description as string, status: data.status as TaskStatus, priority: data.priority as Task['priority'], assignee_id: (data.assignee_id as string) || null, due_date: (data.due_date as string) || null } },
      { onSuccess: () => { toast.success('Task updated'); setPanelOpen(false) }, onError: () => toast.error('Failed to update task') })
  }

  if (error) return (
    <div className="p-8 text-center">
      <p className="text-[13px] mb-4 text-red-500">Failed to load project</p>
      <Link to="/projects" className="text-[12px] font-medium text-indigo-600 hover:underline">Back to projects</Link>
    </div>
  )

  if (isLoading) return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <Skeleton className="h-4 w-20 mb-3" /><Skeleton className="h-7 w-48 mb-2" /><Skeleton className="h-4 w-72 mb-6" />
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="space-y-2 p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900"><Skeleton className="h-4 w-24" /><Skeleton className="h-20 w-full rounded-md" /><Skeleton className="h-20 w-full rounded-md" /></div>)}
      </div>
    </div>
  )

  if (!project) return null

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.15 }} className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-5">
        <Link to="/projects" className="inline-flex items-center gap-1 text-[11px] mb-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors">
          <ArrowLeft className="h-3 w-3" />Projects
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">{project.name}</h1>
            {project.description && <p className="text-[13px] mt-0.5 max-w-2xl text-zinc-500 dark:text-zinc-400">{project.description}</p>}
          </div>
          <button
            onClick={() => handleAddTask('todo')}
            className="hidden md:inline-flex items-center gap-1.5 h-8 px-3 text-[12.5px] font-medium rounded-md text-white bg-indigo-500 hover:bg-indigo-600 active:scale-[0.97] transition-all shrink-0"
          >
            <Plus className="h-3.5 w-3.5" /> New Task
          </button>
        </div>

        {/* Inline progress */}
        <div className="mt-4 flex items-center gap-3 max-w-md">
          <div className="flex-1 h-1 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${stats.pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} className="h-full bg-indigo-500" />
          </div>
          <span className="text-[11px] font-medium text-zinc-500 tabular-nums">{stats.done}/{stats.total}</span>
          <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">{stats.pct}%</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 mb-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="relative flex-1 max-w-[240px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
          <input ref={searchRef} value={searchQuery} onChange={(e) => { const p = new URLSearchParams(searchParams); if (e.target.value) p.set('q', e.target.value); else p.delete('q'); setSearchParams(p) }}
            placeholder="Search tasks..." className="w-full h-8 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 pl-8 pr-2 text-[12.5px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10" />
        </div>
        <div className="relative">
          <select value={filterAssignee} onChange={(e) => { const p = new URLSearchParams(searchParams); if (e.target.value) p.set('assignee', e.target.value); else p.delete('assignee'); setSearchParams(p) }}
            className="h-8 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 pl-7 pr-3 text-[12.5px] outline-none appearance-none cursor-pointer focus:border-indigo-500">
            <option value="">All members</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <Users className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 pointer-events-none text-zinc-400" />
        </div>
        <div className="ml-auto hidden md:flex items-center gap-0.5 p-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800">
          <button className="px-2 h-6 rounded bg-white dark:bg-zinc-700 shadow-sm"><LayoutGrid className="h-3 w-3 text-zinc-700 dark:text-zinc-200" /></button>
          <button className="px-2 h-6 rounded"><List className="h-3 w-3 text-zinc-400" /></button>
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="flex md:hidden gap-0.5 mb-4 p-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800">
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setMobileTab(s)} className={cn('flex-1 px-2 py-1.5 text-[11.5px] font-medium rounded transition-all',
            mobileTab === s ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-50 shadow-sm' : 'text-zinc-500 dark:text-zinc-400')}>
            {s === 'in_progress' ? 'In Progress' : s === 'todo' ? 'To Do' : 'Done'}
            <span className="ml-1 opacity-60">({tasksByStatus[s].length})</span>
          </button>
        ))}
      </div>

      {/* Kanban */}
      <DndContext sensors={sensors} collisionDetection={pointerInDroppable} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="hidden md:grid md:grid-cols-3 gap-4">
          {STATUSES.map((s) => <KanbanColumn key={s} status={s} tasks={tasksByStatus[s]} users={users} onAddTask={handleAddTask} onEditTask={handleEditTask} onDeleteTask={handleDeleteTask} />)}
        </div>
        <div className="md:hidden">
          <KanbanColumn status={mobileTab} tasks={tasksByStatus[mobileTab]} users={users} onAddTask={handleAddTask} onEditTask={handleEditTask} onDeleteTask={handleDeleteTask} />
        </div>
        <DragOverlay dropAnimation={null}>
          {activeTask && <div className="w-[280px]"><TaskCard task={activeTask} users={users} onEdit={() => {}} onDelete={() => {}} isDragging /></div>}
        </DragOverlay>
      </DndContext>

      {/* Mobile FAB */}
      <button onClick={() => handleAddTask(mobileTab)} className="md:hidden fixed bottom-6 right-6 z-30 h-12 w-12 rounded-full text-white shadow-xl shadow-indigo-500/25 bg-indigo-500 flex items-center justify-center active:scale-95">
        <Plus className="h-5 w-5" />
      </button>

      <TaskPanel open={panelOpen} task={editingTask} defaultStatus={defaultStatus} users={users} isCreating={createTask.isPending} isUpdating={updateTask.isPending} onClose={() => setPanelOpen(false)} onCreate={handleCreateTask} onUpdate={handleUpdateTask} onDelete={handleDeleteTask} />
      <KeyboardShortcutsModal open={showShortcuts} onClose={() => setShowShortcuts(false)} />
    </motion.div>
  )
}
