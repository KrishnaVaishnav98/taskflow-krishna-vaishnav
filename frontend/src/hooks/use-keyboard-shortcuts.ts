import { useEffect, useCallback } from 'react'

interface ShortcutHandlers {
  onCreateTask?: () => void
  onClosePanel?: () => void
  onFocusSearch?: () => void
  onShowHelp?: () => void
}

export function useKeyboardShortcuts({
  onCreateTask,
  onClosePanel,
  onFocusSearch,
  onShowHelp,
}: ShortcutHandlers) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if (e.key === 'Escape') {
          ;(e.target as HTMLElement).blur()
          onClosePanel?.()
        }
        return
      }

      switch (e.key) {
        case 'c':
        case 'C':
          if (!e.metaKey && !e.ctrlKey) {
            e.preventDefault()
            onCreateTask?.()
          }
          break
        case 'Escape':
          onClosePanel?.()
          break
        case '/':
          e.preventDefault()
          onFocusSearch?.()
          break
        case '?':
          e.preventDefault()
          onShowHelp?.()
          break
      }
    },
    [onCreateTask, onClosePanel, onFocusSearch, onShowHelp],
  )

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
}
