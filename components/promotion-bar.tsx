'use client'

import type { SiteAnnouncement } from '@/lib/site-content'
import { getActiveAnnouncements } from '@/lib/promotions'

export function PromotionBar({ announcements = [] }: { announcements?: SiteAnnouncement[] }) {
  const activeAnnouncements = getActiveAnnouncements(announcements)
  if (activeAnnouncements.length === 0) return null

  const message = activeAnnouncements.map((item) => {
    if (item.discountPercent && item.until) return `${item.discountPercent}% off until ${item.until}${item.section === 'All services' ? '' : ` for ${item.section}`}${item.message ? `: ${item.message}` : ''}`
    return `${item.type}: ${item.message}${item.section === 'All services' ? '' : ` for ${item.section}`}`
  }).join('. ')

  const entries = [...activeAnnouncements, ...activeAnnouncements, ...activeAnnouncements, ...activeAnnouncements]

  return (
    <section aria-label="Current announcements" className="mb-10 overflow-hidden rounded-xl border border-[var(--site-outline-strong)] bg-[var(--site-panel-strong)] py-4 text-white shadow-[0_12px_36px_rgba(0,0,0,0.18)] sm:mb-14">
      <p className="sr-only">{message}</p>
      <div aria-hidden="true" className="overflow-hidden">
        <div className="announcement-track flex w-max items-center gap-12 whitespace-nowrap px-6">
          {[...entries, ...entries].map((item, index) => (
            <span key={`${item.type}-${item.section}-${index}`} className="inline-flex items-center gap-3">
              <span className="size-1.5 rounded-full bg-[var(--site-accent)]" />
              {item.discountPercent && item.until ? (
                <>
                  <strong className="font-mono text-sm font-bold tracking-[0.12em] text-[var(--site-accent)] sm:text-base">{item.discountPercent}% OFF UNTIL {item.until}</strong>
                  {item.section !== 'All services' && <span className="text-xs uppercase tracking-wider text-white/55">{item.section}</span>}
                </>
              ) : (
                <>
                  <strong className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--site-accent)]">{item.type}</strong>
                  <span className="text-sm text-white/80">{item.message}</span>
                  {item.section !== 'All services' && <span className="text-xs text-white/45">· {item.section}</span>}
                </>
              )}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
