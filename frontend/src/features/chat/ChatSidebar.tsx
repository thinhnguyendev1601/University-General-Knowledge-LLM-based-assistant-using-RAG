import { useState } from 'react'
import { PlusIcon, RefreshIcon } from '@/components/icons'
import { Button } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import type { ChatConversation } from '@/types'
import { ConversationItem } from './ConversationItem'
import { ConversationRename } from './ConversationRename'
import styles from './ChatSidebar.module.css'

interface ChatSidebarProps {
  conversations: ChatConversation[]
  activeConversationId: string | null
  isLoading: boolean
  newChatDisabled: boolean
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onCreate: () => void
  onDeleteAll: () => void
  onRename: (id: string, title: string) => Promise<boolean>
  onRefresh: () => void
}

export function ChatSidebar({
  conversations,
  activeConversationId,
  isLoading,
  newChatDisabled,
  onSelect,
  onDelete,
  onCreate,
  onDeleteAll,
  onRename,
  onRefresh,
}: ChatSidebarProps) {
  const { t } = useTranslation()
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [confirmingDeleteAll, setConfirmingDeleteAll] = useState(false)

  return (
    <aside
      className={styles.sidebar}
      id="conversation-sidebar"
      aria-label={t('chat.sidebar.label')}
    >
      <div className={styles.top}>
        <Button
          fullWidth
          onClick={onCreate}
          disabled={newChatDisabled}
          id="new-conversation-btn"
        >
          <PlusIcon />
          {t('chat.sidebar.newChat')}
        </Button>
      </div>

      <div className={styles.listHeader}>
        <span>{t('chat.sidebar.recent')}</span>
        <button
          type="button"
          className={styles.refreshIconBtn}
          onClick={onRefresh}
          disabled={isLoading}
          aria-label={t('chat.sidebar.refresh')}
          title={t('chat.sidebar.refresh')}
        >
          <RefreshIcon />
        </button>
      </div>

      {isLoading && (
        <p className={styles.status} role="status">
          {t('chat.sidebar.loading')}
        </p>
      )}
      {conversations.length === 0 && !isLoading ? (
        <p className={styles.empty}>{t('chat.sidebar.empty')}</p>
      ) : (
        <ul className={styles.list}>
          {conversations.map((conversation) =>
            renamingId === conversation.id ? (
              <li key={conversation.id}>
                <ConversationRename
                  title={conversation.title}
                  onSave={(next) => onRename(conversation.id, next)}
                  onCancel={() => setRenamingId(null)}
                />
              </li>
            ) : (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                active={conversation.id === activeConversationId}
                onSelect={() => onSelect(conversation.id)}
                onStartRename={() => setRenamingId(conversation.id)}
                onDelete={() => onDelete(conversation.id)}
              />
            )
          )}
        </ul>
      )}

      {conversations.length > 0 && (
        <div className={styles.footer}>
          {confirmingDeleteAll ? (
            <div className={styles.confirmBox}>
              <p className={styles.confirmText}>
                {t('chat.sidebar.deleteAllConfirm')}
              </p>
              <div className={styles.confirmActions}>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    setConfirmingDeleteAll(false)
                    onDeleteAll()
                  }}
                  id="confirm-delete-all-btn"
                >
                  {t('chat.sidebar.deleteAllYes')}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setConfirmingDeleteAll(false)}
                >
                  {t('common.cancel')}
                </Button>
              </div>
            </div>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              fullWidth
              className={styles.deleteAll}
              onClick={() => setConfirmingDeleteAll(true)}
              id="delete-all-conversations-btn"
            >
              {t('chat.sidebar.deleteAll')}
            </Button>
          )}
        </div>
      )}
    </aside>
  )
}