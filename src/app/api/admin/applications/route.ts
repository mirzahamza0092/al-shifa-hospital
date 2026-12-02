import { NextRequest, NextResponse } from 'next/server'
import { getApplicationsPage } from '@/db/repositories/applicationRepository'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { parseApplicationFilters } from '@/services/applicationService'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  try {
    const filters = parseApplicationFilters(request.nextUrl.searchParams)
    return NextResponse.json(await getApplicationsPage(filters))
  } catch {
    return NextResponse.json({ error: 'Failed to load applications' }, { status: 500 })
  }
}