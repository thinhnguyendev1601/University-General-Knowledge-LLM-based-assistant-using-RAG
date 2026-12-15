import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Input } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import { localizeServerMessage } from '@/i18n/serverMessages'
import { registerAccount } from '@/services'
import { AuthPanel } from './AuthPanel'
import { failureText } from './authFeedback'
import { PasswordField } from './PasswordField'
import {
  registrationSchema,
  validationMessage,
  type RegistrationValues,
} from './authValidation'
import styles from './LoginForm.module.css'

export function RegisterForm() {
  const { t, language } = useTranslation()
  const [failure, setFailure] = useState<{ cause: unknown } | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationValues>({ resolver: zodResolver(registrationSchema) })

  const submit = async ({ name, email, password }: RegistrationValues) => {
    setFailure(null)
    try {
      const response = await registerAccount({ name, email, password })
      resetField('password')
      resetField('confirmPassword')
      setMessage(response.message)
    } catch (cause) {
      setFailure({ cause })
    }
  }

  return (
    <AuthPanel
      title={t('auth.registerForm.title')}
      description={t('auth.registerForm.description')}
    >
      {failure && (
        <p role="alert" className={styles.alertError}>
          {failureText(failure.cause, language, t('auth.registerForm.failed'))}
        </p>
      )}
      {message ? (
        <p role="status" className={styles.alertInfo}>
          {localizeServerMessage(language, message)}
        </p>
      ) : (
        <form
          className={styles.form}
          onSubmit={handleSubmit(submit)}
          noValidate
        >
          <Input
            id="register-name"
            label={t('auth.registerForm.name')}
            autoComplete="name"
            error={validationMessage(t, errors.name?.message)}
            {...register('name')}
          />
          <Input
            id="register-email"
            label={t('auth.registerForm.email')}
            type="email"
            autoComplete="username"
            error={validationMessage(t, errors.email?.message)}
            {...register('email')}
          />
          <PasswordField
            id="register-password"
            label={t('auth.registerForm.password')}
            autoComplete="new-password"
            error={validationMessage(t, errors.password?.message)}
            {...register('password')}
          />
          <PasswordField
            id="register-confirm"
            label={t('auth.registerForm.confirm')}
            autoComplete="new-password"
            error={validationMessage(t, errors.confirmPassword?.message)}
            {...register('confirmPassword')}
          />
          <Button type="submit" disabled={isSubmitting} fullWidth>
            {isSubmitting
              ? t('auth.registerForm.submitting')
              : t('auth.registerForm.submit')}
          </Button>
        </form>
      )}
    </AuthPanel>
  )
}
