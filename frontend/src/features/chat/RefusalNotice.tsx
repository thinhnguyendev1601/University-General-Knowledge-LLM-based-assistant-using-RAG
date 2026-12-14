import { InfoIcon } from '@/components/icons'
import { useTranslation } from '@/hooks/useTranslation'
import type { ChatMessage } from '@/types'
import { formatDate } from '@/utils'
import { refusalReasonKey } from './refusalReasons'
import styles from './MessageList.module.css'

interface RefusalNoticeProps {
  message: ChatMessage
  focused: boolean
  onFocus: (messageId: string) => void
}

/** A refused answer: calm and clearly not a normal answer, and never an error. */
export function RefusalNotice({
  message,
  focused,
  onFocus,
}: RefusalNoticeProps) {
  const { t, language } = useTranslation()
  return (
    <div className={`${styles.row} ${styles.rowAssistant}`}>
      <article
        className={styles.refusal}
        data-focused={focused}
        onClick={() => onFocus(message.id)}
      >
        <div className={styles.refusalHead}>
          <InfoIcon />
          <h3 className={styles.refusalTitle}>{t('chat.refusal.title')}</h3>
        </div>
        <p>{t(refusalReasonKey(message.refusalReason))}</p>
        {message.content && (
          <p className={styles.refusalContent}>{message.content}</p>
        )}
        <span className={styles.time}>
          {formatDate(message.createdAt, language)}
        </span>
      </article>
    </div>
  )
}
