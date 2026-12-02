'use client'

import type { Job } from '@/hooks/admin/useJobs'
import { formatFeedbackDate } from '@/services/adminFeedbackService'
import { secondaryBtn } from './adminStyles'

type Props = {
  jobs: Job[]
  onEdit: (job: Job) => void
  onDelete: (job: Job) => void
}

function statusOf(job: Job) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' })
  if (job.end_date < today) return { label: 'Expired', cls: 'bg-slate-100 text-slate-600 border-slate-200' }
  if (job.start_date > today) return { label: 'Upcoming', cls: 'bg-amber-50 text-amber-700 border-amber-200' }
  return { label: 'Live', cls: 'bg-green-50 text-green-700 border-green-200' }
}

export default function JobList({ jobs, onEdit, onDelete }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow">
      <table className="w-full text-sm">
        <thead className="bg-slate-100 text-left">
          <tr>
            <th className="p-3">Title</th>
            <th className="p-3">Category</th>
            <th className="p-3">Show from</th>
            <th className="p-3">Last date</th>
            <th className="p-3">Status</th>
            <th className="p-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => {
            const status = statusOf(job)
            return (
              <tr key={job.id} className="border-t">
                <td className="p-3 font-semibold">{job.title}</td>
                <td className="p-3">{job.category || '—'}</td>
                <td className="whitespace-nowrap p-3">{formatFeedbackDate(job.start_date)}</td>
                <td className="whitespace-nowrap p-3">{formatFeedbackDate(job.end_date)}</td>
                <td className="p-3">
                  <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${status.cls}`}>
                    {status.label}
                  </span>
                </td>
                <td className="flex gap-2 p-3">
                  <button onClick={() => onEdit(job)} className={secondaryBtn}>Edit</button>
                  <button
                    onClick={() => onDelete(job)}
                    className="rounded-lg border border-red-300 px-4 py-2 text-sm text-red-600"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            )
          })}
          {jobs.length === 0 && (
            <tr>
              <td className="p-3 text-slate-500" colSpan={6}>No jobs posted yet</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}