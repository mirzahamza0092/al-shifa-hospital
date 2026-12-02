'use client'

import { useState } from 'react'
import { useJobs, type Job, type JobInput } from '@/hooks/admin/useJobs'
import JobForm from '@/components/admin/JobForm'
import JobList from '@/components/admin/JobList'

export default function JobsPage() {
  const { jobs, loading, save, remove } = useJobs()
  const [editing, setEditing] = useState<Job | null>(null)

  async function handleSubmit(values: JobInput) {
    const result = await save(editing ? editing.id : null, values)
    if (result.ok) setEditing(null)
    else alert(result.error)
    return result.ok
  }

  async function handleDelete(job: Job) {
    if (!confirm(`Delete "${job.title}"? Applications already received will be kept.`)) return
    const ok = await remove(job.id)
    if (!ok) alert('It has not been deleted.')
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-blue-900">Jobs</h1>
      <JobForm
        editing={editing}
        loading={loading}
        onSubmit={handleSubmit}
        onCancel={() => setEditing(null)}
      />
      <JobList jobs={jobs} onEdit={setEditing} onDelete={handleDelete} />
    </div>
  )
}