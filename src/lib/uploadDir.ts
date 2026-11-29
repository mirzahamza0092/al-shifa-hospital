import path from 'node:path'

export function getDoctorPhotoDir() {
  const root = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads')
  return path.join(/* turbopackIgnore: true */ root, 'doctor-photos')
}
