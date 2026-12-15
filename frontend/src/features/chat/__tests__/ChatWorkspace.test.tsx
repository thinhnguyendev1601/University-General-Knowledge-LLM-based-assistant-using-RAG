import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ChatWorkspace } from '../ChatWorkspace'
import { useChatStore } from '../chatStore'
import { useUIStore } from '@/hooks/useUIStore'
import * as services from '@/services'
import type { ChatCitation, ChatMessage, Institution } from '@/types'

vi.mock('@/services', async () => {
  const actual = await vi.importActual<typeof services>('@/services')
  return {
    ...actual,
    sendMessage: vi.fn(),
    getConversations: vi.fn(),
    getMessages: vi.fn(),
    getConversation: vi.fn(),
    createConversation: vi.fn(),
    deleteAllConversations: vi.fn(),
    getInstitutions: vi.fn(),
  }
})

const sendMessageMock = vi.mocked(services.sendMessage)
const FOOTER =
  '\n\nNguồn / Sources:\n[1] Quy chế 1 — tr. 1\n    “Trích dẫn số 1”'
const institutions: Institution[] = [
  {
    id: 'iu',
    name_en: 'International University - VNU-HCM',
    name_vi: 'Trường Đại học Quốc tế - ĐHQG-HCM',
    covered: true,
  },
  {
    id: 'hcmut',
    name_en: 'HCMC University of Technology - VNU-HCM',
    name_vi: 'Trường Đại học Bách khoa - ĐHQG-HCM',
    covered: false,
  },
]

function citation(n: number): ChatCitation {
  return {
    chunkId: `chunk-${n}`,
    docId: `iu-${n}`,
    title: `Quy chế ${n}`,
    sourceUrl: `https://iu.edu.vn/${n}.pdf`,
    section: 'Chương 1 > Điều 9',
    page: n,
    quote: `Trích dẫn số ${n}`,
  }
}

function reply(overrides: Partial<ChatMessage> = {}): ChatMessage {
  return {
    id: 'assistant-1',
    conversationId: 'conv-1',
    role: 'assistant',
    content: 'Lịch thi sẽ có vào tháng 5.',
    createdAt: new Date().toISOString(),
    status: 'answered',
    citations: [],
    institution: { ids: ['iu'], source: 'detected' },
    ...overrides,
  }
}

const conversation = {
  id: 'conv-1',
  title: 'Hội thoại mới',
  updatedAt: new Date().toISOString(),
}

function renderWorkspace() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <ChatWorkspace />
    </QueryClientProvider>
  )
}

async function ask(text: string) {
  await waitFor(() =>
    expect(useChatStore.getState().historyLoading).toBe(false)
  )
  await userEvent.type(screen.getByLabelText('Nhập tin nhắn'), text)
  await userEvent.keyboard('{Enter}')
}

/** Two saved question/answer pairs, as the server would return them. */
function savedHistory(): ChatMessage[] {
  const base = { conversationId: 'conv-1', createdAt: conversation.updatedAt }
  return [
    {
      ...base,
      id: 'q1',
      role: 'user',
      content: 'Câu hỏi một',
      sequence: 1,
      requestId: 'r1',
      deliveryStatus: 'completed',
    },
    {
      ...base,
      id: 'a1',
      role: 'assistant',
      content: 'Câu trả lời một',
      answer: 'Câu trả lời một',
      sequence: 2,
      requestId: 'r1',
      status: 'answered',
      citations: [citation(1)],
    },
    {
      ...base,
      id: 'q2',
      role: 'user',
      content: 'Câu hỏi hai',
      sequence: 3,
      requestId: 'r2',
      deliveryStatus: 'completed',
    },
    {
      ...base,
      id: 'a2',
      role: 'assistant',
      content: 'Câu trả lời hai',
      answer: 'Câu trả lời hai',
      sequence: 4,
      requestId: 'r2',
      status: 'answered',
      citations: [citation(2)],
    },
  ]
}

