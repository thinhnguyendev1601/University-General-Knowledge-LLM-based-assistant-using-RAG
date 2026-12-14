/**
 * Header — fixed top bar: IU identity, EN | VI, light/dark, admin entry, account.
 * The admin button is a UX shortcut only; /admin is enforced by RequireRole
 * on the client and by the API on the server.
 */
import { Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/features/auth'
import { useTranslation } from '@/hooks/useTranslation'
import { useUIStore } from '@/hooks/useUIStore'
import { BrandMark } from './BrandMark'
import { ChatIcon, DocumentsIcon, LoginIcon, SidebarIcon } from './icons'
import { PreferenceToggles } from './PreferenceToggles'
import { UserMenu } from './UserMenu'
import styles from './Header.module.css'

interface HeaderProps {
  /** The dashboard sets this so the history rail can be collapsed from the bar. */
  showSidebarToggle?: boolean
}

export function Header({ showSidebarToggle = false }: HeaderProps) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const user = useAuthStore((state) => state.user)
  const sidebarOpen = useUIStore((state) => state.sidebarOpen)
  const toggleSidebar = useUIStore((state) => state.toggleSidebar)

  const onAdminPage = pathname.startsWith('/admin')
  const adminLabel = t(
    onAdminPage ? 'header.workspace' : 'header.manageDocuments'
  )

  return (
    <header className={styles.header} id="app-header">
      <div className={styles.left}>
        {showSidebarToggle && (
          <button
            type="button"
            className={styles.iconButton}
            onClick={toggleSidebar}
            aria-expanded={sidebarOpen}
            aria-controls="conversation-sidebar"
            aria-label={t(
              sidebarOpen ? 'header.closeSidebar' : 'header.openSidebar'
            )}
            id="sidebar-toggle-btn"
          >
            <SidebarIcon />
          </button>
        )}
        <Link to="/" className={styles.brand} aria-label={t('app.name')}>
          <BrandMark />
          <span className={styles.brandName}>{t('app.name')}</span>
        </Link>
        <span className={styles.scopeTag} title={t('app.fullName')}>
          {t('app.scopeTag')}
        </span>
      </div>

      <nav className={styles.right} aria-label={t('header.navLabel')}>
        <PreferenceToggles />
        {user?.role === 'admin' && (
          <Link
            to={onAdminPage ? '/' : '/admin'}
            className={styles.navLink}
            aria-label={adminLabel}
            id="admin-link"
          >
            {onAdminPage ? <ChatIcon /> : <DocumentsIcon />}
            <span className={styles.navLabel}>{adminLabel}</span>
          </Link>
        )}
        {user ? (
          <UserMenu user={user} />
        ) : (
          <Link
            to="/login"
            className={styles.navLink}
            aria-label={t('header.login')}
            id="login-link"
          >
            <LoginIcon />
            <span className={styles.navLabel}>{t('header.login')}</span>
          </Link>
        )}
      </nav>
    </header>
  )
}
