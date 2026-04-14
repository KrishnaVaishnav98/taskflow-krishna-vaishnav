import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { format, isToday, isTomorrow, isThisWeek, isPast } from 'date-fns'
import { parseDueDate } from '@/lib/dates'
import { CheckCircle2, Circle, Clock, ArrowRight } from 'lucide-react'
import { useAllTasks } from '@/features/tasks/hooks/use-all-tasks'
import { useProjects } from '@/features/projects/hooks/use-projects'
import { useAuthStore } from '@/stores/auth-store'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { TaskStatus } from '@/types'

type Filter = 'all' | 'today' | 'week' | 'overdue'

const STATUS_ICON = {
  todo: Circle,
  in_progress: Clock,
  done: CheckCircle2,
}

const STATUS_COLOR = {
  todo: 'text-zinc-400',
  in_progress: 'text-amber-500',
  done: 'text-emerald-500',
}

const PRIORITY_DOT = {
  high: 'bg-red-500',
  medium: 'bg-amber-500',
  low: 'bg-slate-400',
}

export function MyTasksPage() {
  const user = useAuthStore((s) => s.user)
  const { data: tasks = [], isLoading } = useAllTasks()
  const { data: projects = [] } = useProjects()
  const [filter, setFilter] = useState<Filter>('all')
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all')

  const myTasks = useMemo(() => {
    if (!user) return []
    return tasks.filter((t) => t.assignee_id === user.id)
  }, [tasks, user])

  const filtered = useMemo(() => {
    let result = myTasks
    if (filter === 'today') {
      result = result.filter((t) => t.due_date && isToday(parseDueDate(t.due_date)))
    } else if (filter === 'week') {
      result = result.filter((t) => t.due_date && isThisWeek(parseDueDate(t.due_date), { weekStartsOn: 1 }))
    } else if (filter === 'overdue') {
      result = result.filter((t) => t.due_date && isPast(parseDueDate(t.due_date)) && !isToday(parseDueDate(t.due_date)) && t.status !== 'done')
    }
    if (statusFilter !== 'all') result = result.filter((t) => t.status === statusFilter)
    return result.sort((a, b) => {
      if (a.status === 'done' && b.status !== 'done') return 1
      if (b.status === 'done' && a.status !== 'done') return -1
      return (a.due_date || 'z').localeCompare(b.due_date || 'z')
    })
  }, [myTasks, filter, statusFilter])

  const counts = useMemo(() => ({
    all: myTasks.length,
    today: myTasks.filter((t) => t.due_date && isToday(parseDueDate(t.due_date))).length,
    week: myTasks.filter((t) => t.due_date && isThisWeek(parseDueDate(t.due_date), { weekStartsOn: 1 })).length,
    overdue: myTasks.filter((t) => t.due_date && isPast(parseDueDate(t.due_date)) && !isToday(parseDueDate(t.due_date)) && t.status !== 'done').length,
  }), [myTasks])

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">My Tasks</h1>
        <p className="text-[13px] mt-0.5 text-zinc-500 dark:text-zinc-400">All tasks assigned to you across every project.</p>
      </motion.div>

      {/* Filter tabs */}
      <div className="mt-5 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center -mb-px">
          {[
            { key: 'all', label: 'All', count: counts.all },
            { key: 'today', label: 'Today', count: counts.today },
            { key: 'week', label: 'This Week', count: counts.week },
            { key: 'overdue', label: 'Overdue', count: counts.overdue },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setFilter(t.key as Filter)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 text-[12.5px] font-medium border-b-2 transition-colors',
                filter === t.key
                  ? 'border-indigo-500 text-zinc-900 dark:text-zinc-50'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200',
              )}
            >
              {t.label}
              {t.count > 0 && (
                <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-semibold',
                  filter === t.key ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400',
                )}>{t.count}</span>
              )}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as TaskStatus | 'all')}
          className="h-8 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 text-[12px] outline-none focus:border-indigo-500"
        >
          <option value="all">All statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {/* List */}
      <div className="mt-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        {isLoading && Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="px-4 py-3 flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800">
            <Skeleton className="h-4 w-4 rounded-full" /><Skeleton className="h-3 flex-1" />
          </div>
        ))}

        {!isLoading && filtered.length === 0 && (
          <div className="px-4 py-16 text-center text-[13px] text-zinc-400">
            <CheckCircle2 className="h-10 w-10 mx-auto mb-3 text-emerald-500/40" />
            Nothing here. You're all caught up.
          </div>
        )}

        {filtered.map((task) => {
          const project = projects.find((p) => p.id === task.project_id)
          const StatusIcon = STATUS_ICON[task.status]
          const isOverdue = task.due_date && isPast(parseDueDate(task.due_date)) && !isToday(parseDueDate(task.due_date)) && task.status !== 'done'
          return (
            <Link
              key={task.id}
              to={`/projects/${task.project_id}`}
              className="group flex items-center gap-3 px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 last:border-0 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
            >
              <StatusIcon className={cn('h-4 w-4 shrink-0', STATUS_COLOR[task.status])} />
              <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', PRIORITY_DOT[task.priority])} />
              <div className="flex-1 min-w-0">
                <div className={cn('text-[13px] font-medium truncate', task.status === 'done' ? 'text-zinc-400 line-through' : 'text-zinc-900 dark:text-zinc-50')}>
                  {task.title}
                </div>
                {project && <div className="text-[11px] text-zinc-400 mt-0.5 truncate">{project.name}</div>}
              </div>
              {task.due_date && (
                <span className={cn('text-[11px] tabular-nums whitespace-nowrap', isOverdue ? 'text-red-500 font-semibold' : 'text-zinc-400')}>
                  {isToday(parseDueDate(task.due_date)) ? 'Today' : isTomorrow(parseDueDate(task.due_date)) ? 'Tomorrow' : format(parseDueDate(task.due_date), 'MMM d')}
                </span>
              )}
              <ArrowRight className="h-3.5 w-3.5 text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          )
        })}
      </div>
    </div>
  )
}
