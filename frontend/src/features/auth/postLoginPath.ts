import type { Role } from '@/types'

const AUTH_PATHS = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
]

/** The page that sent the user to /login, when it is a safe in-app path. */
function requestedPath(state: unknown): string | null {
  if (typeof state !== 'object' || state === null || !('from' in state)) {
    return null
  }
  const from = state.from
  if (typeof from !== 'object' || from === null || !('pathname' in from)) {
    return null
  }
  const path = from.pathname
  if (typeof path !== 'string' || !path.startsWith('/')) return null
  if (path.startsWith('//')) return null
  const isAuthPath = AUTH_PATHS.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  )
  return isAuthPath ? null : path
}

/**
 * Where to go once signed in: the page that required auth, otherwise the
 * role's landing page. Shared by LoginForm and LoginPage so they never disagree.
 */
export function postLoginPath(role: Role, state: unknown): string {
  return requestedPath(state) ?? (role === 'admin' ? '/admin' : '/')
}
