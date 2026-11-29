import mysql, { type Pool, type PoolOptions, type RowDataPacket } from 'mysql2/promise'

const options: PoolOptions = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  charset: 'utf8mb4_unicode_ci',
  connectionLimit: 2,
  connectTimeout: 10000,
  typeCast(field, next) {
    if (field.type === 'TINY' && field.length === 1) {
      const value = field.string()
      return value === null ? null : value === '1'
    }
    if (field.type === 'DATE') return field.string()
    if (field.type === 'DATETIME' || field.type === 'TIMESTAMP') {
      const value = field.string()
      return value === null ? null : `${value.replace(' ', 'T')}Z`
    }
    return next()
  },
}

const globalForDb = globalThis as unknown as { mysqlPool?: Pool }

function createPool() {
  const pool = mysql.createPool(options)
  pool.on('connection', (connection) => {
    connection.query("SET time_zone = '+00:00'")
  })
  return pool
}

function getPool() {
  globalForDb.mysqlPool ??= createPool()
  return globalForDb.mysqlPool
}

export async function query<T = Record<string, unknown>>(sql: string, values: unknown[] = []) {
  const [rows] = await getPool().query<RowDataPacket[]>(sql, values)
  return rows as T[]
}

export async function execute(sql: string, values: unknown[] = []) {
  await getPool().query(sql, values)
}
