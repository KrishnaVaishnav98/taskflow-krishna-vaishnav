import { useMutation } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/auth-store'
import type { AuthResponse, LoginInput } from '@/types'

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth)

  return useMutation({
    mutationFn: (input: LoginInput) =>
      api.post<AuthResponse>('/auth/login', input),
    onSuccess: (data) => {
      setAuth(data.user, data.token)
    },
  })
}
