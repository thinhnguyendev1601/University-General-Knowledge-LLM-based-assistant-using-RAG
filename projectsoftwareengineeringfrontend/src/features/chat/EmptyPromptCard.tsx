import type { Institution } from '@/types'
import { useTranslation } from '@/hooks/useTranslation'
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

/** Centered two-zone card: scope on top, a dashed divider, then the prompt. */
export function EmptyPromptCard({
  onSend,
  disabled,
  institutions,
  institutionsFailed,
  institutionId,
  onInstitutionChange,
}: EmptyPromptCardProps) {
  const { t } = useTranslation()
  return (
    <section className={styles.card} aria-labelledby="prompt-card-title">
      <div className={styles.scopeZone}>
        <h1 id="prompt-card-title" className={styles.headline}>
          {t('chat.empty.headline')}
        </h1>
        <p className={styles.hint}>{t('chat.empty.hint')}</p>
        <InstitutionPicker
          institutions={institutions}
          failed={institutionsFailed}
          value={institutionId}
          onChange={onInstitutionChange}
        />
      </div>
      <hr className={styles.divider} />
      <PromptComposer
        variant="card"
        onSend={onSend}
        disabled={disabled}
        institutionId={institutionId}
        renderStart={(insertText) => <TopicPills onPick={insertText} />}
        autoFocus
      />
    </section>
  )
}
