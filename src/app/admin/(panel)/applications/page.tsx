'use client'

import { useState } from 'react'
import { Download, Mail, Phone, X } from 'lucide-react'
import Pagination from '@/components/admin/Pagination'
import { useApplications } from '@/hooks/admin/useApplications'
import { useUnreadApplicationCount } from '@/hooks/admin/useUnreadApplicationCount'
import {
  APPLICATION_PAGE_SIZE,
  type ApplicationItem,
  type ReadFilter,
} from '@/services/applicationService'
import { formatFeedbackDateTime } from '@/services/adminFeedbackService'

const READ_OPTIONS: { value: ReadFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'read', label: 'Read' },
]

const controlClass =
  'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#00507c]'

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <div className="mt-1 text-sm text-slate-800">{children}</div>
    </div>
  )
}

export default function ApplicationsPage() {
  const list = useApplications()
  const { total: unread } = useUnreadApplicationCount()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = list.items.find((i) => i.id === selectedId) ?? null

  function open(item: ApplicationItem) {
    setSelectedId(item.id)
    if (!item.is_read) list.setItemRead(item, true)
  }

  async function handleMarkAll() {
    if (!confirm('Mark all unread applications as read?')) return
    if (!(await list.markAllRead())) alert('Could not update. Please try again.')
  }

  async function handleDelete(item: ApplicationItem) {
    if (!confirm('Delete this application and its CV? This cannot be undone.')) return
    const ok = await list.remove(item)
    if (ok) setSelectedId(null)
    else alert('Could not delete.')
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-2xl font-bold text-blue-900">Job Applications</h1>
        <p className="text-sm text-slate-500">{list.total} applications</p>
      </div>

      <div className="mb-4 flex flex-col gap-3 rounded-xl bg-white p-4 shadow md:flex-row md:items-center">
        <input
          type="text"
          value={list.searchInput}
          onChange={(e) => list.setSearchInput(e.target.value)}
          placeholder="Search by name, phone, email or job..."
          className={`${controlClass} flex-1`}
        />
        <div className="flex overflow-hidden rounded-lg border border-slate-300">
          {READ_OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              onClick={() => list.setRead(o.value)}
              className={`h-10 px-4 text-sm font-medium transition ${
                list.filters.read === o.value
                  ? 'bg-[#00507c] text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        {unread > 0 && (
          <button
            type="button"
            onClick={handleMarkAll}
            className="h-10 rounded-lg bg-[#00507c] px-4 text-sm font-medium text-white transition hover:bg-blue-900"
          >
            Mark all as read ({unread})
          </button>
        )}
      </div>

      {list.error && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{list.error}</span>
          <button type="button" onClick={list.refresh} className="font-semibold underline">
            Try again
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className={`w-full text-sm transition-opacity ${list.loading && list.items.length > 0 ? 'opacity-50' : ''}`}>
          <thead className="bg-slate-100 text-left">
            <tr>
              {['', 'Applicant', 'Job', 'Phone', 'Email', 'Received', ''].map((c, i) => (
                <th key={i} className="whitespace-nowrap p-3">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.items.map((item) => (
              <tr
                key={item.id}
                onClick={() => open(item)}
                className={`cursor-pointer border-t transition hover:bg-slate-50 ${
                  item.is_read ? '' : 'bg-blue-50/60 font-semibold'
                }`}
              >
                <td className="w-6 p-3">
                  {!item.is_read && <span title="Unread" className="block h-2.5 w-2.5 rounded-full bg-red-500" />}
                </td>
                <td className="whitespace-nowrap p-3">{item.applicant_name}</td>
                <td className="p-3">{item.job_title}</td>
                <td className="whitespace-nowrap p-3">{item.phone}</td>
                <td className="p-3">{item.email}</td>
                <td className="whitespace-nowrap p-3 font-normal text-slate-500">
                  {formatFeedbackDateTime(item.created_at)}
                </td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      open(item)
                    }}
                    className="rounded-lg border border-[#00507c] px-3 py-1.5 text-xs font-semibold text-[#00507c] transition hover:bg-[#00507c] hover:text-white"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
            {list.items.length === 0 && (
              <tr>
                <td className="p-6 text-center text-slate-500" colSpan={7}>
                  {list.loading ? 'Loading...' : 'No applications found'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={list.filters.page}
        totalPages={list.totalPages}
        total={list.total}
        pageSize={APPLICATION_PAGE_SIZE}
        onChange={list.setPage}
      />

      {selected && (
        <div
          onClick={() => setSelectedId(null)}
          className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="max-h-[90vh] w-full max-w-[640px] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Applied for</p>
                <h3 className="text-lg font-bold text-[#00507c]">{selected.job_title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Row label="Name">{selected.applicant_name}</Row>
              <Row label="Phone">
                <a href={`tel:${selected.phone}`} className="inline-flex items-center gap-1.5 text-[#00507c] underline">
                  <Phone size={14} />
                  {selected.phone}
                </a>
              </Row>
              <Row label="Email">
                <a href={`mailto:${selected.email}`} className="inline-flex items-center gap-1.5 text-[#00507c] underline">
                  <Mail size={14} />
                  {selected.email}
                </a>
              </Row>
              <Row label="Received">{formatFeedbackDateTime(selected.created_at)}</Row>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Message</p>
              <p className="mt-1 whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                {selected.message || '—'}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <a
                href={`/api/admin/applications/${selected.id}/cv`}
                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700"
              >
                <Download size={16} />
                Download CV
              </a>
              <button
                type="button"
                onClick={() => list.setItemRead(selected, !selected.is_read)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                {selected.is_read ? 'Mark as unread' : 'Mark as read'}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(selected)}
                className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}