import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CommissionDetailPage } from '@/components/commission-detail-page'
import { getCommissionSlug } from '@/lib/site-content'
import { getSiteContent as loadSiteContent } from '@/lib/site-content-store'

export const dynamic = 'force-dynamic'

type PageProps = { params: Promise<{ commissionSlug: string }> }

async function getCommissionBySlug(slug: string) {
  const content = await loadSiteContent()
  const commissions = [...new Set([...(content.commissions ?? []), ...content.portfolioItems.map((item) => item.commission).filter((name): name is string => Boolean(name))])]
  const name = commissions.find((commission) => getCommissionSlug(content, commission) === slug)
  return name ? { content, name, items: content.portfolioItems.filter((item) => item.commission === name) } : null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { commissionSlug } = await params
  const commission = await getCommissionBySlug(commissionSlug)
  if (!commission) return { title: 'Commission not found' }
  return {
    title: `${commission.name} Commission`,
    description: `Artwork created for the ${commission.name} commission.`,
  }
}

export default async function CommissionPage({ params }: PageProps) {
  const { commissionSlug } = await params
  const commission = await getCommissionBySlug(commissionSlug)
  if (!commission) notFound()

  return <CommissionDetailPage name={commission.name} items={commission.items} content={commission.content} />
}
