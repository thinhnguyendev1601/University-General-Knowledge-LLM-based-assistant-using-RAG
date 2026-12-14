import { Link } from 'react-router-dom'
import { PreferenceToggles } from '@/components/PreferenceToggles'
import { useTranslation } from '@/hooks/useTranslation'
import { AuthIntro } from './AuthIntro'
import layout from './AuthPanel.module.css'
import styles from './LoginForm.module.css'

interface AuthPanelProps {
  title: string
  description: string
  children: React.ReactNode
}

/** Two-column shell shared by login, register, forgot and reset. */
export function AuthPanel({ title, description, children }: AuthPanelProps) {
  const { t } = useTranslation()
  return (
    <main className={layout.page}>
      <AuthIntro />
      <div className={layout.preferences}>
        <PreferenceToggles />
      </div>
      <div className={layout.formColumn}>
        <section className={styles.card} aria-label={title}>
          <div className={styles.header}>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.subtitle}>{description}</p>
          </div>
          {children}
          <nav className={styles.authLinks} aria-label={t('auth.navLabel')}>
            <Link to="/login">{t('auth.links.login')}</Link>
            <Link to="/register">{t('auth.links.register')}</Link>
          </nav>
        </section>
      </div>
    </main>
  )
}
