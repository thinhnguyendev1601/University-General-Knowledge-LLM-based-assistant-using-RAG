import { useTranslation } from '@/hooks/useTranslation'
import styles from './WorkspaceTabs.module.css'

export type WorkspaceTab = 'documents' | 'chat'

interface WorkspaceTabsProps {
  tab: WorkspaceTab
  onChange: (tab: WorkspaceTab) => void
  documentCount: number
}

/** Documents | AI Chat switch, shown only below 960px where the panes stack. */
export function WorkspaceTabs({
  tab,
  onChange,
  documentCount,
}: WorkspaceTabsProps) {
  const { t } = useTranslation()
  return (
    <div className={styles.tabs} role="group" aria-label={t('chat.tabs.label')}>
      <button
        type="button"
        className={styles.tab}
        aria-pressed={tab === 'documents'}
        onClick={() => onChange('documents')}
      >
        {t('chat.tabs.documents', { count: documentCount })}
      </button>
      <button
        type="button"
        className={styles.tab}
        aria-pressed={tab === 'chat'}
        onClick={() => onChange('chat')}
      >
        {t('chat.tabs.chat')}
      </button>
    </div>
  )
}
