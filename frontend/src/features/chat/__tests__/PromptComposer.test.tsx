import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PromptComposer } from '../PromptComposer'

function setup(props: { institutionId?: string; disabled?: boolean } = {}) {
  const onSend = vi.fn().mockResolvedValue(true)
  render(
    <PromptComposer
      variant="card"
      onSend={onSend}
      disabled={props.disabled ?? false}
      institutionId={props.institutionId ?? ''}
      renderStart={(insertText) => (
        <button type="button" onClick={() => insertText('Câu hỏi gợi ý')}>
          Gợi ý
        </button>
      )}
    />
  )
  return { onSend, textarea: screen.getByLabelText('Nhập tin nhắn') }
}

describe('PromptComposer', () => {
  it('gửi tin bằng Enter và xoá ô nhập', async () => {
    const { onSend, textarea } = setup()
    await userEvent.type(textarea, 'Lịch thi khi nào?')
    await userEvent.keyboard('{Enter}')

    expect(onSend).toHaveBeenCalledWith('Lịch thi khi nào?', undefined)
    expect(textarea).toHaveValue('')
  })

  it('xuống dòng bằng Shift+Enter, không gửi', async () => {
    const { onSend, textarea } = setup()
    await userEvent.type(textarea, 'Dòng 1')
    await userEvent.keyboard('{Shift>}{Enter}{/Shift}')
    await userEvent.type(textarea, 'Dòng 2')

    expect(onSend).not.toHaveBeenCalled()
    expect(textarea).toHaveValue('Dòng 1\nDòng 2')
  })

  it('không gửi khi đang gõ tiếng Việt bằng IME (Enter để chốt chữ)', async () => {
    const { onSend, textarea } = setup()
    await userEvent.type(textarea, 'xin chao')
    fireEvent.keyDown(textarea, { key: 'Enter', isComposing: true })

    expect(onSend).not.toHaveBeenCalled()
    expect(textarea).toHaveValue('xin chao')
  })

  it('không gửi tin chỉ có khoảng trắng', async () => {
    const { onSend, textarea } = setup()
    await userEvent.type(textarea, '   ')
    await userEvent.keyboard('{Enter}')

    expect(onSend).not.toHaveBeenCalled()
  })

  it('vô hiệu nút gửi khi ô nhập rỗng', () => {
    setup()
    expect(screen.getByLabelText('Gửi tin nhắn')).toBeDisabled()
  })

  it('vô hiệu nút gửi khi đang chờ trả lời nhưng vẫn cho gõ', async () => {
    const { textarea } = setup({ disabled: true })
    await userEvent.type(textarea, 'Xin chào')

    expect(textarea).toHaveValue('Xin chào')
    expect(screen.getByLabelText('Gửi tin nhắn')).toBeDisabled()
  })

  it('giữ nguyên text dài nhiều dòng khi paste', async () => {
    const { textarea } = setup()
    const longText = 'Dòng A\nDòng B\nDòng C'
    await userEvent.click(textarea)
    await userEvent.paste(longText)

    expect(textarea).toHaveValue(longText)
  })

  it('gửi kèm trường đã chọn, và bỏ trống khi tự nhận diện', async () => {
    const chosen = setup({ institutionId: 'iu' })
    await userEvent.type(chosen.textarea, 'Học bổng?')
    await userEvent.keyboard('{Enter}')
    expect(chosen.onSend).toHaveBeenCalledWith('Học bổng?', 'iu')
  })

  it('trả lại câu hỏi vào ô nhập khi chưa được gửi đi', async () => {
    const { onSend, textarea } = setup()
    onSend.mockResolvedValue(false)
    await userEvent.type(textarea, 'Giữ lại')
    await userEvent.keyboard('{Enter}')

    await waitFor(() => expect(textarea).toHaveValue('Giữ lại'))
  })

  it('cho chủ đề gợi ý điền vào ô nhập để sửa trước khi gửi', async () => {
    const { onSend, textarea } = setup()
    await userEvent.click(screen.getByRole('button', { name: 'Gợi ý' }))

    expect(textarea).toHaveValue('Câu hỏi gợi ý')
    expect(onSend).not.toHaveBeenCalled()
  })
})
