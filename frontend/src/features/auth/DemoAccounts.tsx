import { useState } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { getDemoAccounts } from '@/services'
import styles from './LoginForm.module.css'

export function DemoAccounts() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <div className={styles.demoSection}>
      <button
        type="button"
        className={styles.demoToggle}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        {t(open ? 'auth.demo.toggleHide' : 'auth.demo.toggleShow')}
      </button>
      {open && (
        <aside className={styles.demoInfo} aria-label={t('auth.demo.label')}>
          {getDemoAccounts().map((account) => (
            <p key={account.role}>
              <span className={styles.demoLabel}>
                {t(
                  account.role === 'admin'
                    ? 'auth.demo.admin'
                    : 'auth.demo.user'
                )}
                :
              </span>{' '}
              {account.email} / {account.password}
            </p>
          ))}
        </aside>
      )}
    </div>
  )
}