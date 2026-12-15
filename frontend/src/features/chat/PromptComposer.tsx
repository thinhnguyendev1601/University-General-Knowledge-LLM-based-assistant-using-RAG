import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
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
  /** Optional controlled value + ref when external starter cards fill the input. */
  value?: string
  onValueChange?: (next: string) => void
  inputRef?: RefObject<HTMLTextAreaElement | null>
  /** Toolbar content on the left; receives a function that fills the textbox. */
  renderStart?: (insertText: (text: string) => void) => ReactNode
  autoFocus?: boolean
}

export function PromptComposer({
  variant,
  onSend,
  disabled,
  institutionId,
  value: controlledValue,
  onValueChange,
  inputRef,
  renderStart,
  autoFocus = false,
}: PromptComposerProps) {
  const { t } = useTranslation()
  const [internalValue, setInternalValue] = useState('')
  const localRef = useRef<HTMLTextAreaElement>(null)
  const textarea = inputRef ?? localRef
  const value = controlledValue !== undefined ? controlledValue : internalValue

  const setDraft = (next: string | ((current: string) => string)) => {
    if (onValueChange) {
      const resolved = typeof next === 'function' ? next(value) : next
      onValueChange(resolved)
    } else {
      setInternalValue(next)
    }
  }

  useLayoutEffect(() => {
    const element = textarea.current
    if (!element) return
    element.style.height = 'auto'
    element.style.height = `${Math.min(element.scrollHeight, MAX_HEIGHT[variant])}px`
  }, [value, variant, textarea])

  const [focusRequests, setFocusRequests] = useState(0)
  useEffect(() => {
    if (focusRequests > 0) textarea.current?.focus()
  }, [focusRequests, textarea])

  const insertText = (text: string) => {
    setDraft(text)
    setFocusRequests((count) => count + 1)
  }

  const handleSend = () => {
    if (!value.trim() || disabled) return
    const submitted = value
    setDraft('')
    void onSend(submitted, institutionId || undefined).then((accepted) => {
      if (!accepted) setDraft((current) => current || submitted)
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
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={variant === 'card' ? 2 : 1}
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