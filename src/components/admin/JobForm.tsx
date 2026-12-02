'use client'

import { useEffect, useState } from 'react'
import type { Job, JobInput } from '@/hooks/admin/useJobs'
import { inputClass, primaryBtn, secondaryBtn } from './adminStyles'

const EMPTY: JobInput = { title: '', category: '', description: '', start_date: '', end_date: '' }

type Props = {
  editing: Job | null
  loading: boolean
  onSubmit: (values: JobInput) => Promise<boolean>
  onCancel: () => void
}

export default function JobForm({ editing, loading, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState<JobInput>(EMPTY)

  useEffect(() => {
    setForm(
      editing
        ? {
            title: editing.title,
            category: editing.category || '',
            description: editing.description || '',
            start_date: editing.start_date,
            end_date: editing.end_date,
          }
        : EMPTY
    )
  }, [editing])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const ok = await onSubmit(form)
    if (ok) setForm(EMPTY)
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 flex max-w-xl flex-col gap-3 rounded-xl bg-white p-5 shadow">
      <h2 className="font-semibold text-blue-900">{editing ? 'Edit Job' : 'Post a Job'}</h2>

      <input
        className={inputClass}
        placeholder="Job title (e.g. Staff Nurse)"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
        required
      />
      <input
        className={inputClass}
        placeholder="Category (e.g. Nursing, Admin, Lab)"
        value={form.category}
        onChange={(e) => setForm({ ...form, category: e.target.value })}
      />
      <textarea
        className={`${inputClass} min-h-[120px]`}
        placeholder="Job description, requirements..."
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
          Show from
          <input
            type="date"
            className={inputClass}
            value={form.start_date}
            max={form.end_date || undefined}
            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-500">
          Last date to apply
          <input
            type="date"
            className={inputClass}
            value={form.end_date}
            min={form.start_date || undefined}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
            required
          />
        </label>
      </div>

      <div className="flex gap-2">
        <button type="submit" disabled={loading} className={primaryBtn}>
          {loading ? 'Saving...' : editing ? 'Update' : 'Post Job'}
        </button>
        {editing && (
          <button type="button" onClick={onCancel} className={secondaryBtn}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}