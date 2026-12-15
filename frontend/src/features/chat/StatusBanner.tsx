import { useEffect, useState } from 'react'
import { Button } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import { localizeServerMessage } from '@/i18n/serverMessages'
import type { ChatMessage } from '@/types'
import styles from './MessageList.module.css'

interface StatusBannerProps {
  messages: ChatMessage[]
  error: string | null
  /** A reply is on its way: the waiting indicator replaces the banner. */
  waiting: boolean
  retryAt: number
  onRetry: () => void
}

/** Error and retry bar. The retry reuses the original requestId (see useChat). */
export function StatusBanner({
  messages,
  error,
  waiting,
  retryAt,
  onRetry,
}: StatusBannerProps) {
  const { t, language } = useTranslation()
  const [remaining, setRemaining] = useState(0)

  useEffect(() => {
    const update = () =>
      setRemaining(Math.max(0, Math.ceil((retryAt - Date.now()) / 1000)))
    const initial = setTimeout(update, 0)
    const timer = setInterval(update, 250)
    return () => {
      clearTimeout(initial)
      clearInterval(timer)
    }
  }, [retryAt])

  const unfinished = messages.some(
    (item) =>
      item.role === 'user' &&
      item.deliveryStatus !== undefined &&
      item.deliveryStatus !== 'completed'
  )
  if (waiting || (!error && !unfinished)) return null

  return (
    <div className={styles.banner} role="alert">
      <span>
        {error
          ? localizeServerMessage(language, error)
          : t('chat.messages.incomplete')}
      </span>
      <Button
        size="sm"
        onClick={onRetry}
        disabled={remaining > 0}
        id="retry-btn"
      >
        {remaining > 0
          ? t('chat.messages.retryIn', { seconds: remaining })
          : t('common.retry')}
      </Button>
    </div>
  )
}
