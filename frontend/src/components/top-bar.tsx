import { useNavigate } from 'react-router-dom'
import { LogOut, Moon, Sun, Menu, Search } from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores/auth-store'
import { useThemeStore } from '@/stores/theme-store'
import { Avatar } from '@/components/ui/avatar'

interface TopBarProps {
  onOpenMobileSidebar: () => void
  onOpenCommand: () => void
  title?: string
}

export function TopBar({ onOpenMobileSidebar, onOpenCommand, title }: TopBarProps) {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const { theme, toggle } = useThemeStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="h-12 flex items-center justify-between px-4 border-b border-zinc-200 dark:border-zinc-800 bg-white/70 backdrop-blur-xl dark:bg-zinc-950/70 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          aria-label="Menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        {title && <h1 className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-50">{title}</h1>}
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={onOpenCommand}
          className="lg:hidden p-1.5 rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          aria-label="Search"
        >
          <Search className="h-4 w-4" />
        </button>
        <button
          onClick={toggle}
          className="p-1.5 rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          aria-label="Toggle theme"
        >
          <motion.div key={theme} initial={{ rotate: -90, opacity: 0, scale: 0.5 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </motion.div>
        </button>
        <div className="flex items-center gap-1 ml-1 pl-2 border-l border-zinc-200 dark:border-zinc-800">
          {user && <Avatar name={user.name} size="sm" className="lg:hidden" />}
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[12px] font-medium text-zinc-600 dark:text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400 transition-colors"
            aria-label="Log out"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  )
}
