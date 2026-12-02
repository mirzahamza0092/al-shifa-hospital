export type JobInput = {
  title: string
  category: string
  description: string
  start_date: string
  end_date: string
}

const DATE = /^\d{4}-\d{2}-\d{2}$/

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

export function parseJobInput(body: unknown): { value: JobInput } | { error: string } {
  const data = (body ?? {}) as Record<string, unknown>
  const value: JobInput = {
    title: text(data.title),
    category: text(data.category),
    description: text(data.description),
    start_date: text(data.start_date),
    end_date: text(data.end_date),
  }

  if (!value.title) return { error: 'Job title is required' }
  if (value.title.length > 150) return { error: 'Job title is too long' }
  if (value.category.length > 100) return { error: 'Category is too long' }
  if (value.description.length > 5000) return { error: 'Description is too long' }
  if (!DATE.test(value.start_date) || !DATE.test(value.end_date)) {
    return { error: 'Start date and end date are required' }
  }
  if (value.end_date < value.start_date) {
    return { error: 'End date cannot be before start date' }
  }
  return { value }
}