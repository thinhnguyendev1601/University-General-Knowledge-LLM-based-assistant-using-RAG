import { Badge } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import type { ChatMessage } from '@/types'
import { formatDate } from '@/utils'
import { getAnswerText } from '@/utils/chatFormat'
import { CitationChips } from './CitationChips'
import styles from './MessageList.module.css'

interface AssistantMessageProps {
  message: ChatMessage
  /** This message is the one the documents panel is showing. */
  focused: boolean
  activeIndex: number | null
  onFocus: (messageId: string) => void
  onOpenSource: (messageId: string, index: number) => void
}

export function AssistantMessage({
  message,
  focused,
  activeIndex,
  onFocus,
  onOpenSource,
}: AssistantMessageProps) {
  const { t, language } = useTranslation()
  const citations = message.citations ?? []
  const scopeIds = message.institution?.ids ?? []

  // The click is a pointer shortcut; keyboard users reach sources via the chips.
  return (
    <div className={`${styles.row} ${styles.rowAssistant}`}>
      <article
        className={styles.assistantCard}
        data-focused={focused}
        onClick={() => onFocus(message.id)}
      >
        <div className={styles.cardHead}>
          <Badge tone="brand">{t('chat.messages.assistant')}</Badge>
          {scopeIds.map((id) => (
            <Badge key={id}>{id.toUpperCase()}</Badge>
          ))}
        </div>
        <p className={styles.answer}>{getAnswerText(message)}</p>
        {citations.length > 0 && (
          <CitationChips
            citations={citations}
            activeIndex={focused ? activeIndex : null}
            onOpen={(index) => onOpenSource(message.id, index)}
          />
        )}
        <span className={styles.time}>
          {formatDate(message.createdAt, language)}
        </span>
      </article>
    </div>
  )
}
