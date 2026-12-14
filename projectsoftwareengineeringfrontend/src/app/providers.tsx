/**
 * AppProviders — gom các provider dùng chung cho toàn app.
 * Theme, <html lang> và document.title được giữ đồng bộ với UI store.
 */
import { useEffect, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { translate } from '@/i18n'
import { useUIStore } from '@/hooks/useUIStore'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

interface AppProvidersProps {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  const theme = useUIStore((state) => state.theme)
  const language = useUIStore((state) => state.language)

  // Script trong index.html đã set data-theme trước render để tránh FOUC;
  // effect này giữ DOM đồng bộ khi state đổi sau đó.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Screen readers pick pronunciation from <html lang>; the tab title follows it.
  useEffect(() => {
    document.documentElement.lang = language
    document.title = translate(language, 'app.documentTitle')
  }, [language])

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}
