import type { StaffRole } from './types'
import { requireSupabase } from './supabase'

export async function signInWithEmail(email: string, password: string) {
  const client = requireSupabase()
  const { data, error } = await client.auth.signInWithPassword({ email, password })
  if (error) {
    if (error.message === 'Invalid login credentials') {
      throw new Error('Invalid login credentials. The viewer/admin account has not been created in Supabase yet, or the password is incorrect.')
    }
    throw error
  }
  return data
}

export async function signOut() {
  const client = requireSupabase()
  const { error } = await client.auth.signOut()
  if (error) throw error
}

export async function getCurrentRole(): Promise<StaffRole | null> {
  const client = requireSupabase()
  const { data: sessionData } = await client.auth.getSession()
  const userId = sessionData.session?.user.id
  if (!userId) return null

  const { data, error } = await client
    .from('staff_roles')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  if (data?.role === 'viewer' || data?.role === 'admin') return data.role
  return null
}

export async function requireRole(allowed: StaffRole[]): Promise<StaffRole> {
  const role = await getCurrentRole()
  if (!role || !allowed.includes(role)) {
    throw new Error('当前账号没有访问权限。')
  }
  return role
}
