import { execute, query } from '@/db/mysqlClient'
import { insertRow, updateRow } from '@/db/sqlHelpers'
import type { JobInput } from '@/services/jobService'

export type Job = {
  id: string
  title: string
  category: string | null
  description: string | null
  start_date: string
  end_date: string
  created_at: string
}

const COLUMNS = ['title', 'category', 'description', 'start_date', 'end_date']

export function todayInPakistan() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' })
}

export async function getAllJobs() {
  return query<Job>('SELECT * FROM jobs ORDER BY created_at DESC')
}

export async function getActiveJobs() {
  const today = todayInPakistan()
  return query<Job>(
    `SELECT id, title, category, description, start_date, end_date
     FROM jobs WHERE start_date <= ? AND end_date >= ? ORDER BY end_date ASC`,
    [today, today]
  )
}

export async function getActiveJobById(id: string) {
  const today = todayInPakistan()
  const rows = await query<Job>(
    'SELECT * FROM jobs WHERE id = ? AND start_date <= ? AND end_date >= ? LIMIT 1',
    [id, today, today]
  )
  return rows[0] ?? null
}

export async function createJob(input: JobInput) {
  return insertRow('jobs', input, COLUMNS)
}

export async function updateJob(id: string, input: JobInput) {
  await updateRow('jobs', id, input, COLUMNS)
  return true
}

export async function deleteJob(id: string) {
  await execute('DELETE FROM jobs WHERE id = ?', [id])
  return true
}