import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod/v4'
import { motion, AnimatePresence } from 'framer-motion'
import { Layers, Eye, EyeOff, Loader2, ArrowRight, Sparkles, Shield, Zap } from 'lucide-react'
import { useLogin } from '../hooks/use-login'
import { useRegister } from '../hooks/use-register'
import { useAuthStore } from '@/stores/auth-store'
import { ApiResponseError } from '@/lib/api'
import { cn } from '@/lib/utils'

const loginSchema = z.object({
  email: z.email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})
const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type LoginValues = z.infer<typeof loginSchema>
type RegisterValues = z.infer<typeof registerSchema>

const FEATURES = [
  { icon: Zap, title: 'Lightning Fast', desc: 'Instant drag-and-drop updates' },
  { icon: Shield, title: 'Secure by Design', desc: 'Enterprise-grade authentication' },
  { icon: Sparkles, title: 'Beautiful Kanban', desc: 'Visual task management' },
]

export function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const user = useAuthStore((s) => s.user)
  const loginMutation = useLogin()
  const registerMutation = useRegister()
  const loginForm = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })
  const registerForm = useForm<RegisterValues>({ resolver: zodResolver(registerSchema), defaultValues: { name: '', email: '', password: '' } })

  if (user) return <Navigate to="/" replace />
  const isLoading = loginMutation.isPending || registerMutation.isPending

  const onLogin = loginForm.handleSubmit(async (data) => {
    setApiError(null)
    try { await loginMutation.mutateAsync(data) }
    catch (err) { if (err instanceof ApiResponseError) setApiError(err.message) }
  })

  const onRegister = registerForm.handleSubmit(async (data) => {
    setApiError(null)
    try { await registerMutation.mutateAsync(data) }
    catch (err) {
      if (err instanceof ApiResponseError) {
        if (err.fields) Object.entries(err.fields).forEach(([key, msg]) => registerForm.setError(key as keyof RegisterValues, { message: msg }))
        else setApiError(err.message)
      }
    }
  })

  const switchMode = () => { setMode((m) => m === 'login' ? 'register' : 'login'); setApiError(null); loginForm.reset(); registerForm.reset() }

  const inputCls = (hasError: boolean) => cn(
    'w-full h-11 rounded-xl border px-4 text-sm outline-none transition-all duration-200 bg-white dark:bg-zinc-900',
    'border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600',
    'focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20',
    hasError && 'border-red-400 dark:border-red-500 focus:border-red-500 focus:ring-red-500/20',
  )

  return (
    <div className="min-h-screen flex bg-zinc-50 dark:bg-zinc-950">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden bg-gradient-to-br from-indigo-950 via-violet-950 to-purple-950">
        <div className="absolute inset-0 overflow-hidden">
          <motion.div animate={{ x: [0, 30, 0], y: [0, -20, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} className="absolute top-16 left-16 w-80 h-80 rounded-full opacity-20 bg-[radial-gradient(circle,#818cf8,transparent_70%)]" />
          <motion.div animate={{ x: [0, -20, 0], y: [0, 30, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} className="absolute bottom-16 right-16 w-96 h-96 rounded-full opacity-15 bg-[radial-gradient(circle,#c084fc,transparent_70%)]" />
          <motion.div animate={{ x: [0, 15, 0], y: [0, 15, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} className="absolute top-1/2 left-1/3 w-64 h-64 rounded-full opacity-10 bg-[radial-gradient(circle,#f0abfc,transparent_70%)]" />
        </div>
        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] bg-[length:32px_32px]" />
        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm"><Layers className="h-5 w-5" /></div>
            <span className="text-xl font-bold tracking-tight">TaskFlow</span>
          </div>
          <div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-4xl font-bold leading-[1.15] mb-4">
              Ship faster with<br /><span className="bg-gradient-to-r from-indigo-200 via-purple-200 to-pink-200 bg-clip-text text-transparent">visual clarity.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="text-white/50 text-lg max-w-sm leading-relaxed">
              The task management system for teams that value simplicity and speed.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-10 space-y-4">
              {FEATURES.map((f, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-white/[0.08] backdrop-blur-sm"><f.icon className="h-4 w-4 text-indigo-300" /></div>
                  <div><p className="text-sm font-medium text-white/90">{f.title}</p><p className="text-xs text-white/40">{f.desc}</p></div>
                </div>
              ))}
            </motion.div>
          </div>
          <p className="text-xs text-white/30">Trusted by teams worldwide</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[400px]">
          <div className="lg:hidden flex items-center gap-2.5 mb-10 justify-center">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500"><Layers className="h-4 w-4 text-white" /></div>
            <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">TaskFlow</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={mode} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}>
              <h2 className="text-2xl font-bold mb-1 text-zinc-900 dark:text-zinc-50">{mode === 'login' ? 'Welcome back' : 'Get started'}</h2>
              <p className="text-[15px] mb-7 text-zinc-500 dark:text-zinc-400">{mode === 'login' ? 'Sign in to continue to your workspace' : 'Create your account in seconds'}</p>

              {apiError && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-5 rounded-xl px-4 py-3 text-sm font-medium overflow-hidden bg-red-50 text-red-600 border border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900/50">
                  {apiError}
                </motion.div>
              )}

              <form onSubmit={mode === 'login' ? onLogin : onRegister} className="space-y-4">
                {mode === 'register' && (
                  <div>
                    <label className="block text-[13px] font-medium mb-2 text-zinc-600 dark:text-zinc-400">Full name</label>
                    <input {...registerForm.register('name')} type="text" placeholder="Jane Doe" className={inputCls(!!registerForm.formState.errors.name)} />
                    {registerForm.formState.errors.name && <p className="mt-1.5 text-xs font-medium text-red-500">{registerForm.formState.errors.name.message}</p>}
                  </div>
                )}
                <div>
                  <label className="block text-[13px] font-medium mb-2 text-zinc-600 dark:text-zinc-400">Email address</label>
                  <input {...(mode === 'login' ? loginForm.register('email') : registerForm.register('email'))} type="email" placeholder="you@example.com" className={inputCls(!!(mode === 'login' ? loginForm.formState.errors.email : registerForm.formState.errors.email))} />
                  {(mode === 'login' ? loginForm.formState.errors.email : registerForm.formState.errors.email) && <p className="mt-1.5 text-xs font-medium text-red-500">{mode === 'login' ? loginForm.formState.errors.email?.message : registerForm.formState.errors.email?.message}</p>}
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-2 text-zinc-600 dark:text-zinc-400">Password</label>
                  <div className="relative">
                    <input {...(mode === 'login' ? loginForm.register('password') : registerForm.register('password'))} type={showPassword ? 'text' : 'password'} placeholder={mode === 'login' ? 'Enter your password' : 'Min. 6 characters'} className={cn(inputCls(!!(mode === 'login' ? loginForm.formState.errors.password : registerForm.formState.errors.password)), 'pr-11')} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {(mode === 'login' ? loginForm.formState.errors.password : registerForm.formState.errors.password) && <p className="mt-1.5 text-xs font-medium text-red-500">{mode === 'login' ? loginForm.formState.errors.password?.message : registerForm.formState.errors.password?.message}</p>}
                </div>
                <button type="submit" disabled={isLoading} className="w-full h-11 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950">
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>{mode === 'login' ? 'Sign in' : 'Create account'}<ArrowRight className="h-4 w-4" /></>}
                </button>
              </form>

              <div className="mt-7 flex items-center gap-3">
                <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-800" />
                <span className="text-xs text-zinc-400 dark:text-zinc-500">{mode === 'login' ? 'New to TaskFlow?' : 'Already have an account?'}</span>
                <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-800" />
              </div>
              <button onClick={switchMode} className="w-full h-11 mt-4 rounded-xl border text-sm font-medium border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:border-zinc-300 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:border-zinc-600 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                {mode === 'login' ? 'Create an account' : 'Sign in instead'}
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
