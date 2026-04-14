import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Moon, Sun, Layers } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { useThemeStore } from '@/stores/theme-store'
import { Avatar } from '@/components/ui/avatar'
import { motion } from 'framer-motion'

export function Navbar() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const { theme, toggle } = useThemeStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-50 border-b bg-white/70 backdrop-blur-xl saturate-[1.8] dark:bg-zinc-950/70">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500">
            <Layers className="h-4 w-4 text-white" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            TaskFlow
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <button
            onClick={toggle}
            className="inline-flex items-center justify-center rounded-lg w-9 h-9 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
            aria-label="Toggle theme"
          >
            <motion.div
              key={theme}
              initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              {theme === 'light' ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
            </motion.div>
          </button>

          {user && (
            <div className="flex items-center gap-1.5 ml-1.5 pl-2.5 border-l border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/60">
                <Avatar name={user.name} size="sm" />
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300 hidden sm:inline">
                  {user.name}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center justify-center rounded-lg w-9 h-9 text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:text-zinc-500 dark:hover:bg-red-950/30 dark:hover:text-red-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                aria-label="Log out"
              >
                <LogOut className="h-[18px] w-[18px]" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
