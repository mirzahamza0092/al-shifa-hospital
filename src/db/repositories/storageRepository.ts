import { execute, query } from '@/db/mysqlClient'

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]

export async function uploadDoctorPhoto(file: File): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) throw new Error('Unsupported image type')

  const id = crypto.randomUUID()
  const buffer = Buffer.from(await file.arrayBuffer())

  await execute('INSERT INTO doctor_photos (id, mime_type, data) VALUES (?, ?, ?)', [
    id,
    file.type,
    buffer,
  ])
  return `/api/doctor-photo/${id}`
}

export async function getDoctorPhoto(id: string) {
  const rows = await query<{ mime_type: string; data: Buffer }>(
    'SELECT mime_type, data FROM doctor_photos WHERE id = ? LIMIT 1',
    [id]
  )
  const row = rows[0]
  return row ? { mimeType: row.mime_type, data: row.data } : null
}