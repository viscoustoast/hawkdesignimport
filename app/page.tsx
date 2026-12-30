import type { Metadata } from 'next'
import { HomePage } from '@/components/home-page'
import { defaultSiteContent } from '@/lib/site-content'
import { getSiteContent } from '@/lib/site-content-store'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent()
  const embed = content.discordEmbed ?? defaultSiteContent.discordEmbed!
  const title = embed.title.trim() || defaultSiteContent.discordEmbed!.title
  const image = embed.image.trim()
  const images = image ? [{ url: image, alt: title }] : undefined

  return {
    title,
    description: embed.description,
    openGraph: {
      type: 'website',
      siteName: embed.siteName,
      title,
      description: embed.description,
      url: '/',
      images,
    },
    other: {
      'theme-color': embed.color,
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description: embed.description,
      images: image ? [image] : undefined,
    },
  }
}

type PageProps = { searchParams: Promise<{ from?: string }> }

export default async function Page({ searchParams }: PageProps) {
  const [initialContent, query] = await Promise.all([getSiteContent(), searchParams])
  return <HomePage initialContent={initialContent} startEntered={query.from === 'commission'} />
}
