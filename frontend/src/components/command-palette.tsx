import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, FolderKanban, CheckSquare, User as UserIcon, ArrowRight } from 'lucide-react'
import { useProjects } from '@/features/projects/hooks/use-projects'
import { useAllTasks } from '@/features/tasks/hooks/use-all-tasks'
import { useUsers } from '@/features/tasks/hooks/use-users'
import { cn } from '@/lib/utils'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

type Item =
  | { kind: 'project'; id: string; name: string; to: string }
  | { kind: 'task'; id: string; name: string; to: string; subtitle: string }
  | { kind: 'user'; id: string; name: string; to: string }

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate()
  const { data: projects = [] } = useProjects()
  const { data: tasks = [] } = useAllTasks()
  const { data: users = [] } = useUsers()
  const [query, setQuery] = useState('')
  const [selectedIdx, setSelectedIdx] = useState(0)

  useEffect(() => {
    if (!open) setQuery('')
    setSelectedIdx(0)
  }, [open])

  const items: Item[] = useMemo(() => {
    const q = query.toLowerCase().trim()
    const filtered: Item[] = []
    projects.forEach((p) => {
      if (!q || p.name.toLowerCase().includes(q)) {
        filtered.push({ kind: 'project', id: p.id, name: p.name, to: `/projects/${p.id}` })
      }
    })
    tasks.forEach((t) => {
      if (!q || t.title.toLowerCase().includes(q)) {
        const project = projects.find((p) => p.id === t.project_id)
        filtered.push({
          kind: 'task', id: t.id, name: t.title, to: `/projects/${t.project_id}`,
          subtitle: project?.name || '',
        })
      }
    })
    users.forEach((u) => {
      if (!q || u.name.toLowerCase().includes(q)) {
        filtered.push({ kind: 'user', id: u.id, name: u.name, to: '/team' })
      }
    })
    return filtered.slice(0, 12)
  }, [query, projects, tasks, users])

  useEffect(() => { setSelectedIdx(0) }, [query])

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx((i) => Math.min(i + 1, items.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx((i) => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter' && items[selectedIdx]) { navigate(items[selectedIdx].to); onClose() }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ type: 'spring', damping: 25, stiffness: 400 }}
            className="fixed left-1/2 top-[15%] -translate-x-1/2 z-50 w-full max-w-lg mx-4"
          >
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 h-12 border-b border-zinc-100 dark:border-zinc-800">
                <Search className="h-4 w-4 text-zinc-400" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Search projects, tasks, or people..."
                  className="flex-1 bg-transparent outline-none text-[13px] text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-400"
                />
                <kbd className="text-[10px] text-zinc-400 font-mono border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 rounded px-1.5 py-0.5">Esc</kbd>
              </div>

              <div className="max-h-96 overflow-y-auto py-1">
                {items.length === 0 && (
                  <div className="px-4 py-10 text-center text-[12px] text-zinc-400">No results for "{query}"</div>
                )}
                {items.map((item, idx) => (
                  <button
                    key={`${item.kind}-${item.id}`}
                    onMouseEnter={() => setSelectedIdx(idx)}
                    onClick={() => { navigate(item.to); onClose() }}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2 mx-1 my-0.5 rounded-md text-left transition-colors',
                      selectedIdx === idx ? 'bg-zinc-100 dark:bg-zinc-800' : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50',
                    )}
                  >
                    <div className="flex items-center justify-center w-6 h-6 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                      {item.kind === 'project' && <FolderKanban className="h-3.5 w-3.5" />}
                      {item.kind === 'task' && <CheckSquare className="h-3.5 w-3.5" />}
                      {item.kind === 'user' && <UserIcon className="h-3.5 w-3.5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium text-zinc-900 dark:text-zinc-50 truncate">{item.name}</div>
                      {item.kind === 'task' && <div className="text-[11px] text-zinc-400 truncate">{item.subtitle}</div>}
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-zinc-400">{item.kind}</span>
                    {selectedIdx === idx && <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />}
                  </button>
                ))}
              </div>

              <div className="border-t border-zinc-100 dark:border-zinc-800 px-4 py-2 flex items-center gap-3 text-[10px] text-zinc-400">
                <span className="flex items-center gap-1"><kbd className="font-mono">↑↓</kbd> navigate</span>
                <span className="flex items-center gap-1"><kbd className="font-mono">↵</kbd> open</span>
                <span className="flex items-center gap-1"><kbd className="font-mono">esc</kbd> close</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
