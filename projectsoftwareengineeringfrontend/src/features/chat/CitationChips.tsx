import { useTranslation } from '@/hooks/useTranslation'
import type { ChatCitation } from '@/types'
import styles from './MessageList.module.css'

interface CitationChipsProps {
  citations: ChatCitation[]
  /** 1-based number of the highlighted source, if any. */
  activeIndex: number | null
  onOpen: (index: number) => void
}

export function CitationChips({
  citations,
  activeIndex,
  onOpen,
}: CitationChipsProps) {
  const { t } = useTranslation()
  return (
    <div className={styles.chips}>
      {citations.map((citation, position) => {
        const index = position + 1
        const title =
          citation.title ?? citation.docId ?? t('chat.sources.untitled')
        return (
          <button
            key={`${citation.chunkId}-${index}`}
            type="button"
            className={styles.chip}
            data-active={activeIndex === index}
            aria-label={t('chat.sources.focus', { index, title })}
            onClick={(event) => {
              // The card itself also focuses the message; the chip must win.
              event.stopPropagation()
              onOpen(index)
            }}
          >
            <span>[{index}]</span>
            <span className={styles.chipTitle}>{title}</span>
          </button>
        )
      })}
    </div>
  )
}
