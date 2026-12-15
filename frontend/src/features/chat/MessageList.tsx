/**
 * MessageList — the conversation stream with smart auto-scroll: it follows new
 * messages only while the reader is near the bottom, or after they just sent.
 */
import { useEffect, useRef } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import type { ChatMessage } from '@/types'
import { AssistantMessage } from './AssistantMessage'
import { MessageBubble } from './MessageBubble'
import { RefusalNotice } from './RefusalNotice'
import styles from './MessageList.module.css'

const NEAR_BOTTOM_PX = 96

interface MessageListProps {
  messages: ChatMessage[]
  waiting: boolean
  loadingMessages: boolean
  focusedId: string | undefined
  focusedIndex: number | null
  onFocusMessage: (messageId: string) => void
  onOpenSource: (messageId: string, index: number) => void
}

export function MessageList({
  messages,
  waiting,
  loadingMessages,
  focusedId,
  focusedIndex,
  onFocusMessage,
  onOpenSource,
}: MessageListProps) {
  const { t } = useTranslation()
  const list = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const pinned = useRef(true)
  const lastRole = messages.at(-1)?.role

  useEffect(() => {
    if (lastRole === 'user') pinned.current = true
    if (!pinned.current) return
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    end.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  }, [messages.length, lastRole, waiting])

  const handleScroll = () => {
    const element = list.current
    if (!element) return
    const distance =
      element.scrollHeight - element.scrollTop - element.clientHeight
    pinned.current = distance < NEAR_BOTTOM_PX
  }

  return (
    <div
      ref={list}
      className={styles.list}
      role="log"
      aria-label={t('chat.messages.listLabel')}
      onScroll={handleScroll}
    >
      {loadingMessages && (
        <p className={styles.loading} role="status">
          {t('chat.messages.loading')}
        </p>
      )}
      {messages.map((message) => {
        if (message.role === 'user') {
          return <MessageBubble key={message.id} message={message} />
        }
        const focused = message.id === focusedId
        return message.status === 'refused' ? (
          <RefusalNotice
            key={message.id}
            message={message}
            focused={focused}
            onFocus={onFocusMessage}
          />
        ) : (
          <AssistantMessage
            key={message.id}
            message={message}
            focused={focused}
            activeIndex={focusedIndex}
            onFocus={onFocusMessage}
            onOpenSource={onOpenSource}
          />
        )
      })}
      {waiting && (
        <div className={styles.waiting}>
          <span className={styles.dots} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>{t('chat.messages.waiting')}</span>
        </div>
      )}
      <div ref={end} />
    </div>
  )
}
