/**
 * SourcesPanel — "which document is being used" for one assistant message.
 * Shows skeletons while a reply is on its way, numbered source cards for
 * answers, and a calm notice for refusals or answers without citations.
 */
import { Badge } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import type { ChatMessage } from '@/types'
import { refusalReasonKey } from './refusalReasons'
import { SourceCard } from './SourceCard'
import styles from './SourcesPanel.module.css'

interface SourcesPanelProps {
  message: ChatMessage | undefined
  waiting: boolean
  /** 1-based citation to highlight, or null. */
  focusedIndex: number | null
  focusToken: number
}

export function SourcesPanel({
  message,
  waiting,
  focusedIndex,
  focusToken,
}: SourcesPanelProps) {
  const { t } = useTranslation()
  const citations = message?.citations ?? []
  const refused = message?.status === 'refused'
  const scope = message?.institution
  const scopeSource =
    scope?.source === 'user'
      ? t('chat.sources.scopeUser')
      : scope?.source === 'detected'
        ? t('chat.sources.scopeDetected')
        : null

  let body
  if (waiting) {
    body = (
      <>
        <p className={styles.status} role="status">
          {t('chat.sources.searching')}
        </p>
        <div className={styles.skeletons} aria-hidden="true">
          <div className={styles.skeleton} />
          <div className={styles.skeleton} />
          <div className={styles.skeleton} />
        </div>
      </>
    )
  } else if (!message) {
    body = <p className={styles.status}>{t('chat.sources.idle')}</p>
  } else if (refused || citations.length === 0) {
    body = (
      <div className={styles.notice}>
        <p>{t('chat.refusal.noSources')}</p>
        {refused && <p>{t(refusalReasonKey(message.refusalReason))}</p>}
      </div>
    )
  } else {
    body = (
      <>
        <div className={styles.cards}>
          {citations.map((citation, position) => (
            <SourceCard
              key={`${citation.chunkId}-${position}`}
              citation={citation}
              index={position + 1}
              focused={focusedIndex === position + 1}
              focusToken={focusToken}
            />
          ))}
        </div>
        <p className={styles.verifyHint}>{t('chat.sources.verifyHint')}</p>
      </>
    )
  }

  return (
    <section className={styles.panel} aria-label={t('chat.sources.titleIdle')}>
      <header className={styles.header}>
        <h2 className={styles.title}>
          {!waiting && citations.length > 0 && !refused
            ? t('chat.sources.title', { count: citations.length })
            : t('chat.sources.titleIdle')}
        </h2>
        {!waiting && scope && scope.ids.length > 0 && (
          <div className={styles.scope}>
            {scope.ids.map((id) => (
              <Badge key={id} tone="brand">
                {id.toUpperCase()}
              </Badge>
            ))}
            {scopeSource && <span>{scopeSource}</span>}
          </div>
        )}
      </header>
      {body}
    </section>
  )
}
