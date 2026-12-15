import { Link } from 'react-router-dom'
import { BrandMark } from '@/components/BrandMark'
import { PreferenceToggles } from '@/components/PreferenceToggles'
import { useTranslation } from '@/hooks/useTranslation'
import layout from './AuthPanel.module.css'
import styles from './LoginForm.module.css'

interface AuthPanelProps {
  title: string
  description: string
  children: React.ReactNode
}

/** Single-column centered shell shared by login, register, forgot and reset. */
export function AuthPanel({ title, description, children }: AuthPanelProps) {
  const { t } = useTranslation()
  return (
    <main className={layout.page}>
      <div className={layout.preferences}>
        <PreferenceToggles />
      </div>
      <div className={layout.brand}>
        <BrandMark size={38} />
        <div>
          <p className={layout.brandName}>{t('app.name')}</p>
          <p className={layout.brandSub}>{t('app.fullName')}</p>
        </div>
      </div>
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
      <p className={layout.policy}>{t('auth.intro.policy')}</p>
    </main>
  )
}