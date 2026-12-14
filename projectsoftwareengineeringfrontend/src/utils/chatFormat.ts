import type { ChatMessage } from '@/types'

/** api/chat_format.py appends this plain-text footer to answers with citations. */
const FOOTER_MARKER = '\n\nNguồn / Sources:\n'

export function stripSourcesFooter(content: string): string {
  const index = content.lastIndexOf(FOOTER_MARKER)
  return index === -1 ? content : content.slice(0, index).trimEnd()
}

/** Only plain http(s) links without embedded credentials may be opened. */
export function isSafeHttpUrl(
  value: string | null | undefined
): value is string {
  if (!value) return false
  try {
    const url = new URL(value)
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      !url.username &&
      !url.password
    )
  } catch {
    return false
  }
}

/**
 * The text to show in a chat bubble. With citations the sources live in the
 * documents panel, so the duplicated plain-text footer is dropped.
 */
export function getAnswerText(message: ChatMessage): string {
  if (message.role !== 'assistant' || !message.citations?.length) {
    return message.content
  }
  return message.answer?.trim()
    ? message.answer
    : stripSourcesFooter(message.content)
}
