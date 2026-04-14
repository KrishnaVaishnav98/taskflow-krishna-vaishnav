import { Calendar, MoreHorizontal, Trash2, Edit3 } from 'lucide-react'
import { format, isPast, isToday } from 'date-fns'
import { parseDueDate } from '@/lib/dates'
import { Avatar } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import type { Task, User } from '@/types'
import { useState } from 'react'

const PRIORITY = {
  high: { label: 'High', dot: 'bg-red-500' },
  medium: { label: 'Medium', dot: 'bg-amber-500' },
  low: { label: 'Low', dot: 'bg-slate-400' },
}

interface TaskCardProps {
  task: Task
  users: User[]
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
  isDragging?: boolean
}

export function TaskCard({ task, users, onEdit, onDelete, isDragging }: TaskCardProps) {
  const [showMenu, setShowMenu] = useState(false)
  const assignee = users.find((u) => u.id === task.assignee_id)
  const p = PRIORITY[task.priority]
  const isOverdue = task.due_date && isPast(parseDueDate(task.due_date)) && !isToday(parseDueDate(task.due_date)) && task.status !== 'done'

  return (
    <div
      className={cn(
        'group rounded-md border p-3 transition-all duration-150',
        'bg-white border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800',
        isDragging ? 'shadow-xl shadow-indigo-500/10 border-indigo-300 dark:border-indigo-500/40 rotate-[1deg] scale-[1.02]' : 'hover:border-zinc-300 dark:hover:border-zinc-700',
      )}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
          <span className={cn('w-1.5 h-1.5 rounded-full', p.dot)} />
          {p.label.toUpperCase()}
        </span>
        <div className="relative">
          <button onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu) }} className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300 transition-all">
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>
          {showMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 top-6 z-20 w-32 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 py-1 shadow-lg overflow-hidden">
                <button onClick={() => { onEdit(task); setShowMenu(false) }} className="flex w-full items-center gap-2 px-2.5 py-1.5 text-[12px] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700/50">
                  <Edit3 className="h-3 w-3" /> Edit
                </button>
                <button onClick={() => { onDelete(task.id); setShowMenu(false) }} className="flex w-full items-center gap-2 px-2.5 py-1.5 text-[12px] text-zinc-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400">
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <h4
        className={cn('text-[12.5px] font-medium leading-snug mb-1.5 text-zinc-900 dark:text-zinc-50 cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors', task.status === 'done' && 'line-through opacity-50')}
        onClick={() => onEdit(task)}
      >
        {task.title}
      </h4>

      {task.description && <p className="text-[11px] text-zinc-400 dark:text-zinc-500 line-clamp-1 mb-2">{task.description}</p>}

      <div className="flex items-center justify-between">
        {task.due_date ? (
          <span className={cn('inline-flex items-center gap-1 text-[10.5px] font-medium', isOverdue ? 'text-red-500' : 'text-zinc-400 dark:text-zinc-500')}>
            <Calendar className="h-3 w-3" />{format(parseDueDate(task.due_date), 'MMM d')}
          </span>
        ) : <span />}
        {assignee && <Avatar name={assignee.name} size="sm" />}
      </div>
    </div>
  )
}
