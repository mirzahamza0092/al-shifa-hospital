'use client'

import { useCallback, useEffect, useState } from 'react'

export const APPLICATION_UNREAD_EVENT = 'applications:unread-changed'
const REFRESH_INTERVAL_MS = 60000

export function notifyApplicationsChanged() {
  window.dispatchEvent(new Event(APPLICATION_UNREAD_EVENT))
}

export function useUnreadApplicationCount() {
  const [total, setTotal] = useState(0)

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/applications/unread-count', { cache: 'no-store' })
      if (!res.ok) return
      const data = await res.json()
      setTotal(Number(data.total) || 0)
    } catch {
    }
  }, [])

  useEffect(() => {
    refresh()
    const timer = setInterval(refresh, REFRESH_INTERVAL_MS)
    window.addEventListener(APPLICATION_UNREAD_EVENT, refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener(APPLICATION_UNREAD_EVENT, refresh)
    }
  }, [refresh])

  return { total, refresh }
}