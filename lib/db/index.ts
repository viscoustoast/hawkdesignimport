import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const globalForDb = globalThis as typeof globalThis & { siteContentPool?: Pool }

const pool = globalForDb.siteContentPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
})

if (process.env.NODE_ENV !== 'production') globalForDb.siteContentPool = pool

export const db = drizzle(pool, { schema })
