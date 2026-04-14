import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuthStore } from '@/stores/auth-store'
import { useThemeStore } from '@/stores/theme-store'
import { ProtectedRoute } from '@/routes/protected-route'
import { Sidebar } from '@/components/sidebar'
import { TopBar } from '@/components/top-bar'
import { CommandPalette } from '@/components/command-palette'
import { ErrorBoundary } from '@/components/error-boundary'
import { useUIStore } from '@/stores/ui-store'
import { AuthPage } from '@/features/auth/components/auth-page'
import { DashboardPage } from '@/features/dashboard/dashboard-page'
import { MyTasksPage } from '@/features/dashboard/my-tasks-page'
import { TeamPage } from '@/features/dashboard/team-page'
import { ActivityPage } from '@/features/dashboard/activity-page'
import { CalendarPage } from '@/features/dashboard/calendar-page'
import { ProjectsPage } from '@/features/projects/components/projects-page'
import { ProjectDetailPage } from '@/features/projects/components/project-detail-page'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 60, retry: 1, refetchOnWindowFocus: false },
  },
})

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.12 }}
      >
        <Routes location={location}>
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/my-tasks" element={<MyTasksPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/activity" element={<ActivityPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

function AppShell() {
  const [commandOpen, setCommandOpen] = useState(false)
  const navigate = useNavigate()
  const setCreateProjectOpen = useUIStore((s) => s.setCreateProjectOpen)

  // ⌘K global shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCommandOpen((v) => !v)
      } else if (e.key === 'Escape' && commandOpen) {
        setCommandOpen(false)
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [commandOpen])

  const handleCreateProject = () => {
    navigate('/projects')
    // Small delay so navigation completes before opening modal
    setTimeout(() => setCreateProjectOpen(true), 50)
  }

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Sidebar onOpenCommand={() => setCommandOpen(true)} onCreateProject={handleCreateProject} />
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar onOpenMobileSidebar={() => {}} onOpenCommand={() => setCommandOpen(true)} />
        <main className="flex-1">
          <ErrorBoundary>
            <AnimatedRoutes />
          </ErrorBoundary>
        </main>
      </div>
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
    </div>
  )
}

export default function App() {
  const hydrate = useAuthStore((s) => s.hydrate)
  const hydrateTheme = useThemeStore((s) => s.hydrate)

  useEffect(() => {
    hydrate()
    hydrateTheme()
  }, [hydrate, hydrateTheme])

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/*" element={<AppShell />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" toastOptions={{ className: 'text-[12px]' }} />
    </QueryClientProvider>
  )
}
