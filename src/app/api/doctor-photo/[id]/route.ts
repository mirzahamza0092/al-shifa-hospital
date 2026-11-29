import { NextResponse } from 'next/server'
import { getDoctorPhoto } from '@/db/repositories/storageRepository'

export const runtime = 'nodejs'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: Ctx) {
  const { id } = await params
  if (!/^[0-9a-fA-F-]{36}$/.test(id)) return new NextResponse('Not found', { status: 404 })

  try {
    const photo = await getDoctorPhoto(id)
    if (!photo) return new NextResponse('Not found', { status: 404 })

    return new NextResponse(new Uint8Array(photo.data), {
      headers: {
        'Content-Type': photo.mimeType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return new NextResponse('Error', { status: 500 })
  }
}