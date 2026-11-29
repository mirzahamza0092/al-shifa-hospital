import { createClient } from '@supabase/supabase-js'
import mysql from 'mysql2'
import { mkdir, writeFile } from 'node:fs/promises'

const TABLES = [
  'departments', 'doctors', 'doctor_schedules', 'doctor_leaves', 'appointments',
  'complaints', 'compliments', 'suggestions', 'jobs', 'blogs', 'gallery_images',
  'testimonials', 'management_team', 'faqs', 'site_settings', 'admins',
]
const BUCKET = 'doctor-photos'
const OUT = 'migration-output'
const OLD_PHOTO_URL = /^https?:\/\/[^/]+\/storage\/v1\/object\/public\/doctor-photos\//
const TIMESTAMP = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}:\d{2})(\.\d+)?(Z|[+-]\d{2}:\d{2})$/

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
})

function convert(column, value) {
  if (typeof value !== 'string') return value
  if (column === 'created_at') {
    const match = value.match(TIMESTAMP)
    if (!match) throw new Error(`Unknown date format: ${value}`)
    const [, date, time, fraction = '', zone] = match
    const utc = new Date(`${date}T${time}${zone}`).toISOString().slice(0, 19).replace('T', ' ')
    return utc + fraction
  }
  if (/(_url|_image)$/.test(column)) {
    return value.replace(OLD_PHOTO_URL, '/uploads/doctor-photos/')
  }
  return value
}

async function readAll(table) {
  const rows = []
  for (;;) {
    const { data, error, count } = await supabase
      .from(table)
      .select('*', { count: 'exact' })
      .order('id')
      .range(rows.length, rows.length + 499)
    if (error) throw new Error(`${table}: ${error.message}`)
    rows.push(...data)
    if (rows.length >= count) return rows
    if (data.length === 0) throw new Error(`${table}: Did not receive the complete data.`)
  }
}

await mkdir(`${OUT}/doctor-photos`, { recursive: true })

const sql = [
  '-- Warning: This import removes the existing data from these tables and inserts new data.',
  'SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;',
  "SET time_zone = '+00:00';",
  'START TRANSACTION;',
  ...[...TABLES].reverse().map((table) => `DELETE FROM \`${table}\`;`),
]

for (const table of TABLES) {
  const rows = await readAll(table)
  for (const row of rows) {
    const columns = Object.keys(row)
    const names = columns.map((c) => mysql.escapeId(c)).join(', ')
    const values = columns.map((c) => mysql.escape(convert(c, row[c]))).join(', ')
    sql.push(`INSERT INTO \`${table}\` (${names}) VALUES (${values});`)
  }
  console.log(`${table}: ${rows.length} rows`)
}

sql.push('COMMIT;', '')
await writeFile(`${OUT}/data.sql`, sql.join('\n'), 'utf8')

const bucket = supabase.storage.from(BUCKET)
let photos = 0
for (let offset = 0; ; offset += 100) {
  const { data, error } = await bucket.list('', { limit: 100, offset })
  if (error) throw error
  for (const file of data) {
    if (!file.id) {
      console.warn(`Folder found, but it was not copied: ${file.name}`)
      continue
    }
    if (file.name.startsWith('.')) continue
    const { data: blob, error: downloadError } = await bucket.download(file.name)
    if (downloadError) throw downloadError
    await writeFile(`${OUT}/doctor-photos/${file.name}`, Buffer.from(await blob.arrayBuffer()))
    photos++
  }
  if (data.length < 100) break
}
console.log(`photos: ${photos}`)

const { data: buckets } = await supabase.storage.listBuckets()
const others = (buckets ?? []).filter((b) => b.name !== BUCKET).map((b) => b.name)
if (others.length) console.warn(`These are the real deal; they aren't copies: ${others.join(', ')}`)

console.log(`Done. View folders: ${OUT}`)
