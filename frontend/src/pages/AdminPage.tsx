/**
 * AdminPage — route "/admin" (RequireAuth + RequireRole in the router).
 */
import { Header } from '@/components/Header'
import { AdminConsole } from '@/features/admin'

export function AdminPage() {
  return (
    <>
      <Header />
      <AdminConsole />
    </>
  )
}
