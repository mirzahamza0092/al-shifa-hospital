import { execute } from '@/db/mysqlClient'

function pick(data: object, columns: readonly string[]) {
  const source = data as Record<string, unknown>
  return columns
    .filter((column) => source[column] !== undefined)
    .map((column) => {
      const value = source[column]
      const emptyId = column.endsWith('_id') && value === ''
      return [column, emptyId ? null : value] as const
    })
}

export async function insertRow(table: string, data: object, columns: readonly string[]) {
  const id = crypto.randomUUID()
  const entries = [['id', id] as const, ...pick(data, columns)]
  const names = entries.map(([column]) => `\`${column}\``).join(', ')
  const marks = entries.map(() => '?').join(', ')

  await execute(
    `INSERT INTO \`${table}\` (${names}) VALUES (${marks})`,
    entries.map(([, value]) => value)
  )
  return id
}

export async function updateRow(
  table: string,
  id: string,
  data: object,
  columns: readonly string[]
) {
  const entries = pick(data, columns)
  if (entries.length === 0) return

  const changes = entries.map(([column]) => `\`${column}\` = ?`).join(', ')
  await execute(`UPDATE \`${table}\` SET ${changes} WHERE id = ?`, [
    ...entries.map(([, value]) => value),
    id,
  ])
}
