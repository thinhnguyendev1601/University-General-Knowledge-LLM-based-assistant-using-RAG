import { describe, expect, it } from 'vitest'
import type { ChatMessage } from '@/types'
import { getAnswerText, isSafeHttpUrl, stripSourcesFooter } from '../chatFormat'

const footer =
  '\n\nNguồn / Sources:\n[1] Quy chế — Điều 9 — tr. 7\n    “trích dẫn”'

function assistant(overrides: Partial<ChatMessage>): ChatMessage {
  return {
    id: 'a',
    conversationId: 'c',
    role: 'assistant',
    content: 'Câu trả lời',
    createdAt: '2026-11-07T00:00:00Z',
    ...overrides,
  }
}

describe('stripSourcesFooter', () => {
  it('removes the plain-text sources footer', () => {
    expect(stripSourcesFooter(`Câu trả lời${footer}`)).toBe('Câu trả lời')
  })

  it('keeps text that has no footer', () => {
    expect(stripSourcesFooter('Chỉ có câu trả lời')).toBe('Chỉ có câu trả lời')
  })

  it('removes only the last footer', () => {
    const text = `Trả lời${footer}\n\nNguồn / Sources:\n[2] khác`
    expect(stripSourcesFooter(text)).toBe(`Trả lời${footer}`)
  })
})

describe('isSafeHttpUrl', () => {
  it.each([
    ['https://iu.edu.vn/quy-che.pdf', true],
    ['http://example.com/a?b=1', true],
    ['javascript:alert(1)', false],
    ['data:text/html,<b>x</b>', false],
    ['ftp://example.com/file', false],
    ['https://user:secret@example.com/', false],
    ['not a url', false],
    ['', false],
    [null, false],
    [undefined, false],
  ])('%s -> %s', (value, expected) => {
    expect(isSafeHttpUrl(value)).toBe(expected)
  })
})

describe('getAnswerText', () => {
  const citations = [
    {
      chunkId: 'c1',
      docId: 'iu-1',
      title: 'Quy chế',
      sourceUrl: null,
      section: '',
      page: null,
      quote: 'q',
    },
  ]

  it('prefers the clean answer when citations exist', () => {
    const message = assistant({
      content: `Sạch${footer}`,
      answer: 'Sạch',
      citations,
    })
    expect(getAnswerText(message)).toBe('Sạch')
  })

  it('falls back to stripping the footer when answer is missing', () => {
    const message = assistant({ content: `Sạch${footer}`, citations })
    expect(getAnswerText(message)).toBe('Sạch')
  })

  it('keeps the full content when there are no citations', () => {
    const message = assistant({ content: 'Từ chối.', citations: [] })
    expect(getAnswerText(message)).toBe('Từ chối.')
  })

  it('never rewrites user messages', () => {
    const message = assistant({
      role: 'user',
      content: `Hỏi${footer}`,
      citations,
    })
    expect(getAnswerText(message)).toBe(`Hỏi${footer}`)
  })
})
