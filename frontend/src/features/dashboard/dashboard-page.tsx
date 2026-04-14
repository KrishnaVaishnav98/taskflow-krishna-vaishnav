import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { TrendingUp, CheckCircle2, Clock, AlertCircle, ArrowRight, Calendar as CalIcon, Zap } from 'lucide-react'
import { format, isToday, isTomorrow, isThisWeek, startOfDay, subDays, isSameDay, isPast } from 'date-fns'
import { parseDueDate } from '@/lib/dates'
import { useAllTasks } from '@/features/tasks/hooks/use-all-tasks'
import { useProjects } from '@/features/projects/hooks/use-projects'
import { useUsers } from '@/features/tasks/hooks/use-users'
import { useAuthStore } from '@/stores/auth-store'
import { Avatar } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { Task } from '@/types'

const PRIORITY_DOT = {
  high: 'bg-red-500',
  medium: 'bg-amber-500',
  low: 'bg-slate-400',
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const { data: tasks = [], isLoading: tasksLoading } = useAllTasks()
  const { data: projects = [] } = useProjects()
  const { data: users = [] } = useUsers()

  const stats = useMemo(() => {
    const myTasks = user ? tasks.filter((t) => t.assignee_id === user.id) : []
    const myOpen = myTasks.filter((t) => t.status !== 'done')
    const myDone = myTasks.filter((t) => t.status === 'done')
    const overdue = myOpen.filter((t) => t.due_date && isPast(parseDueDate(t.due_date)) && !isToday(parseDueDate(t.due_date)))
    const doneThisWeek = myDone.filter((t) => isThisWeek(new Date(t.updated_at), { weekStartsOn: 1 }))
    const doneLastWeek = myDone.filter((t) => {
      const d = new Date(t.updated_at)
      const weekAgo = subDays(new Date(), 7)
      return d >= subDays(weekAgo, 7) && d < weekAgo
    })
    const weeklyChange = doneLastWeek.length > 0
      ? Math.round(((doneThisWeek.length - doneLastWeek.length) / doneLastWeek.length) * 100)
      : doneThisWeek.length > 0 ? 100 : 0

    return {
      myOpen: myOpen.length,
      myDone: myDone.length,
      overdue: overdue.length,
      doneThisWeek: doneThisWeek.length,
      weeklyChange,
    }
  }, [tasks, user])

  const todaysTasks = useMemo(() => {
    if (!user) return []
    return tasks
      .filter((t) => t.assignee_id === user.id && t.status !== 'done')
      .filter((t) => t.due_date && (isToday(parseDueDate(t.due_date)) || isTomorrow(parseDueDate(t.due_date))))
      .sort((a, b) => (a.due_date || '').localeCompare(b.due_date || ''))
      .slice(0, 5)
  }, [tasks, user])

  const upcomingTasks = useMemo(() => {
    if (!user) return []
    const today = startOfDay(new Date())
    return tasks
      .filter((t) => t.assignee_id === user.id && t.status !== 'done')
      .filter((t) => t.due_date && parseDueDate(t.due_date) >= today)
      .sort((a, b) => (a.due_date || '').localeCompare(b.due_date || ''))
      .slice(0, 6)
  }, [tasks, user])

  const last14Days = useMemo(() => {
    const days: { date: Date; count: number }[] = []
    for (let i = 13; i >= 0; i--) {
      const date = subDays(new Date(), i)
      const count = tasks.filter((t) => t.status === 'done' && isSameDay(new Date(t.updated_at), date)).length
      days.push({ date, count })
    }
    return days
  }, [tasks])

  const teamWorkload = useMemo(() => {
    return users.map((u) => {
      const userTasks = tasks.filter((t) => t.assignee_id === u.id)
      const open = userTasks.filter((t) => t.status !== 'done').length
      const done = userTasks.filter((t) => t.status === 'done').length
      return { user: u, open, done, total: userTasks.length }
    }).sort((a, b) => b.open - a.open).slice(0, 5)
  }, [tasks, users])

  const maxDayCount = Math.max(...last14Days.map((d) => d.count), 1)

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <motion.h1 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          {getGreeting()}, {user?.name.split(' ')[0]}
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="text-[13px] mt-0.5 text-zinc-500 dark:text-zinc-400">
          {format(new Date(), 'EEEE, MMMM d')} · Here's what's on your plate today.
        </motion.p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard icon={Clock} label="Open Tasks" value={stats.myOpen} color="indigo" loading={tasksLoading} />
        <StatCard icon={CheckCircle2} label="Done This Week" value={stats.doneThisWeek} delta={stats.weeklyChange} color="emerald" loading={tasksLoading} />
        <StatCard icon={AlertCircle} label="Overdue" value={stats.overdue} color={stats.overdue > 0 ? 'red' : 'zinc'} loading={tasksLoading} />
        <StatCard icon={Zap} label="Total Done" value={stats.myDone} color="violet" loading={tasksLoading} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Today's tasks */}
        <div className="lg:col-span-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <CalIcon className="h-4 w-4 text-indigo-500" />
              <h2 className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-50">Due today & tomorrow</h2>
            </div>
            <Link to="/my-tasks" className="text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50 flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {tasksLoading && Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="px-4 py-3 flex items-center gap-3"><Skeleton className="h-4 w-4 rounded-full" /><Skeleton className="h-3 flex-1" /></div>
            ))}
            {!tasksLoading && todaysTasks.length === 0 && (
              <div className="px-4 py-8 text-center text-[12px] text-zinc-400">
                <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-emerald-500/50" />
                All caught up! Nothing due today.
              </div>
            )}
            {todaysTasks.map((task) => (
              <TaskRow key={task.id} task={task} projects={projects} />
            ))}
          </div>
        </div>

        {/* Activity graph */}
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-500" />
              <h2 className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-50">Team activity</h2>
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5">Tasks completed · last 14 days</p>
          </div>
          <div className="p-4">
            <div className="flex items-end justify-between gap-1 h-24 mb-3">
              {last14Days.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col justify-end">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(d.count / maxDayCount) * 100}%` }}
                    transition={{ delay: i * 0.02, duration: 0.5, ease: 'easeOut' }}
                    className={cn('rounded-sm min-h-[2px]', d.count > 0 ? 'bg-indigo-500 dark:bg-indigo-400' : 'bg-zinc-100 dark:bg-zinc-800')}
                    title={`${format(d.date, 'MMM d')}: ${d.count}`}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between text-[9px] text-zinc-400">
              <span>{format(last14Days[0].date, 'MMM d')}</span>
              <span>{format(last14Days[last14Days.length - 1].date, 'MMM d')}</span>
            </div>
          </div>
        </div>

        {/* Upcoming */}
        <div className="lg:col-span-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
            <h2 className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-50">Upcoming</h2>
            <Link to="/calendar" className="text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50 flex items-center gap-1">
              Open calendar <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {!tasksLoading && upcomingTasks.length === 0 && (
              <div className="px-4 py-8 text-center text-[12px] text-zinc-400">No upcoming tasks scheduled.</div>
            )}
            {upcomingTasks.map((task) => (
              <TaskRow key={task.id} task={task} projects={projects} />
            ))}
          </div>
        </div>

        {/* Team workload */}
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
            <h2 className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-50">Team workload</h2>
            <p className="text-[11px] text-zinc-400 mt-0.5">Open tasks per member</p>
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {teamWorkload.map(({ user: u, open, done, total }) => {
              const pct = total > 0 ? (done / total) * 100 : 0
              return (
                <div key={u.id} className="px-4 py-3">
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <Avatar name={u.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="text-[12.5px] font-medium text-zinc-900 dark:text-zinc-50 truncate">{u.name}</div>
                    </div>
                    <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400">{open}</span>
                  </div>
                  <div className="h-1 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div className="h-full bg-indigo-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

function StatCard({ icon: Icon, label, value, delta, color, loading }: { icon: React.ComponentType<{ className?: string }>; label: string; value: number; delta?: number; color: 'indigo' | 'emerald' | 'red' | 'violet' | 'zinc'; loading?: boolean }) {
  const colorMap = {
    indigo: 'text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-950/40',
    emerald: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/40',
    red: 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/40',
    violet: 'text-violet-600 bg-violet-50 dark:text-violet-400 dark:bg-violet-950/40',
    zinc: 'text-zinc-600 bg-zinc-100 dark:text-zinc-400 dark:bg-zinc-800',
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">{label}</span>
        <div className={cn('w-6 h-6 rounded flex items-center justify-center', colorMap[color])}>
          <Icon className="h-3.5 w-3.5" />
        </div>
      </div>
      {loading ? (
        <Skeleton className="h-7 w-12" />
      ) : (
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">{value}</span>
          {delta !== undefined && delta !== 0 && (
            <span className={cn('text-[11px] font-medium', delta > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400')}>
              {delta > 0 ? '+' : ''}{delta}%
            </span>
          )}
        </div>
      )}
    </motion.div>
  )
}

function TaskRow({ task, projects }: { task: Task; projects: import('@/types').Project[] }) {
  const project = projects.find((p) => p.id === task.project_id)
  const isOverdue = task.due_date && isPast(parseDueDate(task.due_date)) && !isToday(parseDueDate(task.due_date))

  return (
    <Link to={`/projects/${task.project_id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors group">
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', PRIORITY_DOT[task.priority])} />
      <div className="flex-1 min-w-0">
        <div className="text-[12.5px] font-medium text-zinc-900 dark:text-zinc-50 truncate">{task.title}</div>
        <div className="flex items-center gap-2 mt-0.5">
          {project && <span className="text-[11px] text-zinc-400 truncate">{project.name}</span>}
          {task.due_date && (
            <>
              <span className="text-zinc-300 dark:text-zinc-700">·</span>
              <span className={cn('text-[11px]', isOverdue ? 'text-red-500 font-medium' : 'text-zinc-400')}>
                {isToday(parseDueDate(task.due_date)) ? 'Today' : isTomorrow(parseDueDate(task.due_date)) ? 'Tomorrow' : format(parseDueDate(task.due_date), 'MMM d')}
              </span>
            </>
          )}
        </div>
      </div>
      <ArrowRight className="h-3.5 w-3.5 text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity" />
    </Link>
  )
}
