import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, FolderOpen, Calendar, X, Search } from 'lucide-react'
import { useProjects, useCreateProject } from '../hooks/use-projects'
import { useAllTasks } from '@/features/tasks/hooks/use-all-tasks'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar } from '@/components/ui/avatar'
import { EmptyState } from '@/components/empty-state'
import { useAuthStore } from '@/stores/auth-store'
import { useUIStore } from '@/stores/ui-store'
import { format } from 'date-fns'

export function ProjectsPage() {
  const { data: projects, isLoading, error } = useProjects()
  const { data: tasks = [] } = useAllTasks()
  const createProject = useCreateProject()
  const user = useAuthStore((s) => s.user)
  const createProjectOpen = useUIStore((s) => s.createProjectOpen)
  const setCreateProjectOpen = useUIStore((s) => s.setCreateProjectOpen)
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [search, setSearch] = useState('')

  // Open modal when sidebar "+" is clicked
  useEffect(() => {
    if (createProjectOpen) {
      setShowCreate(true)
      setCreateProjectOpen(false)
    }
  }, [createProjectOpen, setCreateProjectOpen])

  const filtered = useMemo(() => {
    if (!projects) return []
    if (!search) return projects
    const q = search.toLowerCase()
    return projects.filter((p) => p.name.toLowerCase().includes(q))
  }, [projects, search])

  const getProjectStats = (projectId: string) => {
    const projTasks = tasks.filter((t) => t.project_id === projectId)
    const done = projTasks.filter((t) => t.status === 'done').length
    return { total: projTasks.length, done, pct: projTasks.length > 0 ? Math.round((done / projTasks.length) * 100) : 0 }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    await createProject.mutateAsync({ name: newName.trim(), description: newDesc.trim() || undefined })
    setNewName(''); setNewDesc(''); setShowCreate(false)
  }

  if (error) return (
    <div className="p-8 text-center">
      <p className="text-[13px] mb-4 text-red-500">Failed to load projects</p>
      <button onClick={() => window.location.reload()} className="px-4 h-8 text-[12px] font-medium rounded-md text-white bg-indigo-500 hover:bg-indigo-600">Retry</button>
    </div>
  )

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Projects</h1>
          <p className="text-[13px] mt-0.5 text-zinc-500 dark:text-zinc-400">
            {projects?.length || 0} active {projects?.length === 1 ? 'project' : 'projects'}
          </p>
        </div>
        <button onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 h-8 px-3 text-[12.5px] font-medium rounded-md text-white bg-indigo-500 hover:bg-indigo-600 active:scale-[0.97] transition-all">
          <Plus className="h-3.5 w-3.5" /> New Project
        </button>
      </motion.div>

      {/* Search */}
      <div className="relative mb-4 max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects..."
          className="w-full h-8 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 pl-9 pr-3 text-[12.5px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
        />
      </div>

      {/* Create modal */}
      {showCreate && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={(e) => { if (e.target === e.currentTarget) setShowCreate(false) }}>
          <motion.div initial={{ opacity: 0, scale: 0.96, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-full max-w-md rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[14px] font-semibold text-zinc-900 dark:text-zinc-50">Create project</h2>
              <button onClick={() => setShowCreate(false)} className="p-1 rounded text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"><X className="h-3.5 w-3.5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium mb-1.5 text-zinc-600 dark:text-zinc-400">Name</label>
                <input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g., Website Redesign"
                  className="w-full h-9 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 text-[13px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10" />
              </div>
              <div>
                <label className="block text-[11px] font-medium mb-1.5 text-zinc-600 dark:text-zinc-400">Description <span className="text-zinc-400">(optional)</span></label>
                <textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="What's this project about?" rows={3}
                  className="w-full rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-[13px] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 resize-none" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="h-8 px-3 text-[12.5px] font-medium rounded-md border border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800">Cancel</button>
                <button type="submit" disabled={!newName.trim() || createProject.isPending} className="h-8 px-3 text-[12.5px] font-medium rounded-md text-white bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50">
                  {createProject.isPending ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}

      {isLoading && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
              <Skeleton className="h-8 w-8 rounded-md mb-3" /><Skeleton className="h-4 w-2/3 mb-2" /><Skeleton className="h-3 w-full mb-3" /><Skeleton className="h-1 w-full" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <EmptyState icon={<FolderOpen className="h-12 w-12" />} title="No projects found" description={search ? 'Try a different search term.' : 'Create your first project to start organizing tasks.'}
          action={!search && <button onClick={() => setShowCreate(true)} className="inline-flex items-center gap-1.5 h-8 px-3 text-[12.5px] font-medium rounded-md text-white bg-indigo-500 hover:bg-indigo-600"><Plus className="h-3.5 w-3.5" /> Create Project</button>} />
      )}

      {!isLoading && filtered.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project, index) => {
            const s = getProjectStats(project.id)
            return (
              <motion.div key={project.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
                <Link to={`/projects/${project.id}`}
                  className="group block rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 hover:border-indigo-300 dark:hover:border-indigo-500/40 hover:shadow-sm transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-md bg-indigo-50 dark:bg-indigo-950/40">
                      <FolderOpen className="h-4 w-4 text-indigo-500" />
                    </div>
                    <Avatar name={user?.name || 'U'} size="sm" />
                  </div>
                  <h3 className="text-[13.5px] font-semibold mb-0.5 text-zinc-900 dark:text-zinc-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{project.name}</h3>
                  {project.description && <p className="text-[12px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mb-3 leading-relaxed">{project.description}</p>}
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10.5px] text-zinc-400">{s.done}/{s.total} tasks</span>
                      <span className="text-[10.5px] font-semibold text-indigo-600 dark:text-indigo-400">{s.pct}%</span>
                    </div>
                    <div className="h-1 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                      <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${s.pct}%` }} />
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mt-3 text-[10.5px] text-zinc-400">
                    <Calendar className="h-3 w-3" />{format(new Date(project.created_at), 'MMM d, yyyy')}
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
