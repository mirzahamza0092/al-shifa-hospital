import { query } from '@/db/mysqlClient'

export type Admin = {
  id: string
  name: string
  email: string
  password_hash: string
  role: string
}

export async function getAdminByEmail(email: string) {
  const [admin] = await query<Admin>('SELECT * FROM admins WHERE email = ? LIMIT 1', [email])
  return admin ?? null
}
