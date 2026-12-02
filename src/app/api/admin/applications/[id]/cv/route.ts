import { NextRequest, NextResponse } from 'next/server'
import { getApplicationCv } from '@/db/repositories/applicationRepository'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { isValidId } from '@/services/applicationService'

export const runtime = 'nodejs'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(request: NextRequest, { params }: Ctx) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  try {
    const { id } = await params
    if (!isValidId(id)) return new NextResponse('Invalid request', { status: 400 })

    const cv = await getApplicationCv(id)
    if (!cv) return new NextResponse('Not found', { status: 404 })

    const safeName = cv.cv_name.replace(/[^A-Za-z0-9._-]/g, '_')
    return new NextResponse(new Uint8Array(cv.cv_data), {
      headers: {
        'Content-Type': cv.cv_mime,
        'Content-Disposition': `attachment; filename="${safeName}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return new NextResponse('Error', { status: 500 })
  }
}