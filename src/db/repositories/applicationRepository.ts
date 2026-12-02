import { execute, query } from '@/db/mysqlClient'
import { insertRow } from '@/db/sqlHelpers'
import {
  APPLICATION_PAGE_SIZE,
  type ApplicationFilters,
  type ApplicationItem,
} from '@/services/applicationService'

const LIST_COLUMNS =
  'id, job_id, job_title, applicant_name, phone, email, message, cv_name, is_read, created_at'

export type NewApplication = {
  job_id: string
  job_title: string
  applicant_name: string
  phone: string
  email: string
  message: string | null
  cv_name: string
  cv_mime: string
  cv_data: Buffer
}

const INSERT_COLUMNS = [
  'job_id', 'job_title', 'applicant_name', 'phone', 'email',
  'message', 'cv_name', 'cv_mime', 'cv_data',
]

export async function createApplication(data: NewApplication) {
  await insertRow('job_applications', data, INSERT_COLUMNS)
  return true
}

function buildWhere(filters: ApplicationFilters) {
  const conditions: string[] = []
  const values: unknown[] = []

  if (filters.read === 'unread') conditions.push('is_read = 0')
  if (filters.read === 'read') conditions.push('is_read = 1')
  if (filters.search) {
    const term = `%${filters.search}%`
    conditions.push(
      '(applicant_name LIKE ? OR phone LIKE ? OR email LIKE ? OR job_title LIKE ?)'
    )
    values.push(term, term, term, term)
  }

  const sql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  return { sql, values }
}

export async function getApplicationsPage(filters: ApplicationFilters) {
  const where = buildWhere(filters)
  const [count] = await query<{ total: number }>(
    `SELECT COUNT(*) AS total FROM job_applications ${where.sql}`,
    where.values
  )
  const total = Number(count.total)
  const totalPages = Math.max(1, Math.ceil(total / APPLICATION_PAGE_SIZE))
  const page = filters.page > totalPages ? 1 : filters.page

  const rows = await query<ApplicationItem>(
    `SELECT ${LIST_COLUMNS} FROM job_applications ${where.sql}
     ORDER BY is_read ASC, created_at DESC, id ASC
     LIMIT ? OFFSET ?`,
    [...where.values, APPLICATION_PAGE_SIZE, (page - 1) * APPLICATION_PAGE_SIZE]
  )

  const items = rows.map((row) => ({ ...row, is_read: Boolean(row.is_read) }))
  return { items, total, page, pageSize: APPLICATION_PAGE_SIZE, totalPages }
}

export async function getUnreadApplicationCount() {
  const [row] = await query<{ total: number }>(
    'SELECT COUNT(*) AS total FROM job_applications WHERE is_read = 0'
  )
  return Number(row.total)
}

export async function setApplicationRead(id: string, isRead: boolean) {
  await execute('UPDATE job_applications SET is_read = ? WHERE id = ?', [isRead, id])
  return true
}

export async function markAllApplicationsRead() {
  await execute('UPDATE job_applications SET is_read = 1 WHERE is_read = 0')
  return true
}

export async function deleteApplication(id: string) {
  await execute('DELETE FROM job_applications WHERE id = ?', [id])
  return true
}

export async function getApplicationCv(id: string) {
  const rows = await query<{ cv_name: string; cv_mime: string; cv_data: Buffer }>(
    'SELECT cv_name, cv_mime, cv_data FROM job_applications WHERE id = ? LIMIT 1',
    [id]
  )
  return rows[0] ?? null
}
export async function hasApplied(jobId: string, email: string) {
  const rows = await query<{ id: string }>(
    'SELECT id FROM job_applications WHERE job_id = ? AND email = ? LIMIT 1',
    [jobId, email]
  )
  return rows.length > 0
}