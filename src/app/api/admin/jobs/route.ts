import { NextRequest, NextResponse } from 'next/server'
import { createJob, getAllJobs } from '@/db/repositories/jobRepository'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { parseJobInput } from '@/services/jobService'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  try {
    return NextResponse.json({ jobs: await getAllJobs() })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  try {
    const parsed = parseJobInput(await request.json().catch(() => ({})))
    if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 })

    const id = await createJob(parsed.value)
    return NextResponse.json({ id }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create job' }, { status: 500 })
  }
}