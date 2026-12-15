import { useEffect } from 'react'
import { Button } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import { useAuthStore } from './authStore'
import styles from './LoginForm.module.css'

interface AuthBootstrapProps {
  children: React.ReactNode
}

export function AuthBootstrap({ children }: AuthBootstrapProps) {
  const { t } = useTranslation()
  const { isLoading, initializationError, initialize } = useAuthStore()
  useEffect(() => {
    void initialize()
  }, [initialize])
  if (isLoading) return <p role="status">{t('auth.checkingSession')}</p>
  if (initializationError) {
    // The store only says that the check failed; the wording follows the UI language.
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <p role="alert">{t('auth.sessionCheckFailed')}</p>
          <Button onClick={() => void initialize()}>{t('common.retry')}</Button>
        </div>
      </div>
    )
  }
  return <>{children}</>
}
