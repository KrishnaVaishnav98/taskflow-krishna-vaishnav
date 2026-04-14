import { motion } from 'framer-motion'
import { BarChart3 } from 'lucide-react'
import type { Task } from '@/types'

interface ProjectStatsProps {
  tasks: Task[]
}

export function ProjectStats({ tasks }: ProjectStatsProps) {
  const total = tasks.length
  const todo = tasks.filter((t) => t.status === 'todo').length
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length
  const done = tasks.filter((t) => t.status === 'done').length
  const percent = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <div className="rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 mb-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm font-medium text-zinc-900 dark:text-zinc-50">
          <BarChart3 className="h-4 w-4 text-indigo-500" />
          Progress
        </div>
        <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{percent}% complete</span>
      </div>

      {/* Progress bar */}
      <div className="h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 mb-4 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>

      {/* Count chips */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-50" />
          <span className="font-semibold text-zinc-900 dark:text-zinc-50">{total}</span> total
        </div>
        <div className="w-px h-3 bg-zinc-200 dark:bg-zinc-700" />
        <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="w-2 h-2 rounded-full bg-slate-400" />
          <span className="font-semibold text-zinc-700 dark:text-zinc-300">{todo}</span> to do
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          <span className="font-semibold text-zinc-700 dark:text-zinc-300">{inProgress}</span> in progress
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="font-semibold text-zinc-700 dark:text-zinc-300">{done}</span> done
        </div>
      </div>
    </div>
  )
}
