/**
 * ChatWorkspace — the dashboard: history rail, the centered prompt card for a
 * fresh chat, and the two-sided view (documents left, chat right) once a
 * conversation has messages. All data comes from chatStore/chatHistory/useChat.
 */
import { useState } from 'react'
import { useInstitutions } from '@/hooks/useInstitutions'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useTranslation } from '@/hooks/useTranslation'
import { useUIStore } from '@/hooks/useUIStore'
import {
  deleteServerConversation,
  deleteServerConversations,
  loadHistory,
  renameServerConversation,
} from './chatHistory'
import { ChatPane } from './ChatPane'
import { ChatSidebar } from './ChatSidebar'
import { useChatStore } from './chatStore'
import { DockedComposer } from './DockedComposer'
import { EmptyPromptCard } from './EmptyPromptCard'
import { HistoryRail } from './HistoryRail'
import { SourcesPanel } from './SourcesPanel'
import { useChat } from './useChat'
import { useSourceFocus } from './useSourceFocus'
import { WorkspaceTabs, type WorkspaceTab } from './WorkspaceTabs'
import styles from './ChatWorkspace.module.css'

export function ChatWorkspace() {
  const { t } = useTranslation()
  const isNarrow = useMediaQuery('(max-width: 767px)')
  const sidebarOpen = useUIStore((state) => state.sidebarOpen)
  const setSidebarOpen = useUIStore((state) => state.setSidebarOpen)

  const conversations = useChatStore((state) => state.conversations)
  const allMessages = useChatStore((state) => state.messages)
  const activeId = useChatStore((state) => state.activeConversationId)
  const historyLoading = useChatStore((state) => state.historyLoading)
  const messagesLoadingId = useChatStore((state) => state.messagesLoadingId)
  const pendingId = useChatStore((state) => state.pendingConversationId)
  const error = useChatStore((state) => state.error)
  const retryAt = useChatStore((state) => state.retryAt)
  const setActiveConversation = useChatStore(
    (state) => state.setActiveConversation
  )

  const { send, retry, isLoading } = useChat()
  const { institutions, isError: institutionsFailed } = useInstitutions()
  const [institutionId, setInstitutionId] = useState('') // '' = auto-detect
  const [tab, setTab] = useState<WorkspaceTab>('chat')

  const messages = activeId ? (allMessages[activeId] ?? []) : []
  const focus = useSourceFocus(activeId, messages)
  const waiting = isLoading && activeId !== null && pendingId === activeId
  const loadingMessages = activeId !== null && messagesLoadingId === activeId
  const composerDisabled = isLoading || historyLoading || loadingMessages
  const showSplit = messages.length > 0
  const showLoading =
    !showSplit &&
    (loadingMessages ||
      (historyLoading && conversations.length === 0 && activeId === null))

  const closeDrawer = () => {
    if (isNarrow) setSidebarOpen(false)
  }
  const handleSend = (content: string, id?: string) => {
    setTab('chat')
    return send(content, id)
  }
  const handleCreate = () => {
    // Nothing is created yet: send() makes the conversation with the first question.
    setActiveConversation(null)
    setTab('chat')
    closeDrawer()
  }
  const handleSelect = (id: string) => {
    setActiveConversation(id)
    setTab('chat')
    closeDrawer()
  }
  const openSource = (messageId: string, index: number) => {
    focus.select(messageId, index)
    setTab('documents')
  }

  const composerProps = {
    onSend: handleSend,
    disabled: composerDisabled,
    institutions,
    institutionsFailed,
    institutionId,
    onInstitutionChange: setInstitutionId,
  }

  return (
    <div className={styles.shell}>
      <HistoryRail
        open={sidebarOpen}
        narrow={isNarrow}
        onClose={() => setSidebarOpen(false)}
      >
        <ChatSidebar
          conversations={conversations}
          activeConversationId={activeId}
          isLoading={historyLoading}
          newChatDisabled={isLoading || historyLoading}
          onSelect={handleSelect}
          onDelete={(id) => void deleteServerConversation(id)}
          onCreate={handleCreate}
          onDeleteAll={() => void deleteServerConversations()}
          onRename={renameServerConversation}
          onRefresh={() => void loadHistory()}
        />
      </HistoryRail>

      <main className={styles.main}>
        {showSplit ? (
          <>
            <WorkspaceTabs
              tab={tab}
              onChange={setTab}
              documentCount={focus.message?.citations?.length ?? 0}
            />
            <div className={styles.split}>
              <div
                className={`${styles.pane} ${styles.sourcesPane}`}
                data-active={tab === 'documents'}
              >
                <SourcesPanel
                  message={focus.message}
                  waiting={waiting}
                  focusedIndex={focus.index}
                  focusToken={focus.token}
                />
              </div>
              <div
                className={`${styles.pane} ${styles.chatPane}`}
                data-active={tab === 'chat'}
              >
                <ChatPane
                  messages={messages}
                  waiting={waiting}
                  loadingMessages={loadingMessages}
                  focusedId={focus.message?.id}
                  focusedIndex={focus.index}
                  error={error}
                  retryAt={retryAt}
                  onRetry={() => void retry()}
                  onFocusMessage={(id) => focus.select(id, null)}
                  onOpenSource={openSource}
                >
                  <DockedComposer {...composerProps} />
                </ChatPane>
              </div>
            </div>
          </>
        ) : showLoading ? (
          <p className={styles.loading} role="status">
            {t('chat.messages.loading')}
          </p>
        ) : (
          <div className={styles.stage}>
            <EmptyPromptCard {...composerProps} />
          </div>
        )}
      </main>
    </div>
  )
}
