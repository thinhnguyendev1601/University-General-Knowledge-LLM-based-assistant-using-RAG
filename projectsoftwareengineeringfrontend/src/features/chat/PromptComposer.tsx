/**
 * PromptComposer — the textarea, topic/scope toolbar and orange send button.
 * Shared by the centered prompt card and the docked composer of the chat pane.
 * Enter sends, Shift+Enter inserts a newline, and IME composition never sends.
 */
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { ArrowRightIcon } from '@/components/icons'
import { useTranslation } from '@/hooks/useTranslation'
import styles from './PromptComposer.module.css'

const MAX_LENGTH = 2000
const MAX_HEIGHT = { card: 200, docked: 140 } as const

interface PromptComposerProps {
  variant: 'card' | 'docked'
  /** Resolves false when the question was not accepted, so the draft is kept. */
  onSend: (content: string, institutionId?: string) => Promise<boolean>
  disabled: boolean
  /** '' means auto-detect and is sent as undefined. */
  institutionId: string
  /** Toolbar content on the left; receives a function that fills the textbox. */
  renderStart?: (insertText: (text: string) => void) => ReactNode
  autoFocus?: boolean
}

export function PromptComposer({
  variant,
  onSend,
  disabled,
  institutionId,
  renderStart,
  autoFocus = false,
}: PromptComposerProps) {
  const { t } = useTranslation()
  const [value, setValue] = useState('')
  const textarea = useRef<HTMLTextAreaElement>(null)

  // Grow with the content up to a cap, so long pasted text never breaks the layout.
  useLayoutEffect(() => {
    const element = textarea.current
    if (!element) return
    element.style.height = 'auto'
    element.style.height = `${Math.min(element.scrollHeight, MAX_HEIGHT[variant])}px`
  }, [value, variant])

  // insertText is handed to renderStart during render, so it must not touch the
  // ref itself: it only asks for a focus, and the effect below performs it.
  const [focusRequests, setFocusRequests] = useState(0)
  useEffect(() => {
    if (focusRequests > 0) textarea.current?.focus()
  }, [focusRequests])

  const insertText = (text: string) => {
    setValue(text)
    setFocusRequests((count) => count + 1)
  }

  const handleSend = () => {
    if (!value.trim() || disabled) return
    const submitted = value
    setValue('')
    void onSend(submitted, institutionId || undefined).then((accepted) => {
      if (!accepted) setValue((current) => current || submitted)
    })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) return
    if (event.nativeEvent.isComposing) return
    event.preventDefault()
    handleSend()
  }

  return (
    <div className={styles.composer} data-variant={variant}>
      <textarea
        ref={textarea}
        className={styles.textarea}
        placeholder={t('chat.composer.placeholder')}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={1}
        maxLength={MAX_LENGTH}
        autoFocus={autoFocus}
        id="chat-input"
        aria-label={t('chat.composer.label')}
      />
      <div className={styles.toolbar}>
        <div className={styles.toolbarStart}>{renderStart?.(insertText)}</div>
        <button
          type="button"
          className={styles.send}
          onClick={handleSend}
          disabled={!value.trim() || disabled}
          aria-label={t('chat.composer.send')}
          id="send-message-btn"
        >
          <ArrowRightIcon />
        </button>
      </div>
      {variant === 'card' && (
        <p className={styles.hint}>{t('chat.composer.hint')}</p>
      )}
    </div>
  )
}
