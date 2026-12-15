import { useRef, useState } from 'react'
import { Badge } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import type { Institution } from '@/types'
import { InstitutionPicker } from './InstitutionPicker'
import { PromptComposer } from './PromptComposer'
import { TopicPills } from './TopicPills'
import styles from './EmptyPromptCard.module.css'

interface EmptyPromptCardProps {
  onSend: (content: string, institutionId?: string) => Promise<boolean>
  disabled: boolean
  institutions: Institution[] | undefined
  institutionsFailed: boolean
  institutionId: string
  onInstitutionChange: (institutionId: string) => void
}

/** Centered IU hero, unified scope + prompt card, and starter topic grid below. */
export function EmptyPromptCard({
  onSend,
  disabled,
  institutions,
  institutionsFailed,
  institutionId,
  onInstitutionChange,
}: EmptyPromptCardProps) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const handlePickTopic = (question: string) => {
    setDraft(question)
    inputRef.current?.focus()
  }

  return (
    <section
      className={styles.container}
      aria-labelledby="prompt-card-title"
    >
      <header className={styles.hero}>
        <Badge tone="brand">{t('chat.empty.badge')}</Badge>
        <h1 id="prompt-card-title" className={styles.headline}>
          {t('chat.empty.headline')}
        </h1>
        <p className={styles.hint}>{t('chat.empty.hint')}</p>
      </header>

      <div className={styles.card}>
        <InstitutionPicker
          institutions={institutions}
          failed={institutionsFailed}
          value={institutionId}
          onChange={onInstitutionChange}
        />
        <hr className={styles.divider} />
        <PromptComposer
          variant="card"
          onSend={onSend}
          disabled={disabled}
          institutionId={institutionId}
          value={draft}
          onValueChange={setDraft}
          inputRef={inputRef}
          autoFocus
        />
      </div>

      <TopicPills onPick={handlePickTopic} />
    </section>
  )
}