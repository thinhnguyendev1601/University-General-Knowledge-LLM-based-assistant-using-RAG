/**
 * RequireAuth — bọc route cần đăng nhập.
 * Chuyển hướng về /login nếu chưa xác thực.
 */
import { Navigate, useLocation } from 'react-router-dom'
import { useTranslation } from '@/hooks/useTranslation'
import { useAuthStore } from './authStore'

interface RequireAuthProps {
  children: React.ReactNode
}

export function RequireAuth({ children }: RequireAuthProps) {
  const { t } = useTranslation()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isLoading = useAuthStore((state) => state.isLoading)
  const location = useLocation()

  if (isLoading) return <p role="status">{t('auth.checkingSession')}</p>
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}
