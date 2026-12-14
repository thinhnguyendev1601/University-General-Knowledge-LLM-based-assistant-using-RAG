import { useCallback, useState } from 'react'
import type { ChatMessage } from '@/types'

interface Selection {
  scope: string
  messageId: string
  index: number | null
  token: number
}

/**
 * Which assistant message the documents panel shows.
 * By default the latest one; a click on an older message or a citation chip
 * overrides it until the conversation or its latest answer changes. The scope
 * key makes that reset happen without an effect.
 */
export function useSourceFocus(
  conversationId: string | null,
  messages: ChatMessage[]
) {
  const [selection, setSelection] = useState<Selection | null>(null)
  const assistants = messages.filter((item) => item.role === 'assistant')
  const latest = assistants.at(-1)
  const scope = `${conversationId ?? ''}:${latest?.id ?? ''}`
  const active = selection?.scope === scope ? selection : null
  const message =
    assistants.find((item) => item.id === active?.messageId) ?? latest

  const select = useCallback(
    (messageId: string, index: number | null) =>
      setSelection((previous) => ({
        scope,
        messageId,
        index,
        token: (previous?.token ?? 0) + 1,
      })),
    [scope]
  )

  return {
    message,
    /** 1-based citation number to highlight, or null for the whole message. */
    index: active && active.messageId === message?.id ? active.index : null,
    /** Changes on every selection so a repeated click scrolls again. */
    token: active?.token ?? 0,
    select,
  }
}
