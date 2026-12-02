import { execute, query } from '@/db/mysqlClient'
import {
  FEEDBACK_PAGE_SIZE,
  FEEDBACK_TYPES,
  type ComplaintStatus,
  type FeedbackFilters,
  type FeedbackItem,
  type FeedbackType,
  type UnreadCounts,
} from '@/services/adminFeedbackService'

const TABLES: Record<FeedbackType, string> = {
  complaint: 'complaints',
  compliment: 'compliments',
  suggestion: 'suggestions',
  contact: 'contact_messages',
}

const PK_OFFSET = '+05:00'

function toUtc(localDateTime: string) {
  return new Date(`${localDateTime}${PK_OFFSET}`).toISOString().replace('T', ' ').replace('Z', '')
}

function buildWhere(filters: FeedbackFilters) {
  const conditions: string[] = []
  const values: unknown[] = []
  const add = (condition: string, ...params: unknown[]) => {
    conditions.push(condition)
    values.push(...params)
  }

  if (filters.type !== 'all') add('type = ?', filters.type)
  if (filters.read === 'unread') add('is_read = 0')
  if (filters.read === 'read') add('is_read = 1')
  if (filters.status !== 'all') add('status = ?', filters.status)
  if (filters.dateFrom) add('created_at >= ?', toUtc(`${filters.dateFrom}T00:00:00`))
  if (filters.dateTo) add('created_at <= ?', toUtc(`${filters.dateTo}T23:59:59.999`))
  if (filters.search) {
    const term = `%${filters.search}%`
    add(
      '(patient_name LIKE ? OR contact_number LIKE ? OR mr_number LIKE ? OR email LIKE ?)',
      term,
      term,
      term,
      term
    )
  }

  const sql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  return { sql, values }
}

export async function getFeedbackPage(filters: FeedbackFilters) {
  const where = buildWhere(filters)
  const [count] = await query<{ total: number }>(
    `SELECT COUNT(*) AS total FROM feedback_all ${where.sql}`,
    where.values
  )
  const total = Number(count.total)
  const totalPages = Math.max(1, Math.ceil(total / FEEDBACK_PAGE_SIZE))
  const page = filters.page > totalPages ? 1 : filters.page

  const rows = await query<FeedbackItem>(
    `SELECT * FROM feedback_all ${where.sql}
     ORDER BY is_read ASC, created_at DESC, id ASC
     LIMIT ? OFFSET ?`,
    [...where.values, FEEDBACK_PAGE_SIZE, (page - 1) * FEEDBACK_PAGE_SIZE]
  )

  const items = rows.map((row) => ({ ...row, is_read: Boolean(row.is_read) }))

  return { items, total, page, pageSize: FEEDBACK_PAGE_SIZE, totalPages }
}

export async function getUnreadCounts(): Promise<UnreadCounts> {
  const rows = await query<{ type: FeedbackType; total: number }>(
    'SELECT type, COUNT(*) AS total FROM feedback_all WHERE is_read = 0 GROUP BY type'
  )
  const counts = { complaint: 0, compliment: 0, suggestion: 0, contact: 0 }
  rows.forEach((row) => {
    counts[row.type] = Number(row.total)
  })

  return {
    ...counts,
    total: counts.complaint + counts.compliment + counts.suggestion + counts.contact,
  }
}

export async function updateFeedbackRead(type: FeedbackType, id: string, isRead: boolean) {
  await execute(`UPDATE ${TABLES[type]} SET is_read = ? WHERE id = ?`, [isRead, id])
  return true
}

export async function updateComplaintStatus(id: string, status: ComplaintStatus) {
  await execute('UPDATE complaints SET status = ? WHERE id = ?', [status, id])
  return true
}

export async function markAllFeedbackRead(type?: FeedbackType) {
  const types = type ? [type] : [...FEEDBACK_TYPES]
  await Promise.all(
    types.map((t) => execute(`UPDATE ${TABLES[t]} SET is_read = 1 WHERE is_read = 0`))
  )
  return true
}