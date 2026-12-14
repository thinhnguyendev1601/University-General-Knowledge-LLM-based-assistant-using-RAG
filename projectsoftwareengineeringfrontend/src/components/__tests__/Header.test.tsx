import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useUIStore } from '@/hooks/useUIStore'
import type { Role, User } from '@/types'
import { Header } from '../Header'

// Header only reads the signed-in user and calls logout, so a small stand-in
// keeps these tests independent of the real auth store and its API calls.
const auth = vi.hoisted(() => ({
  user: null as User | null,
  logout: vi.fn<() => Promise<void>>(),
}))

vi.mock('@/features/auth', () => ({
  useAuthStore: (selector: (state: typeof auth) => unknown) => selector(auth),
}))

function signIn(role: Role, name = 'Nguyễn Văn An') {
  auth.user = { id: 'usr-1', name, email: 'an@university.edu.vn', role }
}

function renderHeader(path = '/', showSidebarToggle = false) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<div>Trang đăng nhập</div>} />
        <Route
          path="*"
          element={<Header showSidebarToggle={showSidebarToggle} />}
        />
      </Routes>
    </MemoryRouter>
  )
}

describe('Header', () => {
  beforeEach(() => {
    auth.user = null
    auth.logout.mockReset()
    auth.logout.mockResolvedValue(undefined)
    useUIStore.setState({ theme: 'light', language: 'vi', sidebarOpen: true })
    document.documentElement.removeAttribute('data-theme')
    document.documentElement.lang = 'vi'
  })

  it('shows the IU identity and the VNU-HCM tag', () => {
    renderHeader()
    expect(
      screen.getByRole('link', { name: 'Trợ lý Học vụ IU' })
    ).toHaveAttribute('href', '/')
    expect(screen.getByText('VNU-HCM')).toBeInTheDocument()
  })

  describe('admin button', () => {
    it('is hidden from regular users', () => {
      signIn('user')
      renderHeader()
      expect(
        screen.queryByRole('link', { name: 'Quản lý tài liệu' })
      ).not.toBeInTheDocument()
    })

    it('is hidden when signed out', () => {
      renderHeader()
      expect(
        screen.queryByRole('link', { name: 'Quản lý tài liệu' })
      ).not.toBeInTheDocument()
    })

    it('links admins to /admin', () => {
      signIn('admin')
      renderHeader()
      expect(
        screen.getByRole('link', { name: 'Quản lý tài liệu' })
      ).toHaveAttribute('href', '/admin')
    })

    it('links admins back to the workspace while on /admin', () => {
      signIn('admin')
      renderHeader('/admin')
      expect(screen.getByRole('link', { name: 'Hỏi đáp' })).toHaveAttribute(
        'href',
        '/'
      )
      expect(
        screen.queryByRole('link', { name: 'Quản lý tài liệu' })
      ).not.toBeInTheDocument()
    })
  })

  describe('account area', () => {
    it('offers sign in when signed out', () => {
      renderHeader()
      expect(screen.getByRole('link', { name: 'Đăng nhập' })).toHaveAttribute(
        'href',
        '/login'
      )
      expect(
        screen.queryByRole('button', { name: 'Đăng xuất' })
      ).not.toBeInTheDocument()
    })

    it('shows initials, name and role of the signed-in user', () => {
      signIn('user')
      renderHeader()
      expect(screen.getByText('NA')).toBeInTheDocument()
      expect(screen.getByText('Nguyễn Văn An')).toBeInTheDocument()
      expect(screen.getByText('Người dùng')).toBeInTheDocument()
    })

    it('goes to /login after a successful sign-out', async () => {
      signIn('user')
      renderHeader()
      await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }))
      expect(await screen.findByText('Trang đăng nhập')).toBeInTheDocument()
      expect(auth.logout).toHaveBeenCalledOnce()
    })

    it('stays put and shows an error when sign-out fails', async () => {
      signIn('user')
      auth.logout.mockRejectedValueOnce(new Error('offline'))
      renderHeader()
      await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }))
      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Chưa đăng xuất được. Vui lòng thử lại.'
      )
      expect(screen.queryByText('Trang đăng nhập')).not.toBeInTheDocument()
    })
  })

  describe('preferences', () => {
    it('marks the active language', () => {
      renderHeader()
      expect(
        screen.getByRole('button', { name: 'Tiếng Việt' })
      ).toHaveAttribute('aria-pressed', 'true')
      expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute(
        'aria-pressed',
        'false'
      )
    })

    it('switches the whole header to English and updates <html lang>', async () => {
      signIn('admin')
      renderHeader()
      await userEvent.click(screen.getByRole('button', { name: 'English' }))
      expect(useUIStore.getState().language).toBe('en')
      expect(document.documentElement.lang).toBe('en')
      expect(
        await screen.findByRole('link', { name: 'Manage documents' })
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Sign out' })
      ).toBeInTheDocument()
    })

    it('toggles light and dark and writes data-theme', async () => {
      renderHeader()
      await userEvent.click(
        screen.getByRole('button', { name: 'Chuyển sang chế độ tối' })
      )
      expect(useUIStore.getState().theme).toBe('dark')
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
      expect(
        screen.getByRole('button', { name: 'Chuyển sang chế độ sáng' })
      ).toBeInTheDocument()
    })
  })

  describe('sidebar toggle', () => {
    it('is not rendered unless the page asks for it', () => {
      renderHeader()
      expect(
        screen.queryByRole('button', { name: /danh sách hội thoại/ })
      ).not.toBeInTheDocument()
    })

    it('collapses and reopens the history rail', async () => {
      renderHeader('/', true)
      const toggle = screen.getByRole('button', {
        name: 'Thu gọn danh sách hội thoại',
      })
      expect(toggle).toHaveAttribute('aria-expanded', 'true')

      await userEvent.click(toggle)
      expect(useUIStore.getState().sidebarOpen).toBe(false)
      expect(
        screen.getByRole('button', { name: 'Mở danh sách hội thoại' })
      ).toHaveAttribute('aria-expanded', 'false')
    })
  })
})
