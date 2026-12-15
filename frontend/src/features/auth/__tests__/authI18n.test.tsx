import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import * as services from '@/services'
import { useUIStore } from '@/hooks/useUIStore'
import { AuthBootstrap } from '../AuthBootstrap'
import { DemoAccounts } from '../DemoAccounts'
import { EmailRequestForm } from '../EmailRequestForm'
import { LoginForm } from '../LoginForm'
import { RegisterForm } from '../RegisterForm'
import { TokenActionForm } from '../TokenActionForm'
import { useAuthStore } from '../authStore'

vi.mock('@/services', async () => ({
  ...(await vi.importActual<typeof services>('@/services')),
  login: vi.fn(),
  registerAccount: vi.fn(),
  forgotPassword: vi.fn(),
  resetPassword: vi.fn(),
  getCurrentUser: vi.fn(),
  logout: vi.fn(),
}))

const PASSWORD = 'a sufficiently long password'

function mount(element: React.ReactNode, path = '/') {
  return render(<MemoryRouter initialEntries={[path]}>{element}</MemoryRouter>)
}

describe('auth forms in English', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.getState().clearAuth()
    useUIStore.setState({ language: 'en' })
  })

  describe('login', () => {
    it('labels every control in English', () => {
      mount(<LoginForm />)
      expect(
        screen.getByRole('heading', { level: 1, name: 'Sign in' })
      ).toBeInTheDocument()
      expect(
        screen.getByText('Use your account with an @university.edu.vn email.')
      ).toBeInTheDocument()
      expect(screen.getByLabelText('Email')).toBeInTheDocument()
      expect(screen.getByLabelText('Password')).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Sign in' })
      ).toBeInTheDocument()
      expect(
        screen.getByRole('link', { name: 'Forgot password?' })
      ).toHaveAttribute('href', '/forgot-password')
      expect(
        screen.getByRole('link', { name: 'Create account' })
      ).toHaveAttribute('href', '/register')
      expect(
        screen.queryByLabelText('Demo account details')
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Show demo accounts (for testing)' })
      ).toBeInTheDocument()
    })

    it('shows the validation messages in English', async () => {
      mount(<LoginForm />)
      await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
      expect(await screen.findByText('Enter your email')).toBeInTheDocument()
      expect(screen.getByText('Enter your password')).toBeInTheDocument()

      await userEvent.type(screen.getByLabelText('Email'), 'not-an-email')
      await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
      expect(
        await screen.findByText('Enter a valid email address')
      ).toBeInTheDocument()

      await userEvent.clear(screen.getByLabelText('Email'))
      await userEvent.type(screen.getByLabelText('Email'), 'a@gmail.com')
      await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
      expect(
        await screen.findByText(
          'Use your school email ending in @university.edu.vn'
        )
      ).toBeInTheDocument()
    })

    it('re-translates an error that is already on screen when the language changes', async () => {
      useUIStore.setState({ language: 'vi' })
      mount(<LoginForm />)
      await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }))
      expect(await screen.findByText('Vui lòng nhập email')).toBeInTheDocument()

      await userEvent.click(screen.getByRole('button', { name: 'English' }))
      expect(await screen.findByText('Enter your email')).toBeInTheDocument()
      expect(screen.queryByText('Vui lòng nhập email')).not.toBeInTheDocument()
      expect(screen.getByText('Enter your password')).toBeInTheDocument()

      await userEvent.click(screen.getByRole('button', { name: 'Tiếng Việt' }))
      expect(await screen.findByText('Vui lòng nhập email')).toBeInTheDocument()
      expect(screen.queryByText('Enter your email')).not.toBeInTheDocument()
    })

    it('names the show/hide password toggle in English', async () => {
      mount(<LoginForm />)
      const password = screen.getByLabelText('Password')
      await userEvent.click(screen.getByLabelText('Show password'))
      expect(password).toHaveAttribute('type', 'text')
      expect(screen.getByLabelText('Hide password')).toBeInTheDocument()
    })

    it('translates a generic HTTP error and falls back for non-errors', async () => {
      vi.mocked(services.login).mockRejectedValueOnce(
        new services.ApiError(500, 'Lỗi HTTP 500')
      )
      mount(<LoginForm />)
      await userEvent.type(
        screen.getByLabelText('Email'),
        'a@university.edu.vn'
      )
      await userEvent.type(screen.getByLabelText('Password'), 'whatever')
      await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
      expect(await screen.findByRole('alert')).toHaveTextContent(
        'HTTP error 500'
      )

      vi.mocked(services.login).mockRejectedValueOnce('boom')
      await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
      expect(
        await screen.findByText('Could not sign in. Please try again.')
      ).toBeInTheDocument()
    })
  })

  describe('register', () => {
    it('labels every control and validates in English', async () => {
      mount(<RegisterForm />)
      expect(
        screen.getByRole('heading', { level: 1, name: 'Create account' })
      ).toBeInTheDocument()
      expect(screen.getByLabelText('Full name')).toBeInTheDocument()
      expect(screen.getByLabelText('School email')).toBeInTheDocument()
      expect(screen.getByLabelText('Password')).toBeInTheDocument()
      expect(screen.getByLabelText('Confirm password')).toBeInTheDocument()

      await userEvent.click(
        screen.getByRole('button', { name: 'Create account' })
      )
      expect(
        await screen.findByText('Enter your full name')
      ).toBeInTheDocument()
      expect(screen.getByText('Enter your email')).toBeInTheDocument()
      expect(
        screen.getByText('Password must be at least 15 characters')
      ).toBeInTheDocument()
      expect(services.registerAccount).not.toHaveBeenCalled()
    })

    it('reports mismatching passwords in English', async () => {
      mount(<RegisterForm />)
      await userEvent.type(screen.getByLabelText('Full name'), 'Student')
      await userEvent.type(
        screen.getByLabelText('School email'),
        'student@university.edu.vn'
      )
      await userEvent.type(screen.getByLabelText('Password'), PASSWORD)
      await userEvent.type(
        screen.getByLabelText('Confirm password'),
        'another long password'
      )
      await userEvent.click(
        screen.getByRole('button', { name: 'Create account' })
      )

      expect(
        await screen.findByText('Passwords do not match')
      ).toBeInTheDocument()
    })

    it('uses its own fallback when the request fails without a message', async () => {
      vi.mocked(services.registerAccount).mockRejectedValue('offline')
      mount(<RegisterForm />)
      await userEvent.type(screen.getByLabelText('Full name'), 'Student')
      await userEvent.type(
        screen.getByLabelText('School email'),
        'student@university.edu.vn'
      )
      await userEvent.type(screen.getByLabelText('Password'), PASSWORD)
      await userEvent.type(screen.getByLabelText('Confirm password'), PASSWORD)
      await userEvent.click(
        screen.getByRole('button', { name: 'Create account' })
      )

      expect(
        await screen.findByText(
          'Could not create the account. Please try again.'
        )
      ).toBeInTheDocument()
    })

    it('shows the pending label while the request runs', async () => {
      vi.mocked(services.registerAccount).mockReturnValue(new Promise(() => {}))
      mount(<RegisterForm />)
      await userEvent.type(screen.getByLabelText('Full name'), 'Student')
      await userEvent.type(
        screen.getByLabelText('School email'),
        'student@university.edu.vn'
      )
      await userEvent.type(screen.getByLabelText('Password'), PASSWORD)
      await userEvent.type(screen.getByLabelText('Confirm password'), PASSWORD)
      await userEvent.click(
        screen.getByRole('button', { name: 'Create account' })
      )

      expect(
        await screen.findByRole('button', { name: 'Creating account...' })
      ).toBeDisabled()
    })
  })

  describe('forgot password', () => {
    it('labels the form and validates the email in English', async () => {
      mount(<EmailRequestForm />)
      expect(
        screen.getByRole('heading', { level: 1, name: 'Forgot password' })
      ).toBeInTheDocument()
      expect(screen.getByLabelText('School email')).toBeInTheDocument()

      await userEvent.click(
        screen.getByRole('button', { name: 'Send reset link' })
      )
      expect(await screen.findByText('Enter your email')).toBeInTheDocument()
      expect(services.forgotPassword).not.toHaveBeenCalled()
    })

    it('shows the server confirmation and sends the normalized email', async () => {
      vi.mocked(services.forgotPassword).mockResolvedValue({
        message: 'Check your inbox',
      })
      mount(<EmailRequestForm />)
      await userEvent.type(
        screen.getByLabelText('School email'),
        'Student@University.edu.vn'
      )
      await userEvent.click(
        screen.getByRole('button', { name: 'Send reset link' })
      )

      expect(await screen.findByRole('status')).toHaveTextContent(
        'Check your inbox'
      )
      expect(services.forgotPassword).toHaveBeenCalledWith(
        'student@university.edu.vn'
      )
    })
  })

  describe('reset password', () => {
    it('explains a link with no reset code, in English', () => {
      mount(<TokenActionForm />, '/reset-password')
      expect(screen.getByRole('alert')).toHaveTextContent(
        'This link is missing its reset code. Open the link from your email or request a new password reset.'
      )
    })

    it('labels the form and checks the confirmation in English', async () => {
      mount(<TokenActionForm />, '/reset-password#token=abc')
      expect(
        screen.getByRole('heading', { level: 1, name: 'Reset password' })
      ).toBeInTheDocument()
      await userEvent.type(screen.getByLabelText('New password'), PASSWORD)
      await userEvent.type(
        screen.getByLabelText('Confirm password'),
        'another long password'
      )
      await userEvent.click(
        screen.getByRole('button', { name: 'Change password' })
      )

      expect(
        await screen.findByText('Passwords do not match')
      ).toBeInTheDocument()
      expect(services.resetPassword).not.toHaveBeenCalled()
    })
  })

  describe('session check', () => {
    it('says it is checking the session while it waits', async () => {
      let finish: (value: never) => void = () => {}
      vi.mocked(services.getCurrentUser).mockReturnValue(
        new Promise((_resolve, reject) => {
          finish = reject
        })
      )
      mount(
        <AuthBootstrap>
          <p>app</p>
        </AuthBootstrap>
      )
      expect(await screen.findByRole('status')).toHaveTextContent(
        'Checking your session...'
      )
      finish(new Error('offline') as never)
      expect(await screen.findByRole('alert')).toBeInTheDocument()
    })

    it('reports a failed check in English and offers a retry', async () => {
      vi.mocked(services.getCurrentUser).mockRejectedValue(new Error('offline'))
      mount(
        <AuthBootstrap>
          <p>app</p>
        </AuthBootstrap>
      )
      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Could not check your session. Please try again.'
      )
      expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
    })
  })

  it('names the demo account block in English', async () => {
    mount(<DemoAccounts />)
    expect(
      screen.queryByLabelText('Demo account details')
    ).not.toBeInTheDocument()
    await userEvent.click(
      screen.getByRole('button', { name: 'Show demo accounts (for testing)' })
    )
    expect(screen.getByLabelText('Demo account details')).toBeInTheDocument()
    expect(screen.getByText('Demo Admin:')).toBeInTheDocument()
  })
})
