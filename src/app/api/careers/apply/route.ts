import { NextRequest, NextResponse } from 'next/server'
import { createApplication, hasApplied } from '@/db/repositories/applicationRepository'
import { getActiveJobById } from '@/db/repositories/jobRepository'
import {
  MAX_CV_SIZE,
  detectCv,
  validateApplicantFields,
} from '@/services/applicationService'

export const runtime = 'nodejs'

function str(value: FormDataEntryValue | null) {
  return typeof value === 'string' ? value.trim() : ''
}

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData()
    const fields = {
      job_id: str(form.get('job_id')),
      applicant_name: str(form.get('applicant_name')),
      phone: str(form.get('phone')),
      email: str(form.get('email')).toLowerCase(),
      message: str(form.get('message')),
    }

    const error = validateApplicantFields(fields)
    if (error) return NextResponse.json({ error }, { status: 400 })

    const file = form.get('cv')
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'Please attach your CV' }, { status: 400 })
    }
    if (file.size > MAX_CV_SIZE) {
      return NextResponse.json({ error: 'CV must be smaller than 2MB' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const cv = detectCv(buffer, file.name)
    if (!cv) {
      return NextResponse.json({ error: 'CV must be a PDF, DOC or DOCX file' }, { status: 400 })
    }

    const job = await getActiveJobById(fields.job_id)
    if (!job) {
      return NextResponse.json({ error: 'This job is no longer open' }, { status: 400 })
    }
    if (await hasApplied(job.id, fields.email)) {
      return NextResponse.json(
        { error: 'You have already applied for this job with this email.' },
        { status: 409 }
      )
    }
    await createApplication({
      job_id: job.id,
      job_title: job.title,
      applicant_name: fields.applicant_name,
      phone: fields.phone,
      email: fields.email,
      message: fields.message || null,
      cv_name: file.name.slice(0, 200),
      cv_mime: cv.mime,
      cv_data: buffer,
    })

    return NextResponse.json({ success: true }, { status: 201 })
    } catch (err) {
    if ((err as { code?: string })?.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { error: 'You have already applied for this job with this email.' },
        { status: 409 }
      )
    }
    return NextResponse.json({ error: 'Failed to submit application' }, { status: 500 })
  }
}