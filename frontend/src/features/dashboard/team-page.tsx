import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Mail, CheckCircle2, Clock } from 'lucide-react'
import { useAllTasks } from '@/features/tasks/hooks/use-all-tasks'
import { useUsers } from '@/features/tasks/hooks/use-users'
import { useAuthStore } from '@/stores/auth-store'
import { Avatar } from '@/components/ui/avatar'

export function TeamPage() {
  const { data: users = [] } = useUsers()
  const { data: tasks = [] } = useAllTasks()
  const currentUser = useAuthStore((s) => s.user)

  const enriched = useMemo(() => {
    return users.map((u) => {
      const userTasks = tasks.filter((t) => t.assignee_id === u.id)
      const open = userTasks.filter((t) => t.status !== 'done').length
      const done = userTasks.filter((t) => t.status === 'done').length
      return { ...u, open, done, total: userTasks.length }
    })
  }, [users, tasks])

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Team</h1>
        <p className="text-[13px] mt-0.5 text-zinc-500 dark:text-zinc-400">{users.length} members in your workspace.</p>
      </motion.div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {enriched.map((u, i) => (
          <motion.div
            key={u.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 hover:shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all"
          >
            <div className="flex items-start gap-3 mb-3">
              <Avatar name={u.name} size="lg" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-50 truncate">{u.name}</h3>
                  {u.id === currentUser?.id && <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 uppercase tracking-wider font-semibold">You</span>}
                </div>
                <div className="flex items-center gap-1 mt-1 text-[11.5px] text-zinc-500 truncate">
                  <Mail className="h-3 w-3 shrink-0" />
                  <span className="truncate">{u.email}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-amber-500" />
                <span className="text-[11px] text-zinc-500">Open</span>
                <span className="ml-auto text-[13px] font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">{u.open}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-[11px] text-zinc-500">Done</span>
                <span className="ml-auto text-[13px] font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">{u.done}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