describe('ChatWorkspace', () => {
  beforeEach(() => {
    vi.mocked(services.getConversations).mockResolvedValue([])
    vi.mocked(services.getMessages).mockResolvedValue([])
    vi.mocked(services.getInstitutions).mockResolvedValue(institutions)
    vi.mocked(services.createConversation).mockResolvedValue(conversation)
    vi.mocked(services.getConversation).mockResolvedValue(conversation)
    vi.mocked(services.deleteAllConversations).mockResolvedValue(undefined)
    useChatStore.setState({
      ownerId: 'student',
      sessionVersion: useChatStore.getState().sessionVersion + 1,
      historyLoading: false,
      messagesLoadingId: null,
      pendingConversationId: null,
      errorRequestId: null,
      retryAt: 0,
      conversations: [],
      messages: {},
      activeConversationId: null,
      isLoading: false,
      error: null,
    })
    useUIStore.setState({ language: 'vi', sidebarOpen: true })
  })

  afterEach(() => {
    sendMessageMock.mockReset()
  })

  describe('prompt card', () => {
    it('hiện thẻ nhập ở giữa với huy hiệu IU và chế độ tự nhận diện', async () => {
      renderWorkspace()
      await waitFor(() =>
        expect(useChatStore.getState().historyLoading).toBe(false)
      )

      const scope = await screen.findByLabelText('Phạm vi tài liệu')
      expect(scope).toHaveValue('')
      expect(scope).toHaveDisplayValue('Tự động nhận diện (HCMIU & Quy chế)')
      expect(screen.getByText('IU')).toBeInTheDocument()
      expect(screen.getByLabelText('Gửi tin nhắn')).toBeDisabled()
      expect(
        screen.queryByRole('region', { name: 'Nguồn tham khảo' })
      ).not.toBeInTheDocument()
    })

    it('lấy danh sách trường từ API, khoá các trường chưa lập chỉ mục', async () => {
      renderWorkspace()
      expect(
        await screen.findByRole('option', {
          name: 'Trường Đại học Quốc tế - ĐHQG-HCM',
        })
      ).toBeEnabled()
      expect(
        screen.getByRole('option', {
          name: 'Trường Đại học Bách khoa - ĐHQG-HCM (chưa lập chỉ mục)',
        })
      ).toBeDisabled()
    })

    it('vẫn dùng được khi không tải được danh sách trường', async () => {
      vi.mocked(services.getInstitutions).mockRejectedValue(
        new Error('offline')
      )
      renderWorkspace()
      expect(
        await screen.findByText(/Không tải được danh sách trường/)
      ).toBeInTheDocument()
      expect(screen.getByLabelText('Phạm vi tài liệu')).toHaveValue('')
    })

    it('chủ đề gợi ý điền câu hỏi theo ngôn ngữ đang chọn và chưa gửi', async () => {
      renderWorkspace()
      await userEvent.click(
        await screen.findByRole('button', { name: 'Cảnh báo học vụ' })
      )
      expect(screen.getByLabelText('Nhập tin nhắn')).toHaveValue(
        'Ở IU, sinh viên bị cảnh báo học vụ khi nào và hậu quả là gì?'
      )
      expect(sendMessageMock).not.toHaveBeenCalled()
    })

    it('chủ đề gợi ý dùng tiếng Anh khi giao diện là EN', async () => {
      useUIStore.setState({ language: 'en' })
      renderWorkspace()
      await userEvent.click(
        await screen.findByRole('button', { name: 'Academic Warning' })
      )
      expect(screen.getByLabelText('Message')).toHaveValue(
        'At IU, when is a student placed on academic warning, and what are the consequences?'
      )
    })
  })

  describe('asking a question', () => {
    it('chuyển sang hai khung, hiện chờ rồi câu trả lời cùng nguồn', async () => {
      let resolveReply: (message: ChatMessage) => void = () => {}
      sendMessageMock.mockImplementation(
        () =>
          new Promise<ChatMessage>((resolve) => {
            resolveReply = resolve
          })
      )
      renderWorkspace()
      await ask('Lịch thi?')

      expect(await screen.findByText('Lịch thi?')).toBeInTheDocument()
      expect(
        await screen.findByText(/Đang tìm trong quy chế/)
      ).toBeInTheDocument()
      expect(
        screen.getByText(/Đang tìm trong tài liệu của IU/)
      ).toBeInTheDocument()

      resolveReply(
        reply({
          content: `Lịch thi sẽ có vào tháng 5.${FOOTER}`,
          answer: 'Lịch thi sẽ có vào tháng 5.',
          citations: [citation(1), citation(2)],
        })
      )

      expect(
        await screen.findByText('Lịch thi sẽ có vào tháng 5.')
      ).toBeInTheDocument()
      // The plain-text footer is replaced by the documents panel.
      expect(screen.queryByText(/Nguồn \/ Sources:/)).not.toBeInTheDocument()
      const panel = screen.getByRole('region', { name: 'Nguồn tham khảo' })
      expect(
        within(panel).getByRole('heading', { name: 'Nguồn đã dùng (2)' })
      ).toBeInTheDocument()
      expect(within(panel).getByText('Trích dẫn số 1')).toBeInTheDocument()
      expect(within(panel).getByText('Trích dẫn số 2')).toBeInTheDocument()
    })

    it('gửi institutionId là undefined khi tự nhận diện', async () => {
      sendMessageMock.mockResolvedValue(reply())
      renderWorkspace()
      await ask('Học bổng?')
      await screen.findByText('Lịch thi sẽ có vào tháng 5.')

      expect(sendMessageMock).toHaveBeenCalledWith(
        'conv-1',
        'Học bổng?',
        expect.any(String),
        undefined
      )
    })

    it('gửi kèm trường người dùng đã chọn', async () => {
      sendMessageMock.mockResolvedValue(reply())
      renderWorkspace()
      await screen.findByRole('option', {
        name: 'Trường Đại học Quốc tế - ĐHQG-HCM',
      })
      await userEvent.selectOptions(
        screen.getByLabelText('Phạm vi tài liệu'),
        'iu'
      )
      await ask('Học bổng?')
      await screen.findByText('Lịch thi sẽ có vào tháng 5.')

      expect(sendMessageMock).toHaveBeenCalledWith(
        'conv-1',
        'Học bổng?',
        expect.any(String),
        'iu'
      )
    })

    it('giữ câu hỏi đã gõ nếu không tạo được hội thoại trên server', async () => {
      vi.mocked(services.createConversation).mockRejectedValueOnce(
        new Error('offline')
      )
      renderWorkspace()
      await ask('Keep this draft')

      await waitFor(() =>
        expect(screen.getByLabelText('Nhập tin nhắn')).toHaveValue(
          'Keep this draft'
        )
      )
      expect(sendMessageMock).not.toHaveBeenCalled()
    })
  })

  describe('citations and sources', () => {
    it('bấm chip trích dẫn chọn đúng thẻ nguồn và chuyển sang tab Tài liệu', async () => {
      sendMessageMock.mockResolvedValue(
        reply({ citations: [citation(1), citation(2)] })
      )
      renderWorkspace()
      await ask('Lịch thi?')
      const chip = await screen.findByRole('button', { name: /Xem nguồn 2/ })

      // jsdom evaluates media queries at a fixed ~1024px width, so the tab bar
      // (shown only below 960px) is display:none here; hidden:true still finds it.
      const chatTab = screen.getByRole('button', {
        name: 'Trò chuyện',
        hidden: true,
      })
      const documentsTab = screen.getByRole('button', {
        name: 'Tài liệu (2)',
        hidden: true,
      })
      expect(chatTab).toHaveAttribute('aria-pressed', 'true')
      expect(documentsTab).toHaveAttribute('aria-pressed', 'false')

      await userEvent.click(chip)

      expect(documentsTab).toHaveAttribute('aria-pressed', 'true')
      expect(chatTab).toHaveAttribute('aria-pressed', 'false')
      expect(
        screen.getByRole('article', { name: 'Quy chế 2' })
      ).toHaveAttribute('aria-current', 'true')
      expect(
        screen.getByRole('article', { name: 'Quy chế 1' })
      ).not.toHaveAttribute('aria-current')
    })

    it('chuyển tab thủ công giữa Tài liệu và Trò chuyện', async () => {
      sendMessageMock.mockResolvedValue(reply({ citations: [citation(1)] }))
      renderWorkspace()
      await ask('Lịch thi?')
      await screen.findByRole('button', { name: /Xem nguồn 1/ })

      await userEvent.click(
        screen.getByRole('button', { name: 'Tài liệu (1)', hidden: true })
      )
      expect(
        screen.getByRole('button', { name: 'Tài liệu (1)', hidden: true })
      ).toHaveAttribute('aria-pressed', 'true')

      await userEvent.click(
        screen.getByRole('button', { name: 'Trò chuyện', hidden: true })
      )
      expect(
        screen.getByRole('button', { name: 'Trò chuyện', hidden: true })
      ).toHaveAttribute('aria-pressed', 'true')
    })

    it('bấm chip số 1 đánh dấu đúng thẻ nguồn số 1', async () => {
      sendMessageMock.mockResolvedValue(
        reply({ citations: [citation(1), citation(2)] })
      )
      renderWorkspace()
      await ask('Lịch thi?')
      await userEvent.click(
        await screen.findByRole('button', { name: /Xem nguồn 1/ })
      )

      expect(
        screen.getByRole('article', { name: 'Quy chế 1' })
      ).toHaveAttribute('aria-current', 'true')
      expect(
        screen.getByRole('article', { name: 'Quy chế 2' })
      ).not.toHaveAttribute('aria-current')
    })

    it('bấm một câu trả lời cũ để xem tài liệu của câu đó', async () => {
      vi.mocked(services.getConversations).mockResolvedValue([conversation])
      vi.mocked(services.getMessages).mockResolvedValue(savedHistory())
      renderWorkspace()
      await screen.findByText('Câu trả lời hai')
      const panel = screen.getByRole('region', { name: 'Nguồn tham khảo' })
      expect(within(panel).getByText('Trích dẫn số 2')).toBeInTheDocument()

      await userEvent.click(screen.getByText('Câu trả lời một'))

      expect(within(panel).getByText('Trích dẫn số 1')).toBeInTheDocument()
      expect(
        within(panel).queryByText('Trích dẫn số 2')
      ).not.toBeInTheDocument()
    })

    it('hiện thẻ từ chối riêng, không giống câu trả lời thường', async () => {
      sendMessageMock.mockResolvedValue(
        reply({
          status: 'refused',
          content: 'Xin lỗi, tôi không có thông tin về trường này.',
          refusalReason: 'institution_not_covered',
          institution: { ids: ['hcmut'], source: 'detected' },
        })
      )
      renderWorkspace()
      await ask('Quy chế Bách khoa?')

      expect(
        await screen.findByText('Chưa có câu trả lời đáng tin cậy')
      ).toBeInTheDocument()
      expect(
        screen.getByText('Xin lỗi, tôi không có thông tin về trường này.')
      ).toBeInTheDocument()
      const panel = screen.getByRole('region', { name: 'Nguồn tham khảo' })
      expect(
        within(panel).getByText(
          /Trường được nhắc đến chưa có tài liệu nào được lập chỉ mục/
        )
      ).toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: /Xem nguồn/ })
      ).not.toBeInTheDocument()
    })
  })

  describe('errors and retry', () => {
    it('hiện lỗi kèm nút Thử lại và giữ câu hỏi đã gửi', async () => {
      sendMessageMock.mockRejectedValue(new Error('network down'))
      renderWorkspace()
      await ask('Học bổng?')

      expect(
        await screen.findByText(
          'Không thể kết nối đến server. Vui lòng thử lại.'
        )
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Thử lại' })
      ).toBeInTheDocument()
      expect(screen.getByText(/Học bổng\?/)).toBeInTheDocument()
    })

    it('thử lại với đúng câu hỏi và requestId cũ', async () => {
      sendMessageMock.mockRejectedValueOnce(new Error('network down'))
      renderWorkspace()
      await ask('Học bổng?')
      await screen.findByRole('button', { name: 'Thử lại' })

      sendMessageMock.mockResolvedValueOnce(
        reply({ content: 'Hồ sơ nộp trước 30/4.' })
      )
      await userEvent.click(screen.getByRole('button', { name: 'Thử lại' }))

      expect(
        await screen.findByText('Hồ sơ nộp trước 30/4.')
      ).toBeInTheDocument()
      expect(sendMessageMock).toHaveBeenLastCalledWith(
        expect.any(String),
        'Học bổng?',
        expect.any(String),
        undefined
      )
      expect(sendMessageMock.mock.calls[1][2]).toBe(
        sendMessageMock.mock.calls[0][2]
      )
    })

    it('thử lại sau khi tải lại trang với requestId và trường ban đầu', async () => {
      vi.mocked(services.getConversations).mockResolvedValueOnce([conversation])
      vi.mocked(services.getMessages).mockResolvedValue([
        {
          id: 'question-1',
          conversationId: 'conv-1',
          role: 'user',
          content: 'Saved question',
          createdAt: conversation.updatedAt,
          requestId: 'original-request',
          institutionId: 'uit',
          sequence: 1,
          deliveryStatus: 'failed',
        },
      ])
      sendMessageMock.mockResolvedValueOnce(
        reply({ content: 'Recovered answer' })
      )
      renderWorkspace()
      await userEvent.click(
        await screen.findByRole('button', { name: /^Thử lại$/ })
      )

      await screen.findByText('Recovered answer')
      expect(sendMessageMock).toHaveBeenCalledWith(
        'conv-1',
        'Saved question',
        'original-request',
        'uit'
      )
    })

    it('dịch thông báo lỗi sang tiếng Anh khi giao diện là EN', async () => {
      useUIStore.setState({ language: 'en' })
      sendMessageMock.mockRejectedValue(new Error('network down'))
      renderWorkspace()
      await waitFor(() =>
        expect(useChatStore.getState().historyLoading).toBe(false)
      )
      await userEvent.type(screen.getByLabelText('Message'), 'Scholarships?')
      await userEvent.keyboard('{Enter}')

      expect(
        await screen.findByText('Could not reach the server. Please try again.')
      ).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
    })

    it('ngừng thăm dò câu hỏi đang chờ khi rời khỏi workspace', async () => {
      vi.mocked(services.getConversations).mockResolvedValueOnce([conversation])
      vi.mocked(services.getMessages).mockResolvedValue([
        {
          id: 'pending',
          conversationId: 'conv-1',
          role: 'user',
          content: 'Waiting',
          requestId: 'request',
          deliveryStatus: 'pending',
          createdAt: conversation.updatedAt,
        },
      ])
      const { unmount } = renderWorkspace()
      await waitFor(() =>
        expect(useChatStore.getState().messages['conv-1']).toHaveLength(1)
      )
      unmount()
      const reads = vi.mocked(services.getMessages).mock.calls.length
      vi.useFakeTimers()
      try {
        vi.advanceTimersByTime(10000)
        expect(services.getMessages).toHaveBeenCalledTimes(reads)
      } finally {
        vi.useRealTimers()
      }
    })
  })

  describe('history sidebar', () => {
    it('hiện hội thoại đã lưu và trạng thái trống', async () => {
      renderWorkspace()
      expect(
        await screen.findByText('Chưa có hội thoại nào')
      ).toBeInTheDocument()
    })

    it('Câu hỏi mới đưa người dùng về thẻ nhập mà không tạo hội thoại rỗng', async () => {
      vi.mocked(services.getConversations).mockResolvedValue([conversation])
      vi.mocked(services.getMessages).mockResolvedValue(savedHistory())
      renderWorkspace()
      await screen.findByText('Câu trả lời hai')

      await userEvent.click(screen.getByRole('button', { name: 'Câu hỏi mới' }))

      expect(
        await screen.findByLabelText('Phạm vi tài liệu')
      ).toBeInTheDocument()
      expect(useChatStore.getState().activeConversationId).toBeNull()
      expect(
        screen.queryByRole('region', { name: 'Nguồn tham khảo' })
      ).not.toBeInTheDocument()
      expect(services.createConversation).not.toHaveBeenCalled()
    })

    it('xoá tất cả hội thoại từ sidebar', async () => {
      sendMessageMock.mockResolvedValue(reply({ content: 'ok' }))
      renderWorkspace()
      await ask('Câu hỏi A')
      await waitFor(() =>
        expect(useChatStore.getState().conversations).toHaveLength(1)
      )

    await userEvent.click(screen.getByRole('button', { name: 'Xoá tất cả' }))
      await userEvent.click(
        screen.getByRole('button', { name: 'Xác nhận xoá' })
      )

      await waitFor(() =>
        expect(useChatStore.getState().conversations).toHaveLength(0)
      )
    })

    it('trên màn hình hẹp, bấm lớp phủ sẽ đóng ngăn kéo lịch sử', async () => {
      vi.spyOn(window, 'matchMedia').mockImplementation(
        (query: string) =>
          ({
            matches: query.includes('max-width: 767px'),
            media: query,
            addEventListener: () => {},
            removeEventListener: () => {},
          }) as unknown as MediaQueryList
      )
      renderWorkspace()
      await waitFor(() =>
        expect(useChatStore.getState().historyLoading).toBe(false)
      )

      const scrim = document.querySelector('div[aria-hidden="true"]')
      expect(scrim).not.toBeNull()
      await userEvent.click(scrim as Element)

      expect(useUIStore.getState().sidebarOpen).toBe(false)
    })
  })
})
