import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button, Input } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import { login } from '@/services'
import { AuthPanel } from './AuthPanel'
import { DemoAccounts } from './DemoAccounts'
import { useAuthStore } from './authStore'
import { failureText } from './authFeedback'
import {
  loginSchema,
  validationMessage,
  type LoginValues,
} from './authValidation'
import { postLoginPath } from './postLoginPath'
import styles from './LoginForm.module.css'

export function LoginForm() {
  const { t, language } = useTranslation()
  const [failure, setFailure] = useState<{ cause: unknown } | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const setAuth = useAuthStore((state) => state.setAuth)
  const navigate = useNavigate()
  const location = useLocation()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })

  const submit = async (data: LoginValues) => {
    setFailure(null)
    try {
      const response = await login(data.email, data.password)
      setAuth(response)
      navigate(postLoginPath(response.user.role, location.state), {
        replace: true,
      })
    } catch (cause) {
      setFailure({ cause })
    }
  }

  const toggleLabel = t(
    showPassword ? 'auth.loginForm.hidePassword' : 'auth.loginForm.showPassword'
  )
  return (
    <AuthPanel
      title={t('auth.loginForm.title')}
      description={t('auth.loginForm.description')}
    >
      {failure && (
        <p role="alert" className={styles.alertError}>
          {failureText(failure.cause, language, t('auth.loginForm.failed'))}
        </p>
      )}
      <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
        <Input
          id="login-email"
          label={t('auth.loginForm.email')}
          type="email"
          autoComplete="username"
          error={validationMessage(t, errors.email?.message)}
          {...register('email')}
        />
        <Input
          id="login-password"
          label={t('auth.loginForm.password')}
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          error={validationMessage(t, errors.password?.message)}
          {...register('password')}
        />
        <div className={styles.formMeta}>
          <button
            type="button"
            className={styles.forgotPasswordLink}
            aria-label={toggleLabel}
            onClick={() => setShowPassword(!showPassword)}
          >
            {toggleLabel}
          </button>
          <Link to="/forgot-password">{t('auth.loginForm.forgot')}</Link>
        </div>
        <Button type="submit" disabled={isSubmitting} fullWidth>
          {isSubmitting
            ? t('auth.loginForm.submitting')
            : t('auth.loginForm.submit')}
        </Button>
      </form>
      <DemoAccounts />
    </AuthPanel>
  )
}
