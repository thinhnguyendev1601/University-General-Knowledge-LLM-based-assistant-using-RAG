import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { postLoginPath } from '@/features/auth/postLoginPath'
import type { Role, User } from '@/types'
import { LoginPage } from '../LoginPage'

// LoginPage only decides between the form and a redirect, so the form and the
// store are stood in for; postLoginPath stays real because it is under test.
const auth = vi.hoisted(() => ({ user: null as User | null }))

vi.mock('@/features/auth', async () => {
  const { postLoginPath: realPostLoginPath } =
    await import('@/features/auth/postLoginPath')
  return {
    LoginForm: () => <div>Mẫu đăng nhập</div>,
    postLoginPath: realPostLoginPath,
    useAuthStore: (selector: (state: typeof auth) => unknown) => selector(auth),
  }
})

function signIn(role: Role) {
  auth.user = {
    id: 'usr-1',
    name: 'Sinh viên',
    email: 'a@university.edu.vn',
    role,
  }
}

function renderLogin(entry: string | { pathname: string; state: unknown }) {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<div>Trang chủ</div>} />
        <Route path="/admin" element={<div>Trang quản trị</div>} />
        <Route path="/documents" element={<div>Trang tài liệu</div>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    auth.user = null
  })

  it('shows the sign-in form to visitors who are not signed in', () => {
    renderLogin('/login')
    expect(screen.getByText('Mẫu đăng nhập')).toBeInTheDocument()
  })

  it('sends a signed-in student to the home page', () => {
    signIn('user')
    renderLogin('/login')
    expect(screen.getByText('Trang chủ')).toBeInTheDocument()
    expect(screen.queryByText('Mẫu đăng nhập')).not.toBeInTheDocument()
  })

  it('sends a signed-in admin to /admin', () => {
    signIn('admin')
    renderLogin('/login')
    expect(screen.getByText('Trang quản trị')).toBeInTheDocument()
  })

  it('returns to the page that required sign-in', () => {
    signIn('user')
    renderLogin({
      pathname: '/login',
      state: { from: { pathname: '/documents' } },
    })
    expect(screen.getByText('Trang tài liệu')).toBeInTheDocument()
  })
})

describe('postLoginPath', () => {
  it('falls back to the landing page of the role', () => {
    expect(postLoginPath('user', undefined)).toBe('/')
    expect(postLoginPath('admin', undefined)).toBe('/admin')
  })

  it('uses the requested in-app path', () => {
    expect(postLoginPath('user', { from: { pathname: '/documents' } })).toBe(
      '/documents'
    )
  })

  it.each([
    ['a protocol-relative URL', '//evil.example'],
    ['an absolute URL', 'https://evil.example'],
    ['the login page itself', '/login'],
    ['the register page', '/register'],
    ['a nested reset-password path', '/reset-password/abc'],
  ])('ignores %s', (_label, pathname) => {
    expect(postLoginPath('user', { from: { pathname } })).toBe('/')
  })

  it.each([
    ['null', null],
    ['a string', 'oops'],
    ['an object without from', {}],
    ['a from that is not an object', { from: '/documents' }],
    ['a from without pathname', { from: {} }],
    ['a non-string pathname', { from: { pathname: 42 } }],
  ])('ignores malformed state: %s', (_label, state) => {
    expect(postLoginPath('admin', state)).toBe('/admin')
  })
})
