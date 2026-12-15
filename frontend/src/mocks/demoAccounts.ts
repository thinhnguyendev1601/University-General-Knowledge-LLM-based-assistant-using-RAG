import type { Role } from '@/types'

export interface DemoAccount {
  role: Role
  email: string
  password: string
}

/** Local development seeded credentials (scripts/seed_demo_accounts.py); do not bypass server auth. */
export const demoAccounts: readonly DemoAccount[] = [
  {
    role: 'admin',
    email: 'admin@university.edu.vn',
    password: 'admin-demo-local-2026',
  },
  {
    role: 'user',
    email: 'user@university.edu.vn',
    password: 'user-demo-local-2026',
  },
]