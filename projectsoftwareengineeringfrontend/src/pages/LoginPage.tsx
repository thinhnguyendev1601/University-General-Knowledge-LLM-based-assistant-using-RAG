/**
 * LoginPage — page wrapper cho route /login.
 * Người đã đăng nhập được chuyển đi thay vì thấy lại form.
 */
import { Navigate, useLocation } from 'react-router-dom'
import { LoginForm, postLoginPath, useAuthStore } from '@/features/auth'

export function LoginPage() {
  const user = useAuthStore((state) => state.user)
  const location = useLocation()

  if (user) {
    return <Navigate to={postLoginPath(user.role, location.state)} replace />
  }
  return <LoginForm />
}
