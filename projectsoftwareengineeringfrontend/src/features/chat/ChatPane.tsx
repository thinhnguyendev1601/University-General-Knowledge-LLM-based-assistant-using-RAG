import type { ReactNode } from 'react'
import type { ChatMessage } from '@/types'
import { MessageList } from './MessageList'
import { StatusBanner } from './StatusBanner'
import styles from './ChatWorkspace.module.css'

interface ChatPaneProps {
  messages: ChatMessage[]
  waiting: boolean
  loadingMessages: boolean
  focusedId: string | undefined
  focusedIndex: number | null
  error: string | null
  retryAt: number
  onRetry: () => void
  onFocusMessage: (messageId: string) => void
  onOpenSource: (messageId: string, index: number) => void
  /** The docked composer. */
  children: ReactNode
}

/** Right side of the expanded workspace: stream, retry bar, docked composer. */
export function ChatPane({
  messages,
  waiting,
  loadingMessages,
  focusedId,
  focusedIndex,
  error,
  retryAt,
  onRetry,
  onFocusMessage,
  onOpenSource,
  children,
}: ChatPaneProps) {
  return (
    <>
      <MessageList
        messages={messages}
        waiting={waiting}
        loadingMessages={loadingMessages}
        focusedId={focusedId}
        focusedIndex={focusedIndex}
        onFocusMessage={onFocusMessage}
        onOpenSource={onOpenSource}
      />
      <StatusBanner
        messages={messages}
        error={error}
        waiting={waiting}
        retryAt={retryAt}
        onRetry={onRetry}
      />
      <div className={styles.dock}>{children}</div>
    </>
  )
}
