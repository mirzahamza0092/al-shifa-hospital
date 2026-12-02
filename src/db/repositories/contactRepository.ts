import { insertRow } from '@/db/sqlHelpers'

export type ContactMessage = {
  patient_name: string
  contact_number: string
  email: string
  message: string
}

const COLUMNS = ['patient_name', 'contact_number', 'email', 'message']

export async function createContactMessage(data: ContactMessage) {
  await insertRow('contact_messages', data, COLUMNS)
  return true
}