/**
 * HomePage — route "/": the signed-in dashboard (history, prompt card, chat).
 */
import { Header } from '@/components/Header'
import { ChatWorkspace } from '@/features/chat'

export function HomePage() {
  return (
    <>
      <Header showSidebarToggle />
      <ChatWorkspace />
    </>
  )
}
