import { useTranslation } from '@/hooks/useTranslation'
import { getDemoAccounts } from '@/services'
import styles from './LoginForm.module.css'

export function DemoAccounts() {
  const { t } = useTranslation()
  return (
    <aside className={styles.demoInfo} aria-label={t('auth.demo.label')}>
      {getDemoAccounts().map((account) => (
        <p key={account.role}>
          <span className={styles.demoLabel}>
            {t(account.role === 'admin' ? 'auth.demo.admin' : 'auth.demo.user')}
            :
          </span>{' '}
          {account.email} / {account.password}
        </p>
      ))}
    </aside>
  )
}
