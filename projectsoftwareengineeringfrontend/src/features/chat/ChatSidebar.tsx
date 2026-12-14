/**
 * ChatSidebar — server-backed conversation history: select, rename, delete,
 * start a new question, refresh, delete all.
 */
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

      <div className={styles.footer}>
        <Button
          size="sm"
          variant="secondary"
          onClick={onRefresh}
          disabled={isLoading}
        >
          <RefreshIcon />
          {t('chat.sidebar.refresh')}
        </Button>
        {conversations.length > 0 && (
          <Button
            size="sm"
            variant="ghost"
            className={styles.deleteAll}
            onClick={onDeleteAll}
            id="delete-all-conversations-btn"
          >
            {t('chat.sidebar.deleteAll')}
          </Button>
        )}
      </div>
    </aside>
  )
}
