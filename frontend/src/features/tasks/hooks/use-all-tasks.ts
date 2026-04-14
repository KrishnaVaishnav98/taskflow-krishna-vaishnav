import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Task } from '@/types'

export function useAllTasks() {
  return useQuery({
    queryKey: ['tasks', 'all'],
    queryFn: () => api.get<{ tasks: Task[] }>('/tasks').then((r) => r.tasks),
  })
}
