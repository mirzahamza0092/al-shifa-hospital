import { execute, query } from '@/db/mysqlClient'
import { insertRow, updateRow } from '@/db/sqlHelpers'

export type Department = {
  id?: string
  name: string
  slug: string
  icon?: string
  description?: string
  latest_equipment_text?: string
}

export type DepartmentRow = {
  id: string
  name: string
  slug: string
  icon: string | null
  description: string | null
  latest_equipment_text: string | null
  created_at: string
}

const COLUMNS = ['name', 'slug', 'icon', 'description', 'latest_equipment_text']

export async function getAllDepartments() {
  return query<DepartmentRow>('SELECT * FROM departments ORDER BY name')
}

export async function getDepartmentById(id: string) {
  const [row] = await query<DepartmentRow>('SELECT * FROM departments WHERE id = ?', [id])
  if (!row) throw new Error('Department not found')
  return row
}

export async function createDepartment(department: Department) {
  const id = await insertRow('departments', department, COLUMNS)
  return getDepartmentById(id)
}

export async function updateDepartment(id: string, department: Partial<Department>) {
  await updateRow('departments', id, department, COLUMNS)
  return getDepartmentById(id)
}

export async function deleteDepartment(id: string) {
  await execute('DELETE FROM departments WHERE id = ?', [id])
  return true
}

export async function getPublicDepartments() {
  return query<Pick<DepartmentRow, 'id' | 'name' | 'slug' | 'icon' | 'description'>>(
    'SELECT id, name, slug, icon, description FROM departments ORDER BY name'
  )
}
