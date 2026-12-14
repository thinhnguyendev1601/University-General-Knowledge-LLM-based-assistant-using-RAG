import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Input } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import { localizeServerMessage } from '@/i18n/serverMessages'
import { forgotPassword } from '@/services'
import { AuthPanel } from './AuthPanel'
import { failureText } from './authFeedback'
import {
  emailRequestSchema,
  validationMessage,
  type EmailRequestValues,
} from './authValidation'
import styles from './LoginForm.module.css'

export function EmailRequestForm() {
  const { t, language } = useTranslation()
  const [failure, setFailure] = useState<{ cause: unknown } | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailRequestValues>({ resolver: zodResolver(emailRequestSchema) })

  const submit = async ({ email }: EmailRequestValues) => {
    setFailure(null)
    setMessage(null)
    try {
      const response = await forgotPassword(email)
      setMessage(response.message)
    } catch (cause) {
      setFailure({ cause })
    }
  }

  return (
    <AuthPanel
      title={t('auth.forgotForm.title')}
      description={t('auth.forgotForm.description')}
    >
      {failure && (
        <p role="alert" className={styles.alertError}>
          {failureText(failure.cause, language, t('auth.forgotForm.failed'))}
        </p>
      )}
      {message && (
        <p role="status" className={styles.alertInfo}>
          {localizeServerMessage(language, message)}
        </p>
      )}
      <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
        <Input
          id="request-email"
          label={t('auth.forgotForm.email')}
          type="email"
          autoComplete="email"
          error={validationMessage(t, errors.email?.message)}
          {...register('email')}
        />
        <Button type="submit" disabled={isSubmitting} fullWidth>
          {isSubmitting
            ? t('auth.forgotForm.submitting')
            : t('auth.forgotForm.submit')}
        </Button>
      </form>
    </AuthPanel>
  )
}
