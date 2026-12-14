import { describe, it, expect, beforeEach } from 'vitest'
import { useUIStore } from '../useUIStore'

describe('useUIStore', () => {
  beforeEach(() => {
    useUIStore.setState({ theme: 'light', language: 'vi', sidebarOpen: true })
    document.documentElement.removeAttribute('data-theme')
    document.documentElement.lang = 'vi'
  })

  it('đổi theme và ghi data-theme lên <html>', () => {
    useUIStore.getState().toggleTheme()

    expect(useUIStore.getState().theme).toBe('dark')
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })

  it('đổi theme ngược lại về light', () => {
    useUIStore.getState().setTheme('dark')
    useUIStore.getState().toggleTheme()

    expect(useUIStore.getState().theme).toBe('light')
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })

  it('đổi ngôn ngữ và ghi lang lên <html>', () => {
    useUIStore.getState().setLanguage('en')

    expect(useUIStore.getState().language).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('đóng mở sidebar lịch sử', () => {
    useUIStore.getState().toggleSidebar()
    expect(useUIStore.getState().sidebarOpen).toBe(false)

    useUIStore.getState().setSidebarOpen(true)
    expect(useUIStore.getState().sidebarOpen).toBe(true)
  })

  it('persist theme và ngôn ngữ, không persist trạng thái sidebar', () => {
    useUIStore.getState().setTheme('dark')
    useUIStore.getState().setLanguage('en')
    useUIStore.getState().setSidebarOpen(false)

    const stored = localStorage.getItem('ui-storage')
    expect(stored).not.toBeNull()

    const parsed = JSON.parse(stored as string)
    expect(parsed.state.theme).toBe('dark')
    expect(parsed.state.language).toBe('en')
    expect(parsed.state.sidebarOpen).toBeUndefined()
  })

  it('bỏ qua giá trị đã lưu không hợp lệ khi khôi phục', async () => {
    localStorage.setItem(
      'ui-storage',
      JSON.stringify({ state: { theme: 'purple', language: 'fr' }, version: 0 })
    )
    await useUIStore.persist.rehydrate()

    expect(useUIStore.getState().theme).toBe('light')
    expect(useUIStore.getState().language).toBe('vi')
  })
})
