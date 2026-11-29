import { insertRow } from '@/db/sqlHelpers'

export type Compliment = {
  patient_name: string
  contact_number: string
  location: string
  message: string
}

const COLUMNS = ['patient_name', 'contact_number', 'location', 'message']

export async function createCompliment(compliment: Compliment) {
  await insertRow('compliments', compliment, COLUMNS)
  return true
}
