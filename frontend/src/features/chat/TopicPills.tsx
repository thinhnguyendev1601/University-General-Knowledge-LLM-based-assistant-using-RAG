import { useTranslation } from '@/hooks/useTranslation'
import type { TranslationKey } from '@/i18n'
import styles from './PromptComposer.module.css'

const TOPICS = [
  {
    id: 'academicWarning',
    label: 'chat.topics.academicWarning.label',
    question: 'chat.topics.academicWarning.question',
  },
  {
    id: 'creditLimits',
    label: 'chat.topics.creditLimits.label',
    question: 'chat.topics.creditLimits.question',
  },
  {
    id: 'scholarships',
    label: 'chat.topics.scholarships.label',
    question: 'chat.topics.scholarships.question',
  },
  {
    id: 'retakeGraduation',
    label: 'chat.topics.retakeGraduation.label',
    question: 'chat.topics.retakeGraduation.question',
  },
] as const satisfies readonly {
  id: string
  label: TranslationKey
  question: TranslationKey
}[]

interface TopicPillsProps {
  /** Receives the starter question in the active UI language. */
  onPick: (question: string) => void
}

/** Starter question cards placed below the empty prompt box. */
export function TopicPills({ onPick }: TopicPillsProps) {
  const { t } = useTranslation()
  return (
    <div
      className={styles.topicGrid}
      role="group"
      aria-label={t('chat.composer.topics')}
    >
      {TOPICS.map((topic) => (
        <button
          key={topic.id}
          type="button"
          className={styles.topicCard}
          aria-label={t(topic.label)}
          onClick={() => onPick(t(topic.question))}
        >
          <span className={styles.topicTitle}>{t(topic.label)}</span>
          <span className={styles.topicPreview}>{t(topic.question)}</span>
        </button>
      ))}
    </div>
  )
}