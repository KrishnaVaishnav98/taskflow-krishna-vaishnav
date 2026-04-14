import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod/v4'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Trash2, Loader2, ChevronDown, CalendarDays } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Task, TaskStatus, TaskPriority, User } from '@/types'

const taskSchema = z.object({ title: z.string().min(1, 'Title is required'), description: z.string().optional(), status: z.enum(['todo', 'in_progress', 'done']), priority: z.enum(['low', 'medium', 'high']), assignee_id: z.string().optional(), due_date: z.string().optional() })
type TaskFormValues = z.infer<typeof taskSchema>

interface TaskPanelProps { open: boolean; task: Task | null; defaultStatus?: TaskStatus; users: User[]; isCreating: boolean; isUpdating: boolean; onClose: () => void; onCreate: (data: TaskFormValues) => void; onUpdate: (taskId: string, data: Partial<TaskFormValues>) => void; onDelete: (taskId: string) => void }

const STATUS_OPTS: { value: TaskStatus; label: string; dot: string }[] = [
  { value: 'todo', label: 'To Do', dot: 'bg-slate-400' },
  { value: 'in_progress', label: 'In Progress', dot: 'bg-amber-500' },
  { value: 'done', label: 'Done', dot: 'bg-emerald-500' },
]
const PRIORITY_OPTS: { value: TaskPriority; label: string; dot: string }[] = [
  { value: 'low', label: 'Low', dot: 'bg-slate-400' },
  { value: 'medium', label: 'Medium', dot: 'bg-amber-500' },
  { value: 'high', label: 'High', dot: 'bg-red-500' },
]

const inputCls = 'w-full h-11 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all hover:border-zinc-300 dark:hover:border-zinc-600'

export function TaskPanel({ open, task, defaultStatus = 'todo', users, isCreating, isUpdating, onClose, onCreate, onUpdate, onDelete }: TaskPanelProps) {
  const isEdit = !!task
  const form = useForm<TaskFormValues>({ resolver: zodResolver(taskSchema), defaultValues: { title: '', description: '', status: defaultStatus, priority: 'medium', assignee_id: '', due_date: '' } })

  useEffect(() => {
    if (task) form.reset({ title: task.title, description: task.description || '', status: task.status, priority: task.priority, assignee_id: task.assignee_id || '', due_date: task.due_date || '' })
    else form.reset({ title: '', description: '', status: defaultStatus, priority: 'medium', assignee_id: '', due_date: '' })
  }, [task, defaultStatus, form])

  const onSubmit = form.handleSubmit((data) => { if (isEdit && task) onUpdate(task.id, data); else onCreate(data) })
  const isLoading = isCreating || isUpdating

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 z-50 h-full w-full max-w-md border-l border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 shadow-2xl overflow-y-auto"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 sticky top-0 z-10 bg-zinc-50 dark:bg-zinc-950">
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">{isEdit ? 'Edit Task' : 'New Task'}</h2>
              <div className="flex items-center gap-1.5">
                {isEdit && task && (
                  <button onClick={() => onDelete(task.id)} className="p-2 rounded-lg text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400 transition-colors"><Trash2 className="h-4 w-4" /></button>
                )}
                <button onClick={onClose} className="p-2 rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300 transition-colors"><X className="h-4 w-4" /></button>
              </div>
            </div>

            <form onSubmit={onSubmit} className="px-6 py-6 space-y-5">
              <div>
                <label className="block text-[13px] font-medium mb-2 text-zinc-600 dark:text-zinc-400">Title</label>
                <input {...form.register('title')} autoFocus placeholder="What needs to be done?" className={cn(inputCls, form.formState.errors.title && 'border-red-400 focus:border-red-500 focus:ring-red-500/20')} />
                {form.formState.errors.title && <p className="mt-1.5 text-xs font-medium text-red-500">{form.formState.errors.title.message}</p>}
              </div>

              <div>
                <label className="block text-[13px] font-medium mb-2 text-zinc-600 dark:text-zinc-400">Description <span className="text-zinc-400">(optional)</span></label>
                <textarea {...form.register('description')} placeholder="Add more details..." rows={3} className={cn(inputCls, 'h-auto py-3')} />
              </div>

              <div>
                <label className="block text-[13px] font-medium mb-2.5 text-zinc-600 dark:text-zinc-400">Status</label>
                <div className="flex gap-2">
                  {STATUS_OPTS.map((opt) => { const sel = form.watch('status') === opt.value; return (
                    <label key={opt.value} className={cn('flex-1 flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[13px] cursor-pointer transition-all duration-200',
                      sel ? 'border-indigo-500 bg-indigo-50 text-indigo-600 font-semibold dark:bg-indigo-950/30 dark:text-indigo-400 dark:border-indigo-500/50'
                        : 'border-zinc-200 text-zinc-500 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800')}>
                      <input type="radio" value={opt.value} {...form.register('status')} className="sr-only" />
                      <span className={cn('w-2 h-2 rounded-full', opt.dot)} />{opt.label}
                    </label>
                  )})}
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium mb-2.5 text-zinc-600 dark:text-zinc-400">Priority</label>
                <div className="flex gap-2">
                  {PRIORITY_OPTS.map((opt) => { const sel = form.watch('priority') === opt.value; return (
                    <label key={opt.value} className={cn('flex-1 flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[13px] cursor-pointer transition-all duration-200',
                      sel ? 'border-indigo-500 bg-indigo-50 text-indigo-600 font-semibold dark:bg-indigo-950/30 dark:text-indigo-400 dark:border-indigo-500/50'
                        : 'border-zinc-200 text-zinc-500 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800')}>
                      <input type="radio" value={opt.value} {...form.register('priority')} className="sr-only" />
                      <span className={cn('w-2 h-2 rounded-full', opt.dot)} />{opt.label}
                    </label>
                  )})}
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium mb-2 text-zinc-600 dark:text-zinc-400">Assignee</label>
                <div className="relative">
                  <select {...form.register('assignee_id')} className={cn(inputCls, 'appearance-none pr-10 cursor-pointer')}>
                    <option value="">Unassigned</option>
                    {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none text-zinc-400" />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium mb-2 text-zinc-600 dark:text-zinc-400">Due date</label>
                <div className="relative">
                  <input type="date" {...form.register('due_date')} className={cn(inputCls, 'pl-10 cursor-pointer')} />
                  <CalendarDays className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none text-zinc-400" />
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button type="button" onClick={onClose} className="flex-1 h-11 text-sm font-medium rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">Cancel</button>
                <button type="submit" disabled={isLoading} className="flex-1 h-11 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 active:scale-[0.98] disabled:opacity-50 transition-all">
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : isEdit ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
