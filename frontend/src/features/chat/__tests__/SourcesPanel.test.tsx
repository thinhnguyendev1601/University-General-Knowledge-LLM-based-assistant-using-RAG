import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SourcesPanel } from '../SourcesPanel'
import type { ChatCitation, ChatMessage } from '@/types'

function citation(overrides: Partial<ChatCitation> = {}): ChatCitation {
  return {
    chunkId: 'chunk-1',
    docId: 'iu-regulation',
    title: 'Quy chế đào tạo',
    sourceUrl: 'https://iu.edu.vn/quy-che.pdf',
    section: 'Chương 3 > Điều 9',
    page: 7,
    quote: 'Sinh viên bị cảnh báo học vụ khi điểm trung bình dưới 1,2.',
    ...overrides,
  }
}

function answer(overrides: Partial<ChatMessage> = {}): ChatMessage {
  return {
    id: 'a1',
    conversationId: 'c1',
    role: 'assistant',
    content: 'Trả lời',
    createdAt: '2026-11-07T00:00:00Z',
    status: 'answered',
    citations: [citation()],
    institution: { ids: ['iu'], source: 'detected' },
    ...overrides,
  }
}

function renderPanel(
  props: Partial<React.ComponentProps<typeof SourcesPanel>> = {}
) {
  return render(
    <SourcesPanel
      message={answer()}
      waiting={false}
      focusedIndex={null}
      focusToken={0}
      {...props}
    />
  )
}

describe('SourcesPanel', () => {
  it('hiện thẻ nguồn đánh số với tiêu đề, mã, mục, trang và trích dẫn', () => {
    renderPanel()

    expect(
      screen.getByRole('heading', { name: 'Nguồn đã dùng (1)' })
    ).toBeInTheDocument()
    const card = screen.getByRole('article', { name: 'Quy chế đào tạo' })
    expect(card).toHaveTextContent('[1]')
    expect(card).toHaveTextContent('iu-regulation')
    expect(card).toHaveTextContent('Chương 3 › Điều 9')
    expect(card).toHaveTextContent('Trang 7')
    expect(card).toHaveTextContent('Sinh viên bị cảnh báo học vụ')
  })

  it('mở tài liệu gốc ở tab mới với liên kết an toàn', () => {
    renderPanel()
    const link = screen.getByRole('link', { name: /Mở tài liệu gốc/ })
    expect(link).toHaveAttribute('href', 'https://iu.edu.vn/quy-che.pdf')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('không tạo liên kết khi thiếu hoặc không an toàn, vẫn hiện trích dẫn', () => {
    renderPanel({
      message: answer({
        citations: [
          citation({ sourceUrl: null }),
          citation({
            chunkId: 'chunk-2',
            title: 'Tài liệu B',
            sourceUrl: 'javascript:alert(1)',
            quote: 'Trích dẫn B',
          }),
        ],
      }),
    })

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByText('Trích dẫn B')).toBeInTheDocument()
  })

  it('dùng mã tài liệu làm tiêu đề khi thiếu tiêu đề, ẩn nhãn trang khi page là null', () => {
    renderPanel({
      message: answer({
        citations: [
          citation({ title: null, page: null, section: '', sourceUrl: null }),
        ],
      }),
    })

    const card = screen.getByRole('article', { name: 'iu-regulation' })
    expect(card).not.toHaveTextContent('Trang')
    expect(card.querySelectorAll('span')).toHaveLength(1) // only the [1] marker
  })

  it('đánh dấu thẻ nguồn đang được chọn', () => {
    renderPanel({
      message: answer({
        citations: [
          citation(),
          citation({ chunkId: 'chunk-2', title: 'Tài liệu B' }),
        ],
      }),
      focusedIndex: 2,
    })

    expect(screen.getByRole('article', { name: 'Tài liệu B' })).toHaveAttribute(
      'aria-current',
      'true'
    )
    expect(
      screen.getByRole('article', { name: 'Quy chế đào tạo' })
    ).not.toHaveAttribute('aria-current')
  })

  it('giải thích lý do từ chối bằng ngôn ngữ dễ hiểu', () => {
    renderPanel({
      message: answer({
        status: 'refused',
        citations: [],
        refusalReason: 'low_retrieval_score',
      }),
    })

    expect(
      screen.getByText(/Không có tài liệu đã lập chỉ mục nào/)
    ).toBeInTheDocument()
    expect(
      screen.getByText('Không tìm thấy đoạn tài liệu nào đủ sát với câu hỏi.')
    ).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it('dùng lời giải thích trung tính khi lý do từ chối không rõ', () => {
    renderPanel({
      message: answer({
        status: 'refused',
        citations: [],
        refusalReason: 'something_new',
      }),
    })
    expect(
      screen.getByText(
        'Không có tài liệu đã lập chỉ mục nào hỗ trợ một câu trả lời an toàn.'
      )
    ).toBeInTheDocument()
  })

  it('hiện khung chờ thay vì thẻ nguồn khi đang tìm', () => {
    renderPanel({ waiting: true })

    expect(screen.getByRole('status')).toHaveTextContent(
      'Đang tìm trong tài liệu của IU'
    )
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it('nhắc đặt câu hỏi khi chưa có câu trả lời nào', () => {
    renderPanel({ message: undefined })
    expect(
      screen.getByText('Đặt câu hỏi để xem tài liệu mà trợ lý dựa vào.')
    ).toBeInTheDocument()
  })

  it('hiện phạm vi trường và nguồn xác định', () => {
    const { unmount } = renderPanel({
      message: answer({
        institution: { ids: ['iu', 'vnu-hcm'], source: 'user' },
      }),
    })
    expect(screen.getByText('IU')).toBeInTheDocument()
    expect(screen.getByText('VNU-HCM')).toBeInTheDocument()
    expect(screen.getByText('bạn đã chọn')).toBeInTheDocument()
    unmount()

    renderPanel()
    expect(screen.getByText('tự nhận diện')).toBeInTheDocument()
  })

  it('chịu được institution null từ API', () => {
    renderPanel({ message: answer({ institution: null }) })
    expect(
      screen.getByRole('article', { name: 'Quy chế đào tạo' })
    ).toBeInTheDocument()
  })
})
