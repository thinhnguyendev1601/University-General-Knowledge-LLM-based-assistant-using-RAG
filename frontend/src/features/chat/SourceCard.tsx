import { useEffect, useId, useRef } from 'react'
import { ExternalLinkIcon } from '@/components/icons'
import { Badge } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import type { ChatCitation } from '@/types'
import { isSafeHttpUrl } from '@/utils/chatFormat'
import styles from './SourcesPanel.module.css'

interface SourceCardProps {
  citation: ChatCitation
  /** 1-based number, matching the chips in the chat. */
  index: number
  focused: boolean
  /** Changes on every selection, so choosing the same card again scrolls again. */
  focusToken: number
}

export function SourceCard({
  citation,
  index,
  focused,
  focusToken,
}: SourceCardProps) {
  const { t } = useTranslation()
  const card = useRef<HTMLElement>(null)
  const titleId = useId()

  useEffect(() => {
    if (!focused) return
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    card.current?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'nearest',
    })
  }, [focused, focusToken])

  const title = citation.title ?? citation.docId ?? t('chat.sources.untitled')
  const crumbs = citation.section ? citation.section.split(' > ') : []

  return (
    <article
      ref={card}
      className={styles.card}
      data-focused={focused}
      aria-labelledby={titleId}
      aria-current={focused ? 'true' : undefined}
    >
      <header className={styles.cardHead}>
        <span className={styles.index}>[{index}]</span>
        <h3 id={titleId} className={styles.cardTitle}>
          {title}
        </h3>
      </header>
      <div className={styles.meta}>
        {citation.title !== null && citation.docId && (
          <Badge>{citation.docId}</Badge>
        )}
        {citation.page !== null && (
          <Badge>{t('chat.sources.page', { page: citation.page })}</Badge>
        )}
      </div>
      {crumbs.length > 0 && (
        <p className={styles.crumbs}>{crumbs.join(' › ')}</p>
      )}
      <blockquote className={styles.quote}>{citation.quote.trim()}</blockquote>
      {isSafeHttpUrl(citation.sourceUrl) && (
        <a
          className={styles.link}
          href={citation.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('chat.sources.openSource')}
          <ExternalLinkIcon />
        </a>
      )}
    </article>
  )
}
