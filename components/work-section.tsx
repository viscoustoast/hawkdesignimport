import { PortfolioGallery } from './portfolio-gallery'
import { PromotionBar } from './promotion-bar'
import { PricingCard } from './pricing-card'
import { SectionLabel } from './section-label'
import type { CommissionScope, LogoTemplate, PortfolioItem } from '@/lib/portfolio'
import type { SiteAnnouncement, SiteCopy } from '@/lib/site-content'

export function WorkSection({ pricingItems, portfolioItems, folders, commissions, commissionScopes, commissionSlugs, logoTemplates, announcements = [], copy }: { pricingItems?: Parameters<typeof PricingCard>[0]['pricingItems']; portfolioItems?: PortfolioItem[]; folders?: string[]; commissions?: string[]; commissionScopes?: Record<string, CommissionScope>; commissionSlugs?: Record<string, string>; logoTemplates?: LogoTemplate[]; announcements?: SiteAnnouncement[]; copy?: SiteCopy }) {
  return (
    <section id="work" data-reveal className="scroll-mt-24 px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-6xl">
        <PromotionBar announcements={announcements} />
        <SectionLabel number="03" label="Pricing & portfolio" />
        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="max-w-2xl text-4xl font-semibold tracking-tight text-white text-balance md:text-6xl">
            {copy?.workTitle ?? 'Clear prices. Cinematic results.'}
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-white/60 md:text-base">
            {copy?.workDescription ?? 'Compare services, then explore finished thumbnails, icons, logos, and renders.'}
          </p>
        </div>

        <div className="mt-10 flex w-full min-w-0 flex-col gap-6">
          <PricingCard pricingItems={pricingItems} announcements={announcements} copy={copy} />
          <PortfolioGallery items={portfolioItems} folders={folders} commissions={commissions} commissionScopes={commissionScopes} commissionSlugs={commissionSlugs} logoTemplates={logoTemplates} />
        </div>
      </div>
    </section>
  )
}
