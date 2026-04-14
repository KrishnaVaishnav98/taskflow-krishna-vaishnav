import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, Clock, Circle, ArrowRight } from 'lucide-react'
import { formatDistanceToNow, format, isToday, isYesterday } from 'date-fns'
import { useAllTasks } from '@/features/tasks/hooks/use-all-tasks'
import { useProjects } from '@/features/projects/hooks/use-projects'
import { useUsers } from '@/features/tasks/hooks/use-users'
import { Avatar } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

export function ActivityPage() {
  const { data: tasks = [] } = useAllTasks()
  const { data: projects = [] } = useProjects()
  const { data: users = [] } = useUsers()

  const feed = useMemo(() => {
    const events = tasks
      .map((t) => ({
        task: t,
        project: projects.find((p) => p.id === t.project_id),
        user: users.find((u) => u.id === t.assignee_id),
        date: new Date(t.updated_at),
      }))
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 50)

    // Group by day
    const groups = new Map<string, typeof events>()
    events.forEach((e) => {
      const key = format(e.date, 'yyyy-MM-dd')
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key)!.push(e)
    })
    return Array.from(groups.entries())
  }, [tasks, projects, users])

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Activity</h1>
        <p className="text-[13px] mt-0.5 text-zinc-500 dark:text-zinc-400">Recent task updates across all projects.</p>
      </motion.div>

      <div className="space-y-6">
        {feed.map(([dateKey, events]) => {
          const d = new Date(dateKey)
          return (
            <div key={dateKey}>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2 px-1">
                {isToday(d) ? 'Today' : isYesterday(d) ? 'Yesterday' : format(d, 'EEEE, MMMM d')}
              </div>
              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
                {events.map(({ task, project, user, date }, i) => {
                  const Icon = task.status === 'done' ? CheckCircle2 : task.status === 'in_progress' ? Clock : Circle
                  const iconColor = task.status === 'done' ? 'text-emerald-500' : task.status === 'in_progress' ? 'text-amber-500' : 'text-zinc-400'
                  return (
                    <Link
                      key={`${task.id}-${i}`}
                      to={`/projects/${task.project_id}`}
                      className="group flex items-start gap-3 px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 last:border-0 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                    >
                      {user ? <Avatar name={user.name} size="sm" /> : <div className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800" />}
                      <div className="flex-1 min-w-0">
                        <div className="text-[12.5px] text-zinc-600 dark:text-zinc-400">
                          <span className="font-medium text-zinc-900 dark:text-zinc-50">{user?.name || 'Someone'}</span>{' '}
                          <span>{task.status === 'done' ? 'completed' : task.status === 'in_progress' ? 'started' : 'created'}</span>{' '}
                          <span className="font-medium text-zinc-900 dark:text-zinc-50">{task.title}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-zinc-400">
                          {project && <span className="truncate">{project.name}</span>}
                          <span>·</span>
                          <span>{formatDistanceToNow(date, { addSuffix: true })}</span>
                        </div>
                      </div>
                      <Icon className={cn('h-4 w-4 shrink-0 mt-0.5', iconColor)} />
                      <ArrowRight className="h-3.5 w-3.5 text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
