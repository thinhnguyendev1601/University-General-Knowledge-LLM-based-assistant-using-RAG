import { useTranslation } from '@/hooks/useTranslation'
import type { ChatMessage } from '@/types'
import { formatDate } from '@/utils'
import styles from './MessageList.module.css'

interface MessageBubbleProps {
  message: ChatMessage
}

/** A student's question, right-aligned in solid blue. */
export function MessageBubble({ message }: MessageBubbleProps) {
  const { t, language } = useTranslation()
  const failed = message.deliveryStatus === 'failed'
  return (
    <div className={`${styles.row} ${styles.rowUser}`}>
      <div className={styles.bubble}>{message.content}</div>
      <span className={styles.time}>
        {formatDate(message.createdAt, language)}
        {failed && `, ${t('chat.messages.unanswered')}`}
      </span>
    </div>
  )
}
