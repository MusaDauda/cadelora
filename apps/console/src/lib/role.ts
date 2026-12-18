import { useAuth } from '@clerk/clerk-react'

export function useRole() {
  const auth = useAuth() as ReturnType<typeof useAuth> & { orgRole?: string }
  const raw = (auth.orgRole || '').replace(/^org:/, '')
  const role = raw === 'member' ? 'developer' : raw
  return {
    role,
    isAdmin: role === 'owner' || role === 'admin',
    isOperator: role === 'owner' || role === 'admin' || role === 'operator',
    canOperate: role === 'owner' || role === 'admin' || role === 'developer' || role === 'operator',
    canBill: role === 'owner' || role === 'admin' || role === 'billing',
  }
}
