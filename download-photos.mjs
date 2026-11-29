import { createClient } from '@supabase/supabase-js'
import { mkdir, writeFile } from 'node:fs/promises'

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY)
const bucket = supabase.storage.from('doctor-photos')
await mkdir('photo-backup', { recursive: true })

for (let offset = 0; ; offset += 100) {
  const { data, error } = await bucket.list('', { limit: 100, offset })
  if (error) throw error
  for (const file of data) {
    if (!file.id) continue // folder skip
    const { data: blob, error: err } = await bucket.download(file.name)
    if (err) throw err
    await writeFile(`photo-backup/${file.name}`, Buffer.from(await blob.arrayBuffer()))
    console.log('Saved', file.name)
  }
  if (data.length < 100) break
}