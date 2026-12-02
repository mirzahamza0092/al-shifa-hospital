'use client'

import { useEffect, useState } from 'react'
import { notifyApplicationsChanged } from '@/hooks/admin/useUnreadApplicationCount'
import {
  DEFAULT_APPLICATION_FILTERS,
  type ApplicationFilters,
  type ApplicationItem,
} from '@/services/applicationService'

export function useApplications() {
  const [filters, setFilters] = useState<ApplicationFilters>(DEFAULT_APPLICATION_FILTERS)
  const [searchInput, setSearchInput] = useState('')
  const [items, setItems] = useState<ApplicationItem[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => {
      const value = searchInput.trim()
      setFilters((prev) => (prev.search === value ? prev : { ...prev, search: value, page: 1 }))
    }, 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError('')
      try {
        const params = new URLSearchParams({
          read: filters.read,
          page: String(filters.page),
        })
        if (filters.search) params.set('search', filters.search)

        const res = await fetch(`/api/admin/applications?${params}`, {
          signal: controller.signal,
          cache: 'no-store',
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Failed to load applications')

        setItems(data.items)
        setTotal(data.total)
        setTotalPages(data.totalPages)
        if (data.page !== filters.page) setFilters((prev) => ({ ...prev, page: data.page }))
      } catch (err) {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Failed to load applications')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [filters, reloadKey])

  function refresh() {
    setReloadKey((key) => key + 1)
  }

  function setRead(read: ApplicationFilters['read']) {
    setFilters((prev) => ({ ...prev, read, page: 1 }))
  }

  function setPage(page: number) {
    setFilters((prev) => ({ ...prev, page }))
  }

  async function setItemRead(item: ApplicationItem, isRead: boolean) {
    try {
      const res = await fetch(`/api/admin/applications/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_read: isRead }),
      })
      if (!res.ok) return false
    } catch {
      return false
    }
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, is_read: isRead } : i)))
    notifyApplicationsChanged()
    return true
  }

  async function markAllRead() {
    try {
      const res = await fetch('/api/admin/applications/mark-all-read', { method: 'POST' })
      if (!res.ok) return false
    } catch {
      return false
    }
    refresh()
    notifyApplicationsChanged()
    return true
  }

  async function remove(item: ApplicationItem) {
    try {
      const res = await fetch(`/api/admin/applications/${item.id}`, { method: 'DELETE' })
      if (!res.ok) return false
    } catch {
      return false
    }
    refresh()
    notifyApplicationsChanged()
    return true
  }

  return {
    filters,
    searchInput,
    setSearchInput,
    items,
    total,
    totalPages,
    loading,
    error,
    refresh,
    setRead,
    setPage,
    setItemRead,
    markAllRead,
    remove,
  }
}