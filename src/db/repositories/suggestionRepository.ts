import { insertRow } from '@/db/sqlHelpers'

export type Suggestion = {
  patient_name: string
  contact_number: string
  location: string
  message: string
}

const COLUMNS = ['patient_name', 'contact_number', 'location', 'message']

export async function createSuggestion(suggestion: Suggestion) {
  await insertRow('suggestions', suggestion, COLUMNS)
  return true
}
