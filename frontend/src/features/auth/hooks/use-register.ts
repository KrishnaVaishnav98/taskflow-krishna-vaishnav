import { useMutation } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/auth-store'
import type { AuthResponse, RegisterInput } from '@/types'

export function useRegister() {
  const setAuth = useAuthStore((s) => s.setAuth)

  return useMutation({
    mutationFn: (input: RegisterInput) =>
      api.post<AuthResponse>('/auth/register', input),
    onSuccess: (data) => {
      setAuth(data.user, data.token)
    },
  })
}
