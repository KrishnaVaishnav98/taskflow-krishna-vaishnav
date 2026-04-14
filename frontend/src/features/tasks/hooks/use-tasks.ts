import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type {
  Task,
  CreateTaskInput,
  UpdateTaskInput,
  ProjectWithTasks,
} from '@/types'

export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateTaskInput) =>
      api.post<Task>(`/projects/${projectId}/tasks`, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] })
    },
  })
}

export function useUpdateTask(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, input }: { taskId: string; input: UpdateTaskInput }) =>
      api.patch<Task>(`/tasks/${taskId}`, input),

    // Optimistic update
    onMutate: async ({ taskId, input }) => {
      await queryClient.cancelQueries({ queryKey: ['project', projectId] })

      const previous = queryClient.getQueryData<ProjectWithTasks>([
        'project',
        projectId,
      ])

      queryClient.setQueryData<ProjectWithTasks>(
        ['project', projectId],
        (old) => {
          if (!old) return old
          return {
            ...old,
            tasks: old.tasks.map((t) =>
              t.id === taskId
                ? { ...t, ...input, updated_at: new Date().toISOString() }
                : t,
            ),
          }
        },
      )

      return { previous }
    },

    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(
          ['project', projectId],
          context.previous,
        )
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] })
    },
  })
}

export function useDeleteTask(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (taskId: string) => api.delete(`/tasks/${taskId}`),

    onMutate: async (taskId) => {
      await queryClient.cancelQueries({ queryKey: ['project', projectId] })

      const previous = queryClient.getQueryData<ProjectWithTasks>([
        'project',
        projectId,
      ])

      queryClient.setQueryData<ProjectWithTasks>(
        ['project', projectId],
        (old) => {
          if (!old) return old
          return {
            ...old,
            tasks: old.tasks.filter((t) => t.id !== taskId),
          }
        },
      )

      return { previous }
    },

    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(
          ['project', projectId],
          context.previous,
        )
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] })
    },
  })
}
