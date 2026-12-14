/**
 * UI store: preferences and layout state only (theme, language, history rail).
 * No business data. Only theme and language are persisted.
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_LANGUAGE, isLanguage, type Language } from '@/i18n'

type Theme = 'light' | 'dark'

interface UIState {
  theme: Theme
  language: Language
  /** History rail: docked on desktop, slide-over drawer on mobile. */
  sidebarOpen: boolean
  toggleTheme: () => void
  setTheme: (theme: Theme) => void
  setLanguage: (language: Language) => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
}

/** Follow the OS preference until the user has made a choice. */
function getSystemTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

/** Docked rail on desktop, closed drawer on small screens. */
function defaultSidebarOpen(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(min-width: 768px)').matches
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      theme: getSystemTheme(),
      language: DEFAULT_LANGUAGE,
      sidebarOpen: defaultSidebarOpen(),

      toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light'
        document.documentElement.setAttribute('data-theme', newTheme)
        set({ theme: newTheme })
      },

      setTheme: (theme) => {
        document.documentElement.setAttribute('data-theme', theme)
        set({ theme })
      },

      setLanguage: (language) => {
        document.documentElement.lang = language
        set({ language })
      },

      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    }),
    {
      name: 'ui-storage',
      // Only preferences persist; layout state starts fresh.
      partialize: (state) => ({ theme: state.theme, language: state.language }),
      // Validate stored values so a hand-edited or stale entry cannot break the UI.
      merge: (persisted, current) => {
        const stored = (
          typeof persisted === 'object' && persisted !== null ? persisted : {}
        ) as { theme?: unknown; language?: unknown }
        return {
          ...current,
          theme:
            stored.theme === 'light' || stored.theme === 'dark'
              ? stored.theme
              : current.theme,
          language: isLanguage(stored.language)
            ? stored.language
            : current.language,
        }
      },
    }
  )
)
