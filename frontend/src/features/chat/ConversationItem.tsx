import { PencilIcon, TrashIcon } from '@/components/icons'
import { useTranslation } from '@/hooks/useTranslation'
import { localizeConversationTitle } from '@/i18n/serverMessages'
import type { ChatConversation } from '@/types'
import { formatDate } from '@/utils'
import styles from './ChatSidebar.module.css'

interface ConversationItemProps {
  conversation: ChatConversation
  active: boolean
  onSelect: () => void
  onStartRename: () => void
  onDelete: () => void
}

/** One history row. The title button and the actions are siblings, never nested. */
export function ConversationItem({
  conversation,
  active,
  onSelect,
  onStartRename,
  onDelete,
}: ConversationItemProps) {
  const { t, language } = useTranslation()
  const title = localizeConversationTitle(language, conversation.title)
  return (
    <li className={styles.item} data-active={active}>
      <button
        type="button"
        className={styles.itemMain}
        onClick={onSelect}
        aria-current={active ? 'true' : undefined}
      >
        <span className={styles.itemTitle} title={title}>{title}</span>
        <span className={styles.itemDate}>
          {formatDate(conversation.updatedAt, language)}
        </span>
      </button>
      <div className={styles.itemActions}>
        <button
          type="button"
          className={styles.action}
          onClick={onStartRename}
          aria-label={t('chat.sidebar.rename', { title })}
        >
          <PencilIcon />
        </button>
        <button
          type="button"
          className={`${styles.action} ${styles.actionDanger}`}
          onClick={onDelete}
          aria-label={t('chat.sidebar.delete', { title })}
        >
          <TrashIcon />
        </button>
      </div>
    </li>
  )
}
