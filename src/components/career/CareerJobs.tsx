'use client'

import { useEffect, useState } from 'react'
import { Briefcase, CalendarDays, Mail, Phone, User, X } from 'lucide-react'
import FormField, { fieldInputClass, fieldTextareaClass } from '@/components/feedback/FormField'
import { formatFeedbackDate } from '@/services/adminFeedbackService'

type PublicJob = {
  id: string
  title: string
  category: string | null
  description: string | null
  start_date: string
  end_date: string
}

const MAX_CV = 2 * 1024 * 1024

function ApplyModal({ job, onClose }: { job: PublicJob; onClose: () => void }) {
  const [values, setValues] = useState({ applicant_name: '', phone: '', email: '', message: '' })
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!file) return setError('Please attach your CV')
    if (file.size > MAX_CV) return setError('CV must be smaller than 2MB')

    const body = new FormData()
    body.set('job_id', job.id)
    body.set('applicant_name', values.applicant_name)
    body.set('phone', values.phone)
    body.set('email', values.email)
    body.set('message', values.message)
    body.set('cv', file)

    setLoading(true)
    try {
      const res = await fetch('/api/careers/apply', { method: 'POST', body })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not submit. Please try again.')
      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div onClick={onClose} className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 p-4">
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Apply for</p>
            <h3 className="text-xl font-bold text-[#00507c]">{job.title}</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
            <X size={20} />
          </button>
        </div>

        {success ? (
          <div className="mt-6">
            <p className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
              Thank you! Your application has been submitted. We will contact you on your phone number.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 w-full rounded-lg bg-[#00507c] py-3 font-semibold text-white hover:bg-blue-900"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
            <FormField label="Full Name" required icon={<User size={18} />}>
              <input
                className={fieldInputClass}
                placeholder="Enter your name"
                value={values.applicant_name}
                onChange={(e) => setValues({ ...values, applicant_name: e.target.value })}
              />
            </FormField>
            <FormField label="Phone Number" required icon={<Phone size={18} />}>
              <input
                className={fieldInputClass}
                placeholder="03XXXXXXXXX"
                inputMode="tel"
                value={values.phone}
                onChange={(e) => setValues({ ...values, phone: e.target.value })}
              />
            </FormField>
            <FormField label="Email" required icon={<Mail size={18} />}>
              <input
                className={fieldInputClass}
                placeholder="Enter your email"
                type="email"
                value={values.email}
                onChange={(e) => setValues({ ...values, email: e.target.value })}
              />
            </FormField>
            <FormField label="Message (optional)">
              <textarea
                className={fieldTextareaClass}
                placeholder="Tell us a little about yourself..."
                maxLength={1000}
                value={values.message}
                onChange={(e) => setValues({ ...values, message: e.target.value })}
              />
            </FormField>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                CV (PDF, DOC or DOCX, max 2MB) <span className="text-red-500">*</span>
              </label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#00507c] file:px-3 file:py-1.5 file:text-white"
              />
            </div>

            {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-amber-500 py-3.5 font-semibold text-white transition-colors hover:bg-amber-600 disabled:opacity-60"
            >
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default function CareerJobs() {
  const [jobs, setJobs] = useState<PublicJob[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [applying, setApplying] = useState<PublicJob | null>(null)

  useEffect(() => {
    fetch('/api/jobs', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setJobs(data.jobs || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-center text-slate-500">Loading jobs...</p>
  if (error) return <p className="text-center text-red-600">Could not load jobs. Please try again later.</p>
  if (jobs.length === 0) {
    return <p className="text-center text-slate-500">There are no open positions right now. Please check back soon.</p>
  }

  return (
    <>
      <div className="mx-auto grid max-w-[1000px] grid-cols-1 gap-6 md:grid-cols-2">
        {jobs.map((job) => (
          <div key={job.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00507c] text-white">
                <Briefcase size={20} />
              </span>
              <div>
                <h3 className="text-lg font-bold text-[#00507c]">{job.title}</h3>
                {job.category && <p className="text-sm text-slate-500">{job.category}</p>}
              </div>
            </div>

            {job.description && (
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{job.description}</p>
            )}

            <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-amber-600">
              <CalendarDays size={14} />
              Last date to apply: {formatFeedbackDate(job.end_date)}
            </p>

            <button
              type="button"
              onClick={() => setApplying(job)}
              className="mt-5 rounded-lg bg-amber-500 py-3 font-semibold text-white transition-colors hover:bg-amber-600"
            >
              Apply Now
            </button>
          </div>
        ))}
      </div>

      {applying && <ApplyModal job={applying} onClose={() => setApplying(null)} />}
    </>
  )
}