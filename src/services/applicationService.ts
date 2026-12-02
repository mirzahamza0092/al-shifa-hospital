export const APPLICATION_PAGE_SIZE = 50
export const MAX_CV_SIZE = 2 * 1024 * 1024

export type ReadFilter = 'all' | 'unread' | 'read'

export type ApplicationItem = {
  id: string
  job_id: string | null
  job_title: string
  applicant_name: string
  phone: string
  email: string
  message: string | null
  cv_name: string
  is_read: boolean
  created_at: string
}

export type ApplicationFilters = {
  read: ReadFilter
  search: string
  page: number
}

export const DEFAULT_APPLICATION_FILTERS: ApplicationFilters = {
  read: 'all',
  search: '',
  page: 1,
}

export type ApplicantFields = {
  job_id: string
  applicant_name: string
  phone: string
  email: string
  message: string
}

export function isValidId(value: string): boolean {
  return /^[0-9a-fA-F-]{36}$/.test(value)
}

function cleanSearch(value: string | null): string {
  return (value ?? '')
    .replace(/[%,()*\\"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 50)
}

export function parseApplicationFilters(params: URLSearchParams): ApplicationFilters {
  const readParam = params.get('read')
  const pageParam = Number.parseInt(params.get('page') ?? '1', 10)
  return {
    read: readParam === 'unread' || readParam === 'read' ? readParam : 'all',
    search: cleanSearch(params.get('search')),
    page: Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1,
  }
}

export function validateApplicantFields(fields: ApplicantFields): string | null {
  if (!isValidId(fields.job_id)) return 'Invalid job'
  if (!fields.applicant_name) return 'Name is required'
  if (fields.applicant_name.length > 100) return 'Name is too long'

  const digits = fields.phone.replace(/\D/g, '')
  const phoneOk = /^[0-9+\-\s()]+$/.test(fields.phone) && digits.length >= 10 && digits.length <= 13
  if (!phoneOk) return 'Please enter a valid phone number'

  if (fields.email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    return 'Please enter a valid email'
  }
  if (fields.message.length > 1000) return 'Message must be 1000 characters or less'
  return null
}

export function detectCv(buffer: Buffer, fileName: string): { mime: string } | null {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? ''
  const isPdf = buffer.subarray(0, 4).toString('latin1') === '%PDF'
  const isZip = buffer[0] === 0x50 && buffer[1] === 0x4b
  const isOle = buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0

  if (ext === 'pdf' && isPdf) return { mime: 'application/pdf' }
  if (ext === 'docx' && isZip) {
    return { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }
  }
  if (ext === 'doc' && isOle) return { mime: 'application/msword' }
  return null
}