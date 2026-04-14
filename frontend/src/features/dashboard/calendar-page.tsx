import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval,
  isSameMonth, isSameDay, format, addMonths, subMonths, isToday,
} from 'date-fns'
import { useAllTasks } from '@/features/tasks/hooks/use-all-tasks'
import { useProjects } from '@/features/projects/hooks/use-projects'
import { cn } from '@/lib/utils'

const PRIORITY_BG = {
  high: 'bg-red-500',
  medium: 'bg-amber-500',
  low: 'bg-slate-400',
}

export function CalendarPage() {
  const { data: tasks = [] } = useAllTasks()
  const { data: projects = [] } = useProjects()
  const [current, setCurrent] = useState(new Date())

  const days = useMemo(() => {
    const monthStart = startOfMonth(current)
    const monthEnd = endOfMonth(current)
    const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
    return eachDayOfInterval({ start: calStart, end: calEnd })
  }, [current])

  const tasksByDay = useMemo(() => {
    const map = new Map<string, typeof tasks>()
    tasks.forEach((t) => {
      if (!t.due_date) return
      const key = t.due_date.slice(0, 10)
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(t)
    })
    return map
  }, [tasks])

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Calendar</h1>
          <p className="text-[13px] mt-0.5 text-zinc-500 dark:text-zinc-400">Tasks scheduled across the month.</p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setCurrent(subMonths(current, 1))} className="p-1.5 rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-50 min-w-[130px] text-center">{format(current, 'MMMM yyyy')}</span>
          <button onClick={() => setCurrent(addMonths(current, 1))} className="p-1.5 rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <ChevronRight className="h-4 w-4" />
          </button>
          <button onClick={() => setCurrent(new Date())} className="ml-2 px-2.5 h-7 text-[11.5px] font-medium rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            Today
          </button>
        </div>
      </motion.div>

      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-zinc-100 dark:border-zinc-800">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <div key={d} className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 grid-rows-6 min-h-[70vh]">
          {days.map((day, i) => {
            const key = format(day, 'yyyy-MM-dd')
            const dayTasks = tasksByDay.get(key) || []
            const inMonth = isSameMonth(day, current)
            const today = isToday(day)
            return (
              <div
                key={i}
                className={cn(
                  'border-b border-r border-zinc-100 dark:border-zinc-800 p-1.5 last-of-type:border-r-0',
                  !inMonth && 'bg-zinc-50/50 dark:bg-zinc-900/50',
                )}
              >
                <div className={cn(
                  'inline-flex items-center justify-center h-5 min-w-5 px-1 rounded text-[11px] font-semibold mb-1',
                  today ? 'bg-indigo-500 text-white' : inMonth ? 'text-zinc-700 dark:text-zinc-300' : 'text-zinc-400 dark:text-zinc-600',
                )}>
                  {format(day, 'd')}
                </div>
                <div className="space-y-0.5">
                  {dayTasks.slice(0, 3).map((t) => {
                    const project = projects.find((p) => p.id === t.project_id)
                    return (
                      <Link
                        key={t.id}
                        to={`/projects/${t.project_id}`}
                        className="flex items-center gap-1 px-1 py-0.5 rounded text-[10px] font-medium truncate hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        title={`${t.title} · ${project?.name || ''}`}
                      >
                        <span className={cn('w-1 h-1 rounded-full shrink-0', PRIORITY_BG[t.priority])} />
                        <span className={cn('truncate', t.status === 'done' ? 'line-through text-zinc-400' : 'text-zinc-700 dark:text-zinc-300')}>
                          {t.title}
                        </span>
                      </Link>
                    )
                  })}
                  {dayTasks.length > 3 && (
                    <div className="text-[10px] text-zinc-400 px-1">+{dayTasks.length - 3} more</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// Silence unused import
void isSameDay
