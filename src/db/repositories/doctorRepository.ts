import { execute, query } from '@/db/mysqlClient'
import { insertRow, updateRow } from '@/db/sqlHelpers'

export type Doctor = {
  id?: string
  name: string
  photo_url?: string
  designation?: string
  department_id?: string
  bio?: string
  qualifications?: string
  specialization?: string
  is_active?: boolean
}

export type DoctorRow = {
  id: string
  name: string
  photo_url: string | null
  designation: string | null
  department_id: string | null
  bio: string | null
  qualifications: string | null
  specialization: string | null
  is_active: boolean
  created_at: string
}

type DepartmentRef = { name: string; slug: string } | null
type Joined<T> = T & { department_name: string | null; department_slug: string | null }

const COLUMNS = [
  'name',
  'photo_url',
  'designation',
  'department_id',
  'bio',
  'qualifications',
  'specialization',
  'is_active',
]

const JOIN = 'FROM doctors d LEFT JOIN departments p ON p.id = d.department_id'
const DEPARTMENT_FIELDS = 'p.name AS department_name, p.slug AS department_slug'

function withDepartment<T>({ department_name, department_slug, ...doctor }: Joined<T>) {
  const departments: DepartmentRef =
    department_name === null ? null : { name: department_name, slug: department_slug as string }
  return { ...doctor, departments }
}

export async function getAllDoctors() {
  const rows = await query<Joined<DoctorRow>>(
    `SELECT d.*, ${DEPARTMENT_FIELDS} ${JOIN} ORDER BY d.name`
  )
  return rows.map((row) => withDepartment<DoctorRow>(row))
}

export async function getDoctorById(id: string) {
  const [row] = await query<Joined<DoctorRow>>(
    `SELECT d.*, ${DEPARTMENT_FIELDS} ${JOIN} WHERE d.id = ?`,
    [id]
  )
  if (!row) throw new Error('Doctor not found')
  return withDepartment<DoctorRow>(row)
}

async function getDoctorRow(id: string) {
  const [row] = await query<DoctorRow>('SELECT * FROM doctors WHERE id = ?', [id])
  if (!row) throw new Error('Doctor not found')
  return row
}

export async function createDoctor(doctor: Doctor) {
  const id = await insertRow('doctors', doctor, COLUMNS)
  return getDoctorRow(id)
}

export async function updateDoctor(id: string, doctor: Partial<Doctor>) {
  await updateRow('doctors', id, doctor, COLUMNS)
  return getDoctorRow(id)
}

export async function deleteDoctor(id: string) {
  await execute('DELETE FROM doctors WHERE id = ?', [id])
  return true
}

type ActiveDoctor = Pick<
  DoctorRow,
  'id' | 'name' | 'photo_url' | 'designation' | 'qualifications'
>

export async function getActiveDoctors() {
  const rows = await query<Joined<ActiveDoctor>>(
    `SELECT d.id, d.name, d.photo_url, d.designation, d.qualifications, ${DEPARTMENT_FIELDS}
     ${JOIN} WHERE d.is_active = 1 ORDER BY d.name`
  )
  return rows.map((row) => withDepartment<ActiveDoctor>(row))
}
