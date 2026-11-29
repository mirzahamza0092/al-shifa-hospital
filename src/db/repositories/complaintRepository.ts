import { insertRow } from '@/db/sqlHelpers'

export type Complaint = {
  patient_name: string
  contact_number: string
  mr_number: string | null
  complaint_type: string
  complaint_date: string
  message: string
}

const COLUMNS = ['patient_name', 'contact_number', 'mr_number', 'complaint_type', 'complaint_date', 'message']

export async function createComplaint(complaint: Complaint) {
  await insertRow('complaints', complaint, COLUMNS)
  return true
}
