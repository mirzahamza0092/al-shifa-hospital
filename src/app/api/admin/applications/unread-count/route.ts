import { NextRequest, NextResponse } from 'next/server'
import { getUnreadApplicationCount } from '@/db/repositories/applicationRepository'
import { requireAdmin } from '@/lib/auth/requireAdmin'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  try {
    return NextResponse.json({ total: await getUnreadApplicationCount() })
  } catch {
    return NextResponse.json({ error: 'Failed to load unread count' }, { status: 500 })
  }
}