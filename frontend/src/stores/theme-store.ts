import { create } from 'zustand'

type Theme = 'light' | 'dark'

interface ThemeState {
  theme: Theme
  toggle: () => void
  hydrate: () => void
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: 'dark',

  toggle: () => {
    const next = get().theme === 'light' ? 'dark' : 'light'
    localStorage.setItem('theme', next)
    document.documentElement.classList.toggle('dark', next === 'dark')
    set({ theme: next })
  },

  hydrate: () => {
    const saved = localStorage.getItem('theme') as Theme | null
    // Default to dark mode (ignore system preference); user can toggle to light and it'll persist.
    const theme: Theme = saved || 'dark'
    document.documentElement.classList.toggle('dark', theme === 'dark')
    set({ theme })
  },
}))
