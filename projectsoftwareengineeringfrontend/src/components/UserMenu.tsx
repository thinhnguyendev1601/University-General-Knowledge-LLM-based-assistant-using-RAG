/**
 * UserMenu — initials badge, name/role and sign-out for the signed-in user.
 * Keeps the previous sign-out behaviour: a failed request leaves the session
 * intact and shows an error instead of pretending to log out.
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/features/auth'
import { useTranslation } from '@/hooks/useTranslation'
import type { User } from '@/types'
import { LogoutIcon } from './icons'
import styles from './UserMenu.module.css'

interface UserMenuProps {
  user: User
}

/** First letter of the first and last word: "Nguyễn Văn An" becomes "NA". */
function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  const first = Array.from(words[0])[0]
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : ''
  return `${first}${last}`.toUpperCase()
}

export function UserMenu({ user }: UserMenuProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const logout = useAuthStore((state) => state.logout)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState<string | null>(null)

  const handleLogout = async () => {
    setLogoutError(null)
    setIsLoggingOut(true)
    try {
      await logout()
      navigate('/login')
    } catch {
      setLogoutError(t('header.logoutError'))
    } finally {
      setIsLoggingOut(false)
    }
  }

  const label = t(isLoggingOut ? 'header.loggingOut' : 'header.logout')

  return (
    <div className={styles.menu}>
      <div className={styles.avatar} title={user.name}>
        {getInitials(user.name)}
      </div>
      <div className={styles.identity}>
        <span className={styles.name}>{user.name}</span>
        <span className={styles.role}>{t(`header.role.${user.role}`)}</span>
      </div>
      <button
        type="button"
        className={styles.logout}
        onClick={handleLogout}
        disabled={isLoggingOut}
        aria-label={label}
        id="logout-btn"
      >
        <LogoutIcon />
        <span className={styles.logoutLabel}>{label}</span>
      </button>
      {logoutError && (
        <p className={styles.error} role="alert">
          {logoutError}
        </p>
      )}
    </div>
  )
}
