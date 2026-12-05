import { db } from './supabaseClient'
import type { RoleName } from '../types/Roles.types'
import type { Profile } from './auth.service'

export type { Profile }

export async function getProfiles(): Promise<Profile[]> {
  const { data, error } = await db()
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Profile[]
}

export async function updateProfileRole(id: string, role: RoleName): Promise<void> {
  const { error } = await db()
    .from('profiles')
    .update({ role })
    .eq('id', id)
  if (error) throw error
}

export async function deleteProfile(id: string): Promise<void> {
  const { error } = await db().rpc('fn_admin_delete_user', { target_id: id })
  if (error) throw error
}

export interface RoleActivityLogEntry {
  id: string
  changed_by: string | null
  changed_by_name: string | null
  target_user: string | null
  target_user_name: string | null
  field: string
  from_value: string
  to_value: string
  changed_at: string
}

export async function getRoleActivityLog(): Promise<RoleActivityLogEntry[]> {
  const { data, error } = await db()
    .from('role_activity_log')
    .select(`
      id,
      changed_by,
      target_user,
      field,
      from_value,
      to_value,
      changed_at,
      changer:profiles!role_activity_log_changed_by_fkey(name, surname),
      target:profiles!role_activity_log_target_user_fkey(name, surname)
    `)
    .order('changed_at', { ascending: false })
  if (error) throw error

  return (data ?? []).map((row: Record<string, unknown>) => {
    const changer = row.changer as { name: string; surname: string } | null
    const target = row.target as { name: string; surname: string } | null
    return {
      id: row.id as string,
      changed_by: row.changed_by as string | null,
      changed_by_name: changer ? `${changer.name} ${changer.surname}`.trim() : null,
      target_user: row.target_user as string | null,
      target_user_name: target ? `${target.name} ${target.surname}`.trim() : null,
      field: row.field as string,
      from_value: row.from_value as string,
      to_value: row.to_value as string,
      changed_at: row.changed_at as string,
    }
  })
}

/** Create a new user via SECURITY DEFINER function (no session hijack). */
export async function createUserWithRole(
  email: string,
  password: string,
  name: string,
  role: RoleName
): Promise<string> {
  const { data, error } = await db().rpc('fn_admin_create_user', {
    user_email: email,
    user_password: password,
    user_name: name,
    user_role: role,
  })
  if (error) throw error
  return data as string
}

/** Generic activity logger — reuses role_activity_log table. */
export async function logActivity(
  changedBy: string,
  targetUser: string | null,
  field: string,
  fromValue: string,
  toValue: string
): Promise<void> {
  const { error } = await db().from('role_activity_log').insert({
    changed_by: changedBy,
    target_user: targetUser,
    field,
    from_value: fromValue,
    to_value: toValue,
  })
  if (error) throw error
}

/** Admin: set a user's password via edge function. */
export async function setUserPassword(targetId: string, newPassword: string): Promise<void> {
  const { data: { session } } = await db().auth.getSession()
  if (!session) throw new Error('Not authenticated')

  const res = await db().functions.invoke('admin-users', {
    body: { action: 'set_password', user_id: targetId, password: newPassword },
  })
  if (res.error) throw new Error(res.error.message)
  if (res.data && !res.data.success) throw new Error(res.data.error || 'Failed to set password')
}

/** Convenience alias kept for backwards compat with existing call sites. */
export const logRoleChange = logActivity
