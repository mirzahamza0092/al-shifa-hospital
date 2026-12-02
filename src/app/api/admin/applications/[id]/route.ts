import { NextRequest, NextResponse } from 'next/server'
import { deleteApplication, setApplicationRead } from '@/db/repositories/applicationRepository'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { isValidId } from '@/services/applicationService'

type Ctx = { params: Promise<{ id: string }> }

export async function PATCH(request: NextRequest, { params }: Ctx) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  try {
    const { id } = await params
    const body = await request.json().catch(() => ({}))
    if (!isValidId(id) || typeof body?.is_read !== 'boolean') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }
    await setApplicationRead(id, body.is_read)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: Ctx) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  try {
    const { id } = await params
    if (!isValidId(id)) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    await deleteApplication(id)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 })
  }
}