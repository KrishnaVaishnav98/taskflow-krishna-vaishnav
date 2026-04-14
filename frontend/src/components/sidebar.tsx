import { NavLink, Link } from 'react-router-dom'
import {
  LayoutDashboard, ListTodo, FolderKanban, Calendar as CalIcon,
  Activity, Users2, Plus, Layers, Search, LogOut,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useProjects } from '@/features/projects/hooks/use-projects'
import { useUsers } from '@/features/tasks/hooks/use-users'
import { useAuthStore } from '@/stores/auth-store'
import { Avatar } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

interface SidebarProps {
  onOpenCommand: () => void
  onCreateProject: () => void
}

const MAIN_NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/my-tasks', label: 'My Tasks', icon: ListTodo },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/calendar', label: 'Calendar', icon: CalIcon },
  { to: '/activity', label: 'Activity', icon: Activity },
  { to: '/team', label: 'Team', icon: Users2 },
]

export function Sidebar({ onOpenCommand, onCreateProject }: SidebarProps) {
  const { data: projects = [] } = useProjects()
  const { data: users = [] } = useUsers()
  const currentUser = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 h-14 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-center w-7 h-7 rounded-md bg-gradient-to-br from-indigo-500 to-violet-500">
          <Layers className="h-3.5 w-3.5 text-white" />
        </div>
        <span className="text-[13px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">TaskFlow</span>
        <kbd className="ml-auto hidden xl:inline-flex items-center h-5 px-1.5 rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-[10px] font-mono font-medium text-zinc-400">⌘K</kbd>
      </div>

      {/* Search button */}
      <div className="p-3">
        <button
          onClick={onOpenCommand}
          className="w-full h-8 flex items-center gap-2 px-2.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 text-[12px] text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Quick search...</span>
          <kbd className="ml-auto text-[10px] font-mono">⌘K</kbd>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-3 space-y-5">
        {/* Main nav */}
        <div>
          <div className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Workspace</div>
          <div className="space-y-0.5">
            {MAIN_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 h-7 px-2 rounded-md text-[12.5px] font-medium transition-colors',
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100',
                  )
                }
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>

        {/* Projects */}
        <div>
          <div className="flex items-center justify-between px-2 mb-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Projects</span>
            <button
              onClick={onCreateProject}
              className="p-0.5 rounded text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
              title="New project"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
          <div className="space-y-0.5">
            {projects.slice(0, 6).map((p) => (
              <NavLink
                key={p.id}
                to={`/projects/${p.id}`}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 h-7 px-2 rounded-md text-[12.5px] transition-colors truncate',
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 font-medium'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100',
                  )
                }
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span className="truncate">{p.name}</span>
              </NavLink>
            ))}
          </div>
        </div>

        {/* Team */}
        <div>
          <div className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Team</div>
          <div className="space-y-0.5">
            {users.slice(0, 6).map((u) => (
              <Link
                key={u.id}
                to="/team"
                className="flex items-center gap-2 h-7 px-2 rounded-md text-[12.5px] text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100 transition-colors"
              >
                <Avatar name={u.name} size="sm" />
                <span className="truncate">{u.name}</span>
                {u.id === currentUser?.id && <span className="ml-auto text-[10px] text-zinc-400">you</span>}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-zinc-200 dark:border-zinc-800 p-3">
        <div className="flex items-center gap-2 px-2 py-1.5 rounded-md">
          {currentUser && <Avatar name={currentUser.name} size="sm" />}
          <div className="flex-1 min-w-0">
            <div className="text-[12px] font-medium text-zinc-900 dark:text-zinc-50 truncate">{currentUser?.name}</div>
            <div className="text-[10.5px] text-zinc-400 truncate">{currentUser?.email}</div>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400 transition-colors"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )
}
