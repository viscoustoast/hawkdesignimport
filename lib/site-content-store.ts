import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { siteContent } from '@/lib/db/schema'
import { defaultSiteContent, type AdminContent } from '@/lib/site-content'

const SITE_CONTENT_ID = 'homepage'

export async function getSiteContent(): Promise<AdminContent> {
  const [existing] = await db.select({ content: siteContent.content })
    .from(siteContent)
    .where(eq(siteContent.id, SITE_CONTENT_ID))
    .limit(1)

  if (existing) return existing.content

  await db.insert(siteContent)
    .values({ id: SITE_CONTENT_ID, content: defaultSiteContent })
    .onConflictDoNothing()

  const [record] = await db.select({ content: siteContent.content })
    .from(siteContent)
    .where(eq(siteContent.id, SITE_CONTENT_ID))
    .limit(1)

  return record?.content ?? defaultSiteContent
}

export async function saveSiteContent(content: AdminContent) {
  const [record] = await db.insert(siteContent)
    .values({ id: SITE_CONTENT_ID, content })
    .onConflictDoUpdate({
      target: siteContent.id,
      set: { content, updatedAt: new Date() },
    })
    .returning({ updatedAt: siteContent.updatedAt })

  return record.updatedAt
}
