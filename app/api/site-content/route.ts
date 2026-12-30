import { randomUUID } from 'node:crypto'
import { put } from '@vercel/blob'
import { NextResponse } from 'next/server'
import { hasValidAdminKey } from '@/lib/admin-auth'
import { isAdminContent, type AdminContent } from '@/lib/site-content'
import { saveSiteContent } from '@/lib/site-content-store'

const MAX_IMAGE_SIZE = 4 * 1024 * 1024
const MAX_IMPORTED_ATTACHMENTS = 30
const imageExtensions: Record<string, string> = {
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

async function copyChatAttachmentToSite(source: string, savedUrls: Map<string, string>) {
  if (source.startsWith('/') && !source.startsWith('//')) return source

  const url = new URL(source)
  const isChatAttachment = url.protocol === 'https:' &&
    url.hostname.endsWith('.public.blob.vercel-storage.com') &&
    !url.pathname.startsWith('/portfolio/')
  const isV0PreviewImage = url.protocol === 'https:' && url.hostname.endsWith('.v0.build')

  if (!isChatAttachment && !isV0PreviewImage) return source
  const existing = savedUrls.get(source)
  if (existing) return existing
  if (savedUrls.size >= MAX_IMPORTED_ATTACHMENTS) {
    throw new Error('Save at most 30 temporary chat images at a time. Upload additional images directly from the editor.')
  }

  try {
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15_000) })
    const contentType = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() ?? ''
    const extension = imageExtensions[contentType]
    if (!response.ok || !extension || !response.body) throw new Error()

    const reader = response.body.getReader()
    const chunks: Uint8Array[] = []
    let size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_IMAGE_SIZE) {
        await reader.cancel()
        throw new Error()
      }
      chunks.push(value)
    }

    const blob = await put(`portfolio/${randomUUID()}.${extension}`, Buffer.concat(chunks), {
      access: 'public',
      addRandomSuffix: false,
      contentType,
    })
    savedUrls.set(source, blob.url)
    return blob.url
  } catch {
    throw new Error('A temporary preview image could not be copied to permanent site storage. Upload it in the editor and try saving again.')
  }
}

async function persistImageSources(content: AdminContent): Promise<AdminContent> {
  const savedUrls = new Map<string, string>()
  const persist = (source: string) => copyChatAttachmentToSite(source, savedUrls)
  const portfolioItems = []
  for (const item of content.portfolioItems) {
    portfolioItems.push({ ...item, src: await persist(item.src) })
  }
  const vouches = []
  for (const vouch of content.vouches) {
    vouches.push({ ...vouch, pfp: await persist(vouch.pfp) })
  }
  const logoTemplates = []
  for (const template of content.logoTemplates ?? []) {
    logoTemplates.push({ ...template, src: await persist(template.src) })
  }
  const marketplaceItems = []
  for (const item of content.marketplaceItems ?? []) {
    const galleryImages = []
    for (const image of item.galleryImages ?? []) {
      galleryImages.push(image ? await persist(image) : '')
    }
    marketplaceItems.push({ ...item, image: await persist(item.image), galleryImages })
  }

  return {
    ...content,
    profileImage: content.profileImage ? await persist(content.profileImage) : content.profileImage,
    discordEmbed: content.discordEmbed ? {
      ...content.discordEmbed,
      image: content.discordEmbed.image ? await persist(content.discordEmbed.image) : '',
    } : content.discordEmbed,
    portfolioItems,
    vouches,
    logoTemplates,
    marketplaceItems,
  }
}

export const runtime = 'nodejs'


export async function PUT(request: Request) {
  if (!process.env.ADMIN_EDIT_KEY) {
    return NextResponse.json({ error: 'Admin saving is not configured on the server.' }, { status: 503 })
  }

  if (!hasValidAdminKey(request)) {
    return NextResponse.json({ error: 'The admin key is incorrect.' }, { status: 401 })
  }

  const body = await request.text()
  if (body.length > 1_000_000) {
    return NextResponse.json({ error: 'The content is too large to save.' }, { status: 413 })
  }

  let content: unknown
  try {
    content = JSON.parse(body)
  } catch {
    return NextResponse.json({ error: 'The content could not be read.' }, { status: 400 })
  }

  if (!isAdminContent(content)) {
    return NextResponse.json({ error: 'Some content is invalid. Review the fields and try again.' }, { status: 400 })
  }

  try {
    const durableContent = await persistImageSources(content)
    const updatedAt = await saveSiteContent(durableContent)
    return NextResponse.json({ updatedAt, content: durableContent })
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'The database could not save these changes. Try again.',
    }, { status: 500 })
  }
}
