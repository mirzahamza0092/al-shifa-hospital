import { NextRequest, NextResponse } from 'next/server'
import { deleteJob, updateJob } from '@/db/repositories/jobRepository'
import { requireAdmin } from '@/lib/auth/requireAdmin'
import { isValidId } from '@/services/applicationService'
import { parseJobInput } from '@/services/jobService'

type Ctx = { params: Promise<{ id: string }> }

export async function PUT(request: NextRequest, { params }: Ctx) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  try {
    const { id } = await params
    if (!isValidId(id)) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

    const parsed = parseJobInput(await request.json().catch(() => ({})))
    if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 })

    await updateJob(id, parsed.value)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to update job' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: Ctx) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  try {
    const { id } = await params
    if (!isValidId(id)) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

    await deleteJob(id)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete job' }, { status: 500 })
  }
}