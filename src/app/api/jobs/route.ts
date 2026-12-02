import { NextResponse } from 'next/server'
import { getActiveJobs } from '@/db/repositories/jobRepository'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const jobs = await getActiveJobs()
    return NextResponse.json({ jobs })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 })
  }
}