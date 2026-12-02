'use client'

import { useCallback, useEffect, useState } from 'react'

export type Job = {
  id: string
  title: string
  category: string | null
  description: string | null
  start_date: string
  end_date: string
}

export type JobInput = {
  title: string
  category: string
  description: string
  start_date: string
  end_date: string
}

export function useJobs() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(false)

  const fetchAll = useCallback(async () => {
    const res = await fetch('/api/admin/jobs', { cache: 'no-store' })
    const data = await res.json()
    setJobs(data.jobs || [])
  }, [])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  async function save(id: string | null, input: JobInput) {
    setLoading(true)
    const res = await fetch(id ? `/api/admin/jobs/${id}` : '/api/admin/jobs', {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    setLoading(false)
    if (res.ok) {
      await fetchAll()
      return { ok: true, error: '' }
    }
    const data = await res.json().catch(() => ({}))
    return { ok: false, error: (data.error as string) || 'Not saved' }
  }

  async function remove(id: string) {
    const res = await fetch(`/api/admin/jobs/${id}`, { method: 'DELETE' })
    if (res.ok) await fetchAll()
    return res.ok
  }

  return { jobs, loading, save, remove }
}