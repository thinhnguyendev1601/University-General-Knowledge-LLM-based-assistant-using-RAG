import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui'
import { PasswordField } from './PasswordField'
import { useTranslation } from '@/hooks/useTranslation'
import { localizeServerMessage } from '@/i18n/serverMessages'
import { resetPassword } from '@/services'
import { AuthPanel } from './AuthPanel'
import { useAuthStore } from './authStore'
import { failureText } from './authFeedback'
import {
  resetPasswordSchema,
  validationMessage,
  type ResetPasswordValues,
} from './authValidation'
import styles from './LoginForm.module.css'

export function TokenActionForm() {
  const { t, language } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const [token, setToken] = useState(
    () => new URLSearchParams(location.hash.slice(1)).get('token') ?? ''
  )
  const [failure, setFailure] = useState<{ cause: unknown } | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
  })
  // Capture once in memory, then remove the secret from browser history/address bar.
  useEffect(() => {
    navigate(location.pathname, { replace: true })
  }, [navigate, location.pathname])

  const submit = async (password: string) => {
    setFailure(null)
    setBusy(true)
    try {
      const response = await resetPassword(token, password)
      useAuthStore.getState().clearAuth()
      setMessage(response.message)
      setToken('')
      reset()
    } catch (cause) {
      setFailure({ cause })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthPanel
      title={t('auth.resetForm.title')}
      description={t('auth.resetForm.description')}
    >
      {failure && (
        <p role="alert" className={styles.alertError}>
          {failureText(failure.cause, language, t('auth.resetForm.failed'))}
        </p>
      )}
      {message ? (
        <p role="status" className={styles.alertInfo}>
          {localizeServerMessage(language, message)}
        </p>
      ) : !token ? (
        <p role="alert">{t('auth.resetForm.missingToken')}</p>
      ) : (
        <form
          className={styles.form}
          noValidate
          onSubmit={handleSubmit((data) => submit(data.password))}
        >
          <PasswordField
            id="reset-password"
            label={t('auth.resetForm.password')}
            type="password"
            autoComplete="new-password"
            error={validationMessage(t, errors.password?.message)}
            {...register('password')}
          />
          <PasswordField
            id="reset-confirm"
            label={t('auth.resetForm.confirm')}
            type="password"
            autoComplete="new-password"
            error={validationMessage(t, errors.confirmPassword?.message)}
            {...register('confirmPassword')}
          />
          <Button type="submit" disabled={busy || isSubmitting} fullWidth>
            {busy ? t('auth.resetForm.submitting') : t('auth.resetForm.submit')}
          </Button>
        </form>
      )}
    </AuthPanel>
  )
}
