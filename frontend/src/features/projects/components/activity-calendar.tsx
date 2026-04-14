import { useMemo } from 'react'
import { cn } from '@/lib/utils'
import { Activity } from 'lucide-react'
import type { Task } from '@/types'
import { startOfWeek, subWeeks, addDays, format } from 'date-fns'

interface ActivityCalendarProps {
  tasks: Task[]
}

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

function getIntensity(count: number): string {
  if (count === 0) return 'bg-zinc-100 dark:bg-zinc-800'
  if (count === 1) return 'bg-indigo-200 dark:bg-indigo-900/50'
  if (count === 2) return 'bg-indigo-400 dark:bg-indigo-700'
  return 'bg-indigo-600 dark:bg-indigo-500'
}

export function ActivityCalendar({ tasks }: ActivityCalendarProps) {
  const { grid, weeklyCounts, thisWeekDone } = useMemo(() => {
    const today = new Date()
    const weeks = 4
    const start = startOfWeek(subWeeks(today, weeks - 1), { weekStartsOn: 1 })

    // Count done tasks per day based on updated_at
    const doneTasks = tasks.filter((t) => t.status === 'done')
    const dayMap = new Map<string, number>()
    doneTasks.forEach((t) => {
      const key = format(new Date(t.updated_at), 'yyyy-MM-dd')
      dayMap.set(key, (dayMap.get(key) || 0) + 1)
    })

    // Build 4-week grid
    const grid: { date: Date; count: number }[][] = []
    const weeklyCounts: number[] = []
    let thisWeekDone = 0

    for (let w = 0; w < weeks; w++) {
      const weekStart = addDays(start, w * 7)
      const weekDays: { date: Date; count: number }[] = []
      let weekTotal = 0
      for (let d = 0; d < 7; d++) {
        const date = addDays(weekStart, d)
        const key = format(date, 'yyyy-MM-dd')
        const count = dayMap.get(key) || 0
        weekDays.push({ date, count })
        weekTotal += count
      }
      grid.push(weekDays)
      weeklyCounts.push(weekTotal)
      if (w === weeks - 1) thisWeekDone = weekTotal
    }

    return { grid, weeklyCounts, thisWeekDone }
  }, [tasks])

  const maxWeekly = Math.max(...weeklyCounts, 1)

  return (
    <div className="rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 mb-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm font-medium text-zinc-900 dark:text-zinc-50">
          <Activity className="h-4 w-4 text-emerald-500" />
          Activity
        </div>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">This week: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{thisWeekDone}</span> done</span>
      </div>

      {/* Heatmap grid */}
      <div className="mb-4">
        {/* Day labels */}
        <div className="flex gap-1 mb-1 ml-0">
          {DAYS.map((d, i) => (
            <div key={i} className="w-6 h-4 flex items-center justify-center text-[9px] font-medium text-zinc-400 dark:text-zinc-500">{d}</div>
          ))}
        </div>
        {/* Weeks */}
        <div className="space-y-1">
          {grid.map((week, wi) => (
            <div key={wi} className="flex gap-1">
              {week.map((day, di) => (
                <div
                  key={di}
                  className={cn('w-6 h-6 rounded-md transition-colors', getIntensity(day.count))}
                  title={`${format(day.date, 'MMM d')}: ${day.count} task${day.count !== 1 ? 's' : ''}`}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1 mt-2 justify-end">
          <span className="text-[9px] text-zinc-400 mr-1">Less</span>
          <div className="w-3 h-3 rounded-sm bg-zinc-100 dark:bg-zinc-800" />
          <div className="w-3 h-3 rounded-sm bg-indigo-200 dark:bg-indigo-900/50" />
          <div className="w-3 h-3 rounded-sm bg-indigo-400 dark:bg-indigo-700" />
          <div className="w-3 h-3 rounded-sm bg-indigo-600 dark:bg-indigo-500" />
          <span className="text-[9px] text-zinc-400 ml-1">More</span>
        </div>
      </div>

      {/* Weekly comparison bars */}
      <div>
        <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-2">Weekly comparison</p>
        <div className="space-y-1.5">
          {weeklyCounts.map((count, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-[10px] text-zinc-400 w-8 shrink-0">W{i + 1}</span>
              <div className="flex-1 h-4 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 dark:from-emerald-500 dark:to-emerald-600 transition-all duration-500"
                  style={{ width: `${(count / maxWeekly) * 100}%` }}
                />
              </div>
              <span className="text-[10px] font-semibold text-zinc-600 dark:text-zinc-300 w-4 text-right">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
