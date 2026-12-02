import { NextRequest, NextResponse } from 'next/server'
import { markAllApplicationsRead } from '@/db/repositories/applicationRepository'
import { requireAdmin } from '@/lib/auth/requireAdmin'

export async function POST(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  try {
    await markAllApplicationsRead()
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to mark as read' }, { status: 500 })
  }
}