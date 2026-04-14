import { useDroppable, useDraggable } from '@dnd-kit/core'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { TaskCard } from './task-card'
import type { Task, TaskStatus, User } from '@/types'

const STATUS_CONFIG: Record<TaskStatus, { label: string; dot: string }> = {
  todo: { label: 'To Do', dot: 'bg-slate-400' },
  in_progress: { label: 'In Progress', dot: 'bg-amber-500' },
  done: { label: 'Done', dot: 'bg-emerald-500' },
}

interface KanbanColumnProps {
  status: TaskStatus
  tasks: Task[]
  users: User[]
  onAddTask: (status: TaskStatus) => void
  onEditTask: (task: Task) => void
  onDeleteTask: (taskId: string) => void
}

function DraggableTaskCard({ task, users, onEditTask, onDeleteTask }: { task: Task; users: User[]; onEditTask: (t: Task) => void; onDeleteTask: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: task.id })
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} className={cn('transition-opacity duration-150', isDragging && 'opacity-30')}>
      <TaskCard task={task} users={users} onEdit={onEditTask} onDelete={onDeleteTask} isDragging={isDragging} />
    </div>
  )
}

export function KanbanColumn({ status, tasks, users, onAddTask, onEditTask, onDeleteTask }: KanbanColumnProps) {
  const config = STATUS_CONFIG[status]
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex flex-col rounded-lg min-h-[60vh] bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 transition-colors duration-200',
        isOver && 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-300 dark:border-indigo-500/30',
      )}
    >
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <span className={cn('w-2 h-2 rounded-full', config.dot)} />
          <h3 className="text-[12px] font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">{config.label}</h3>
          <span className="inline-flex items-center justify-center h-4 min-w-4 rounded-full px-1 text-[10px] font-semibold bg-zinc-200/60 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">{tasks.length}</span>
        </div>
        <button onClick={() => onAddTask(status)} className="p-1 rounded text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors">
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex-1 p-2 space-y-2">
        {tasks.map((task) => <DraggableTaskCard key={task.id} task={task} users={users} onEditTask={onEditTask} onDeleteTask={onDeleteTask} />)}
        {tasks.length === 0 && (
          <div className={cn('flex items-center justify-center py-8 rounded-md border border-dashed transition-colors', isOver ? 'border-indigo-400 bg-indigo-50/50 dark:border-indigo-500/50 dark:bg-indigo-950/30' : 'border-zinc-200 dark:border-zinc-800')}>
            <p className={cn('text-[11px]', isOver ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-zinc-400')}>{isOver ? 'Drop here' : 'No tasks'}</p>
          </div>
        )}
      </div>
    </div>
  )
}
