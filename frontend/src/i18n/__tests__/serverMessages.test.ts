import { describe, expect, it } from 'vitest'
import {
  localizeConversationTitle,
  localizeServerMessage,
} from '../serverMessages'

describe('localizeServerMessage', () => {
  it('translates known backend and client messages', () => {
    expect(
      localizeServerMessage('en', 'Hệ thống đang bận. Vui lòng thử lại sau.')
    ).toBe('The system is busy. Please try again shortly.')
    expect(
      localizeServerMessage(
        'en',
        'Không thể kết nối đến server. Vui lòng thử lại.'
      )
    ).toBe('Could not reach the server. Please try again.')
  })

  it('translates the generic HTTP error with its status', () => {
    expect(localizeServerMessage('en', 'Lỗi HTTP 502')).toBe('HTTP error 502')
  })

  it('leaves Vietnamese as it is and unknown messages untouched', () => {
    expect(
      localizeServerMessage('vi', 'Hệ thống đang bận. Vui lòng thử lại sau.')
    ).toBe('Hệ thống đang bận. Vui lòng thử lại sau.')
    expect(localizeServerMessage('en', 'Something custom')).toBe(
      'Something custom'
    )
  })
})

describe('localizeConversationTitle', () => {
  it('translates only the server default title', () => {
    expect(localizeConversationTitle('en', 'Hội thoại mới')).toBe(
      'New conversation'
    )
    expect(localizeConversationTitle('en', 'Học bổng')).toBe('Học bổng')
    expect(localizeConversationTitle('vi', 'Hội thoại mới')).toBe(
      'Hội thoại mới'
    )
  })
})
