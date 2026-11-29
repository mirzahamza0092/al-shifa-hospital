import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { getDoctorPhotoDir } from '@/lib/uploadDir'

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
}

export async function uploadDoctorPhoto(file: File): Promise<string> {
  const ext = EXTENSIONS[file.type]
  if (!ext) throw new Error('Unsupported image type')

  const fileName = `${crypto.randomUUID()}.${ext}`
  const folder = getDoctorPhotoDir()

  await mkdir(folder, { recursive: true })
  await writeFile(
    path.join(/* turbopackIgnore: true */ folder, fileName),
    Buffer.from(await file.arrayBuffer())
  )

  return `/uploads/doctor-photos/${fileName}`
}
