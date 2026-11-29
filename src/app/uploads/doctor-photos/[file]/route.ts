import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'
import { getDoctorPhotoDir } from '@/lib/uploadDir'

const TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  jfif: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
}

type Context = { params: Promise<{ file: string }> }

export async function GET(_request: Request, { params }: Context) {
  const { file } = await params
  const type = TYPES[file.split('.').pop()?.toLowerCase() ?? '']

  if (!type || !/^[\w-]+\.\w+$/.test(file)) {
    return new NextResponse('Not found', { status: 404 })
  }

  try {
    const data = await readFile(path.join(/* turbopackIgnore: true */ getDoctorPhotoDir(), file))
    return new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return new NextResponse('Not found', { status: 404 })
  }
}
