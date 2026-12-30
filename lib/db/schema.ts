import { jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core'
import type { AdminContent } from '@/lib/site-content'

export const siteContent = pgTable('site_content', {
  id: text('id').primaryKey(),
  content: jsonb('content').$type<AdminContent>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
