/**
 * Display-layer translation for text that is Vietnamese at the source: backend
 * errors (api/chat.py), the client store's connection error and the default
 * conversation title. Matching is by exact text; anything unknown passes through.
 */
import { translate, type Language, type TranslationKey } from './index'
import { vi } from './vi'

const KNOWN_MESSAGES = new Map<string, TranslationKey>([
  [vi.errors.connection, 'errors.connection'],
  [vi.errors.busy, 'errors.busy'],
  [vi.errors.timeout, 'errors.timeout'],
  [vi.errors.llmUnavailable, 'errors.llmUnavailable'],
  [vi.errors.generationFailed, 'errors.generationFailed'],
  [vi.errors.invalidInput, 'errors.invalidInput'],
])

const HTTP_STATUS = /^Lỗi HTTP (\d+)$/

export function localizeServerMessage(
  language: Language,
  message: string
): string {
  const key = KNOWN_MESSAGES.get(message)
  if (key) return translate(language, key)
  const status = HTTP_STATUS.exec(message)
  if (status) {
    return translate(language, 'errors.httpStatus', { status: status[1] })
  }
  return message
}

/** The server creates conversations titled "Hội thoại mới"; user titles stay as typed. */
export function localizeConversationTitle(
  language: Language,
  title: string
): string {
  return title === vi.chat.sidebar.untitled
    ? translate(language, 'chat.sidebar.untitled')
    : title
}
