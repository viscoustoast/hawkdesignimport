import type { SiteAnnouncement } from '@/lib/site-content'

export function getActiveAnnouncements(announcements: SiteAnnouncement[]) {
  const today = new Date().toISOString().slice(0, 10)
  return announcements.filter((announcement) => announcement.active && (!announcement.until || announcement.until >= today))
}

export function getDiscountForSection(announcements: SiteAnnouncement[], section: string) {
  const activeDiscounts = getActiveAnnouncements(announcements).filter((announcement) =>
    (announcement.type === 'Discount' || announcement.type === 'Offer') && announcement.discountPercent,
  )
  return activeDiscounts.find((announcement) => announcement.section === section)
    ?? activeDiscounts.find((announcement) => announcement.section === 'All services')
}
