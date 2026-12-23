/**
 * 使用服务端密钥创建 Dashboard 查看账号和 Admin 账号，并写入 staff_roles。
 * 需要在本地环境变量中提供：
 *   VITE_SUPABASE_URL
 *   SUPABASE_SECRET_KEY
 *   DASHBOARD_PASSWORD
 *   ADMIN_PASSWORD
 *   VITE_DASHBOARD_EMAIL
 *   VITE_ADMIN_EMAIL
 *
 * 该脚本不会把密码写入前端代码。
 */
import { createClient } from '@supabase/supabase-js'

const url = process.env.VITE_SUPABASE_URL
const secret = process.env.SUPABASE_SECRET_KEY
const dashboardEmail = process.env.VITE_DASHBOARD_EMAIL
const adminEmail = process.env.VITE_ADMIN_EMAIL
const dashboardPassword = process.env.DASHBOARD_PASSWORD
const adminPassword = process.env.ADMIN_PASSWORD

if (!url || !secret || !dashboardEmail || !adminEmail || !dashboardPassword || !adminPassword) {
  console.error('缺少初始化环境变量。请提供 SUPABASE_SECRET_KEY、DASHBOARD_PASSWORD、ADMIN_PASSWORD 以及邮箱配置。')
  process.exit(1)
}

const admin = createClient(url, secret, {
  auth: { persistSession: false, autoRefreshToken: false },
})

async function ensureUser(email, password) {
  const created = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (created.data.user) return created.data.user

  const listed = await admin.auth.admin.listUsers({ page: 1, perPage: 200 })
  if (listed.error) throw listed.error
  const existing = listed.data.users.find((user) => user.email === email)
  if (!existing) {
    throw created.error ?? new Error(`无法创建或找到用户 ${email}`)
  }

  const updated = await admin.auth.admin.updateUserById(existing.id, {
    password,
    email_confirm: true,
  })
  if (updated.error) throw updated.error
  return updated.data.user
}

const viewer = await ensureUser(dashboardEmail, dashboardPassword)
const adminUser = await ensureUser(adminEmail, adminPassword)

const { error } = await admin.from('staff_roles').upsert(
  [
    { user_id: viewer.id, role: 'viewer' },
    { user_id: adminUser.id, role: 'admin' },
  ],
  { onConflict: 'user_id' },
)

if (error) throw error

console.log('已创建或更新 Dashboard 查看账号与 Admin 账号，并写入 staff_roles。')
