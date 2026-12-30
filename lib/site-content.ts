import type { Vouch } from '@/components/vouches-section'
import type { CommissionScope, LogoTemplate, PortfolioItem } from '@/lib/portfolio'
import { logos, pricing, renders, thumbnailsAndIcons } from '@/lib/portfolio'

export const COMMISSIONS_SERVER_URL = 'https://discord.gg/8r3jj8M3nJ'

export const colorThemes = {
  midnight: {
    label: 'Midnight slate',
    description: 'A quiet charcoal canvas with soft silver highlights.',
    canvas: '#080a10',
    header: 'rgba(10, 12, 18, 0.88)',
    accent: '#e2e8f0',
    accentForeground: '#111318',
    panel: 'rgba(255, 255, 255, 0.035)',
    panelStrong: 'rgba(25, 29, 38, 0.88)',
    outline: 'rgba(190, 201, 220, 0.14)',
    outlineStrong: 'rgba(220, 227, 238, 0.26)',
    glow: 'rgba(211, 222, 244, 0.11)',
    contourMajor: 'rgba(190, 205, 225, 0.11)',
    contourMinor: 'rgba(190, 205, 225, 0.04)',
  },
  ocean: {
    label: 'Ocean cyan',
    description: 'A cool deep-blue backdrop with bright cyan accents.',
    canvas: '#041018',
    header: 'rgba(8, 27, 42, 0.82)',
    accent: '#67e8f9',
    accentForeground: '#082f49',
    panel: 'rgba(8, 145, 178, 0.08)',
    panelStrong: 'rgba(8, 47, 73, 0.68)',
    outline: 'rgba(103, 232, 249, 0.2)',
    outlineStrong: 'rgba(103, 232, 249, 0.38)',
    glow: 'rgba(34, 211, 238, 0.24)',
    contourMajor: 'rgba(103,232,249,0.2)',
    contourMinor: 'rgba(34,211,238,0.08)',
  },
  amethyst: {
    label: 'Amethyst violet',
    description: 'A dark plum canvas with luminous violet highlights.',
    canvas: '#10071b',
    header: 'rgba(42, 16, 64, 0.82)',
    accent: '#d8b4fe',
    accentForeground: '#2e1065',
    panel: 'rgba(147, 51, 234, 0.08)',
    panelStrong: 'rgba(59, 26, 85, 0.68)',
    outline: 'rgba(216, 180, 254, 0.2)',
    outlineStrong: 'rgba(216, 180, 254, 0.38)',
    glow: 'rgba(192, 132, 252, 0.24)',
    contourMajor: 'rgba(216,180,254,0.2)',
    contourMinor: 'rgba(192,132,252,0.08)',
  },
  ember: {
    label: 'Ember orange',
    description: 'A warm charcoal backdrop with vivid amber-orange accents.',
    canvas: '#140b08',
    header: 'rgba(67, 20, 7, 0.8)',
    accent: '#fdba74',
    accentForeground: '#431407',
    panel: 'rgba(194, 65, 12, 0.08)',
    panelStrong: 'rgba(67, 20, 7, 0.68)',
    outline: 'rgba(253, 186, 116, 0.2)',
    outlineStrong: 'rgba(253, 186, 116, 0.38)',
    glow: 'rgba(251, 146, 60, 0.24)',
    contourMajor: 'rgba(253,186,116,0.2)',
    contourMinor: 'rgba(251,146,60,0.08)',
  },
  winter: {
    label: 'Light mode',
    description: 'A clean snow-white canvas with ink-black details.',
    canvas: '#f7f8fa',
    header: 'rgba(255, 255, 255, 0.9)',
    accent: '#17191d',
    accentForeground: '#ffffff',
    panel: 'rgba(20, 25, 32, 0.035)',
    panelStrong: 'rgba(255, 255, 255, 0.94)',
    outline: 'rgba(23, 25, 29, 0.12)',
    outlineStrong: 'rgba(23, 25, 29, 0.24)',
    glow: 'rgba(23, 25, 29, 0.08)',
    contourMajor: 'rgba(23, 25, 29, 0.09)',
    contourMinor: 'rgba(23, 25, 29, 0.035)',
  },
  christmas: {
    label: 'Christmas',
    description: 'The light palette with holiday details and snowfall.',
    canvas: '#f7f8fa',
    header: 'rgba(255, 255, 255, 0.9)',
    accent: '#17191d',
    accentForeground: '#ffffff',
    panel: 'rgba(20, 25, 32, 0.035)',
    panelStrong: 'rgba(255, 255, 255, 0.94)',
    outline: 'rgba(23, 25, 29, 0.12)',
    outlineStrong: 'rgba(23, 25, 29, 0.24)',
    glow: 'rgba(23, 25, 29, 0.08)',
    contourMajor: 'rgba(23, 25, 29, 0.09)',
    contourMinor: 'rgba(23, 25, 29, 0.035)',
  },
} as const

export type SiteColorTheme = keyof typeof colorThemes

const reservedCommissionSlugs = new Set(['api', 'marketplace', '_next', 'robots-txt', 'sitemap-xml', 'favicon-ico', 'icon', 'apple-icon'])

export function slugifyCommissionName(name: string) {
  const slug = name.trim().toLowerCase().normalize('NFKD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'commission'
  return reservedCommissionSlugs.has(slug) ? `${slug}-commission` : slug
}

export function getCommissionSlug(content: Pick<AdminContent, 'commissionSlugs'>, name: string) {
  const configuredSlug = content.commissionSlugs?.[name]?.trim()
  return configuredSlug || slugifyCommissionName(name)
}

export const siteSectionOrder = ['about', 'work', 'reviews', 'commission'] as const
export type SiteSectionId = (typeof siteSectionOrder)[number]

export const siteSectionLabels: Record<SiteSectionId, string> = {
  about: 'About',
  work: 'Pricing & work',
  reviews: 'Reviews',
  commission: 'Commission process',
}

export type AboutContent = {
  title: string
  subtitle: string
  paragraphs: string[]
  stats: Array<{ value: string; label: string }>
  strengths: Array<{ title: string; description: string }>
}

export type DiscordEmbedSettings = {
  siteName: string
  title: string
  description: string
  image: string
  color: string
}

export type SiteCopy = {
  headerTagline: string
  navAbout: string
  navWork: string
  navVouches: string
  navProcess: string
  navCommission: string
  heroLabel: string
  primaryCta: string
  secondaryCta: string
  workTitle: string
  workDescription: string
  pricingScopeNote: string
  paymentMethodsLabel: string
  taxNote: string
  vouchesTitle: string
  vouchesDescription: string
  commissionTitle: string
  commissionDescription: string
  commissionCtaTitle: string
  commissionCtaDescription: string
  commissionCtaLabel: string
  contactHandle: string
  footerLabel: string
  processSteps: Array<{ title: string; description: string }>
}

export type MarketplaceListing = {
  name: string
  type: 'Bundle' | 'Offer'
  image: string
  galleryImages?: string[]
  description: string
  includes: string
  usd: string
  robux: string
  robloxUrl?: string
}

export type SiteAnnouncement = {
  active: boolean
  type: 'Update' | 'New template' | 'Offer' | 'Discount'
  section: string
  message: string
  discountPercent?: number
  until?: string
}

export type AdminContent = {
  title: string
  intro: string
  marketplaceTitle?: string
  marketplaceIntro?: string
  marketplaceSectionTitle?: string
  marketplaceItems?: MarketplaceListing[]
  posterImageSources?: string[]
  profileImage?: string
  discordEmbed?: DiscordEmbedSettings
  colorTheme?: SiteColorTheme
  about?: AboutContent
  siteCopy?: SiteCopy
  cursorEnabled?: boolean
  glowEnabled?: boolean
  sectionOrder?: SiteSectionId[]
  pricing: Array<{ name: string; usd: number; robux: string }>
  vouches: Vouch[]
  portfolioItems: PortfolioItem[]
  logoTemplates?: LogoTemplate[]
  folders: string[]
  commissions?: string[]
  commissionScopes?: Record<string, CommissionScope>
  commissionSlugs?: Record<string, string>
  announcements?: SiteAnnouncement[]
}

export const defaultSiteContent: AdminContent = {
  title: 'Hawk',
  intro: "I'm Hawk, a graphics designer with around ~1 year of experience. You might know me from doing commissions in SCP: Roleplay, working for SCP: Task Force 2 and many many other places/communities.",
  profileImage: '/images/profile.png',
  marketplaceTitle: 'Ready-made graphics, ready to ship.',
  marketplaceIntro: 'Browse finished visual packs and individual assets. To purchase, open a ticket in the commissions server. Roblox game pass payment may be available on select listings.',
  marketplaceSectionTitle: 'The ready-made shelf',
  discordEmbed: {
    siteName: "Hawk's GFX",
    title: "Hawk's GFX | Graphics Design Portfolio",
    description: 'Browse Hawk’s graphic design portfolio, transparent commission pricing, client reviews, and commission process.',
    image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/RYVAIR-SITEZERO-ICON%282%29-XRGFPOjw7Zu0UqNMG6TFhDUOqvoaiw.png',
    color: '#5865f2',
  },
  colorTheme: 'midnight',
  marketplaceItems: [
    { name: 'Squad Identity', type: 'Bundle', image: '/images/portfolio/task-force-2.png', galleryImages: ['/images/portfolio/tf2-game-icon.png', '/images/portfolio/tf2-banner-1.png', '/images/portfolio/tf2-banner-2.png', '/images/portfolio/tf2-banner-3.png', '/images/portfolio/task-force-icon.png'], description: 'A coordinated thumbnail and game icon for a polished launch.', includes: '1 thumbnail + 1 icon', usd: '$30', robux: '3,750 Robux' },
    { name: 'Field Operative Set', type: 'Bundle', image: '/images/renders/a1.png', galleryImages: ['/images/renders/a1u.png', '/images/renders/b7u.png', '/images/renders/cd.png', '/images/renders/ci.png', '/images/renders/ciu.png'], description: 'A small character set with distinct, consistent presentation.', includes: '3 character renders', usd: '$9', robux: '1,350 Robux' },
    { name: 'Creator Launch', type: 'Bundle', image: '/images/portfolio/tf2-game-icon.png', galleryImages: ['/images/portfolio/task-force-2.png', '/images/renders/a1.png', '/images/portfolio/alpha-1.png', '/images/portfolio/tf2-banner-1.png', '/images/portfolio/tf2-banner-2.png'], description: 'The essential visuals to introduce a game or community.', includes: '1 thumbnail + 1 icon + 1 render', usd: '$33', robux: '4,200 Robux' },
    { name: 'Cinematic Thumbnail', type: 'Offer', image: '/images/portfolio/arc-themis.png', galleryImages: ['/images/portfolio/alpha-1.png', '/images/portfolio/chaos-command.png', '/images/portfolio/site-jacoby.png', '/images/portfolio/themis-justified-order.png', '/images/portfolio/nu-7.png'], description: 'A cinematic scene built around your characters and brief.', includes: '1 custom thumbnail', usd: '$18', robux: '2,250 Robux' },
    { name: 'Game Icon', type: 'Offer', image: '/images/portfolio/arc-themis-icon.png', galleryImages: ['/images/portfolio/tf2-game-icon.png', '/images/portfolio/arc-themis-icon.png', '/images/portfolio/task-force-icon.png', '/images/portfolio/alpha-1.png', '/images/portfolio/nu-7.png'], description: 'A bold, readable icon designed to stand out at small sizes.', includes: '1 custom icon', usd: '$12', robux: '1,500 Robux' },
    { name: 'Character Render', type: 'Offer', image: '/images/renders/rrt.png', galleryImages: ['/images/renders/rrtu.png', '/images/renders/sd.png', '/images/renders/sdu.png', '/images/renders/nu7.png', '/images/renders/nu7u.png'], description: 'A finished character render with a clean, focused composition.', includes: '1 custom render', usd: '$3', robux: '450–500 Robux' },
    { name: 'Themis Story Pack', type: 'Bundle', image: '/images/portfolio/themis-justified-order.png', galleryImages: ['/images/portfolio/arc-themis.png', '/images/portfolio/arc-themis-icon.png', '/images/portfolio/chaos-command.png', '/images/portfolio/o5-council.png', '/images/portfolio/nu-7.png'], description: 'Two connected scenes that give your project a consistent look.', includes: '2 custom thumbnails', usd: '$36', robux: '4,500 Robux' },
    { name: 'Community Visual Set', type: 'Bundle', image: '/images/portfolio/o5-council.png', galleryImages: ['/images/portfolio/site-jacoby.png', '/images/portfolio/nu-7.png', '/images/portfolio/task-force-2.png', '/images/portfolio/alpha-1.png', '/images/portfolio/chaos-command.png'], description: 'A strong first impression across your game and community.', includes: '1 thumbnail + 2 icons', usd: '$42', robux: '5,250 Robux' },
    { name: 'Tactical Render', type: 'Offer', image: '/images/renders/nu7.png', galleryImages: ['/images/renders/nu7u.png', '/images/renders/rrt.png', '/images/renders/rrtu.png', '/images/renders/iau.png', '/images/renders/ia.png'], description: 'A custom operator render styled to fit your team or faction.', includes: '1 custom render', usd: '$3', robux: '450–500 Robux' },
    { name: 'Squad Scene', type: 'Offer', image: '/images/portfolio/alpha-1.png', galleryImages: ['/images/portfolio/task-force-2.png', '/images/portfolio/themis-justified-order.png', '/images/portfolio/chaos-command.png', '/images/portfolio/o5-council.png', '/images/portfolio/nu-7.png'], description: 'A dramatic group scene for your next announcement or update.', includes: '1 custom thumbnail', usd: '$18', robux: '2,250 Robux' },
  ],
  cursorEnabled: true,
  glowEnabled: true,
  sectionOrder: [...siteSectionOrder],
  about: {
    title: 'Who I Am',
    subtitle: 'A bit about the designer behind the work.',
    paragraphs: [
      'With over a year of hands-on experience in graphic design, I specialize in logos, banners, and UI—each created with a strong sense of clarity, style, and purpose.',
      'Alongside, I bring over four years of experience in Discord design, building fully customized servers tailored to your exact vision, as well as managing thousands of communities.',
    ],
    stats: [
      { value: '50+', label: 'Projects done' },
      { value: '1+', label: 'Years active' },
      { value: '30+', label: 'Happy clients' },
      { value: '6', label: 'Style ranges' },
    ],
    strengths: [
      { title: 'Years in the industry', description: 'Over a year of refined experience delivering high-end UI design with a focus on precision, elegance, and visual impact.' },
      { title: 'Dedication', description: 'An uncompromising commitment to detail—each element is thoughtfully crafted and meticulously refined.' },
      { title: 'Standard first', description: 'No rushed work. Each UI is carefully designed to feel up to standard, smooth, and game-ready.' },
      { title: 'Client focused', description: 'A seamless, professional process defined by clear communication, discretion, and tailored design solutions.' },
    ],
  },
  siteCopy: {
    headerTagline: 'Graphics designer',
    navAbout: 'About',
    navWork: 'Work',
    navVouches: 'Reviews',
    navProcess: 'Process',
    navCommission: 'Commission',
    heroLabel: 'Independent graphics designer',
    primaryCta: 'View pricing & work',
    secondaryCta: 'Commission me',
    workTitle: 'Clear prices. Cinematic results.',
    workDescription: 'Compare services, then explore finished thumbnails, icons, logos, and renders.',
    pricingScopeNote: 'Additional costs may apply depending on project scope.',
    paymentMethodsLabel: 'Payment options',
    taxNote: '30% Roblox tax included',
    vouchesTitle: 'What clients say',
    vouchesDescription: 'A few words from people who trusted Hawk with their next visual.',
    commissionTitle: 'How a commission works.',
    commissionDescription: 'A straightforward process, from sharing your idea to receiving the finished artwork.',
    commissionCtaTitle: 'Ready when you are.',
    commissionCtaDescription: 'DM thehawk_1 on Discord to talk through your project.',
    commissionCtaLabel: 'Review pricing',
    contactHandle: 'thehawk_1',
    footerLabel: 'Hawk — Graphics Design',
    processSteps: [
      { title: 'Basic Information', description: 'Send me basic information of what you want done, a render, an icon or a thumbnail, plus any references, extra text, so on.' },
      { title: 'Details', description: 'Send me the details you want and how you want them so I can confirm the scope and price.' },
      { title: 'Revisions', description: 'You have 2 free revisions before revisions are added to your final price. Payment is due after the commission is finished.' },
      { title: 'Finals', description: 'After the work is complete, provide the agreed payment and I’ll send the final product.' },
    ],
  },
  pricing,
  vouches: [
    { name: 'SCP: Roleplay', role: 'Community client', quote: 'Fast delivery, clean visuals, and the final result looked better than the brief.', rating: 5, pfp: '/images/profile.png' },
    { name: 'Task Force II', role: 'Project client', quote: 'Hawk understood the atmosphere instantly. Every asset felt like it belonged in-game.', rating: 5, pfp: '/images/portfolio/tf2-game-icon.png' },
  ],
  portfolioItems: [...thumbnailsAndIcons, ...renders, ...logos],
  logoTemplates: [],
  folders: ['Featured Work'],
  commissions: [],
  announcements: [],
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isText(value: unknown, maxLength: number) {
  return typeof value === 'string' && value.length <= maxLength
}

function isDateOnly(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
}

function isImageSource(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 2048) return false
  if (value.startsWith('/') && !value.startsWith('//')) return true

  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

function isOptionalHttpsUrl(value: unknown): value is string {
  if (value === '') return true
  if (typeof value !== 'string' || value.length > 2048) return false

  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

function isOptionalImageSource(value: unknown): value is string {
  return value === '' || isImageSource(value)
}

function isValidCommissionAssignment(item: Record<string, unknown>, scopes: unknown) {
  if (typeof item.commission !== 'string' || !item.commission || !isRecord(scopes)) return true
  const scope = scopes[item.commission]
  return scope === undefined || scope === 'Universal' || scope === item.kind
}

export function isAdminContent(value: unknown): value is AdminContent {
  if (!isRecord(value)) return false
  if (!isText(value.title, 120) || !isText(value.intro, 5000)) return false
  if (value.marketplaceTitle !== undefined && !isText(value.marketplaceTitle, 160)) return false
  if (value.marketplaceIntro !== undefined && !isText(value.marketplaceIntro, 1000)) return false
  if (value.marketplaceSectionTitle !== undefined && !isText(value.marketplaceSectionTitle, 120)) return false
  if (value.profileImage !== undefined && !isImageSource(value.profileImage)) return false
  if (value.discordEmbed !== undefined) {
    const embed = value.discordEmbed
    if (!isRecord(embed) || !isText(embed.siteName, 120) || !isText(embed.title, 120) || !isText(embed.description, 500)) return false
    if (typeof embed.image !== 'string' || (embed.image !== '' && !isImageSource(embed.image))) return false
    if (typeof embed.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(embed.color)) return false
  }
  if (value.colorTheme !== undefined && (typeof value.colorTheme !== 'string' || !Object.hasOwn(colorThemes, value.colorTheme))) return false
  if (value.cursorEnabled !== undefined && typeof value.cursorEnabled !== 'boolean') return false
  if (value.glowEnabled !== undefined && typeof value.glowEnabled !== 'boolean') return false
  if (value.sectionOrder !== undefined && (!Array.isArray(value.sectionOrder) || value.sectionOrder.length !== siteSectionOrder.length || new Set(value.sectionOrder).size !== siteSectionOrder.length || !value.sectionOrder.every((section) => siteSectionOrder.includes(section as SiteSectionId)))) return false
  if (value.about !== undefined) {
    if (!isRecord(value.about) || !isText(value.about.title, 120) || !isText(value.about.subtitle, 300)) return false
    if (!Array.isArray(value.about.paragraphs) || value.about.paragraphs.length > 8 || !value.about.paragraphs.every((entry) => isText(entry, 2000))) return false
    if (!Array.isArray(value.about.stats) || value.about.stats.length > 12 || !value.about.stats.every((entry) => isRecord(entry) && isText(entry.value, 40) && isText(entry.label, 80))) return false
    if (!Array.isArray(value.about.strengths) || value.about.strengths.length > 12 || !value.about.strengths.every((entry) => isRecord(entry) && isText(entry.title, 120) && isText(entry.description, 500))) return false
  }
  if (value.siteCopy !== undefined) {
    const siteCopy = value.siteCopy
    if (!isRecord(siteCopy)) return false
    const textFields = ['headerTagline', 'navAbout', 'navWork', 'navVouches', 'navProcess', 'navCommission', 'heroLabel', 'primaryCta', 'secondaryCta', 'workTitle', 'workDescription', 'pricingScopeNote', 'paymentMethodsLabel', 'taxNote', 'vouchesTitle', 'vouchesDescription', 'commissionTitle', 'commissionDescription', 'commissionCtaTitle', 'commissionCtaDescription', 'commissionCtaLabel', 'contactHandle', 'footerLabel']
    if (!textFields.every((key) => isText(siteCopy[key], 500))) return false
    if (!Array.isArray(siteCopy.processSteps) || siteCopy.processSteps.length > 8 || !siteCopy.processSteps.every((entry) => isRecord(entry) && isText(entry.title, 120) && isText(entry.description, 1000))) return false
  }
  if (!Array.isArray(value.pricing) || value.pricing.length > 50) return false
  if (!Array.isArray(value.vouches) || value.vouches.length > 100) return false
  if (!Array.isArray(value.portfolioItems) || value.portfolioItems.length > 500) return false
  if (!Array.isArray(value.folders) || value.folders.length > 50) return false
  if (value.commissions !== undefined && (!Array.isArray(value.commissions) || value.commissions.length > 50)) return false
  if (value.commissionScopes !== undefined && (!isRecord(value.commissionScopes) || Object.keys(value.commissionScopes).length > 50 || !Object.values(value.commissionScopes).every((scope) => scope === 'Universal' || scope === 'Thumbnail' || scope === 'Icon' || scope === 'Logo' || scope === 'Render'))) return false
  if (value.commissionSlugs !== undefined && (!isRecord(value.commissionSlugs) || Object.keys(value.commissionSlugs).length > 50 || !Object.entries(value.commissionSlugs).every(([name, slug]) => isText(name, 120) && (slug === '' || (typeof slug === 'string' && slug.length <= 80 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && !reservedCommissionSlugs.has(slug)))))) return false
  if (value.commissionSlugs !== undefined) {
    const commissionNames = Array.isArray(value.commissions) ? value.commissions.filter((name): name is string => typeof name === 'string') : []
    const routeSlugs = commissionNames.map((name) => getCommissionSlug({ commissionSlugs: value.commissionSlugs as Record<string, string> }, name))
    if (new Set(routeSlugs).size !== routeSlugs.length) return false
  }
  if (value.logoTemplates !== undefined && (!Array.isArray(value.logoTemplates) || value.logoTemplates.length > 100)) return false
  if (value.announcements !== undefined && (!Array.isArray(value.announcements) || value.announcements.length > 50)) return false

  const validAnnouncements = value.announcements === undefined || value.announcements.every((announcement) =>
    isRecord(announcement) && typeof announcement.active === 'boolean' &&
    (announcement.type === 'Update' || announcement.type === 'New template' || announcement.type === 'Offer' || announcement.type === 'Discount') &&
    typeof announcement.section === 'string' && isText(announcement.section, 120) && announcement.section.trim().length > 0 &&
    typeof announcement.message === 'string' && isText(announcement.message, 500) && announcement.message.trim().length > 0 &&
    (announcement.discountPercent === undefined || (typeof announcement.discountPercent === 'number' && Number.isInteger(announcement.discountPercent) && announcement.discountPercent >= 1 && announcement.discountPercent <= 99)) &&
    (announcement.until === undefined || isDateOnly(announcement.until)) &&
    (announcement.discountPercent === undefined || typeof announcement.until === 'string') &&
    (announcement.type !== 'Discount' || announcement.discountPercent !== undefined),
  )

  const validPricing = value.pricing.every((item) =>
    isRecord(item) && isText(item.name, 120) && typeof item.usd === 'number' && Number.isFinite(item.usd) && item.usd >= 0 && isText(item.robux, 80),
  )
  const validVouches = value.vouches.every((item) =>
    isRecord(item) && isText(item.name, 120) && isText(item.role, 120) && isText(item.quote, 2000) &&
    typeof item.rating === 'number' && Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5 && isImageSource(item.pfp),
  )
  const validPortfolio = value.portfolioItems.every((item) =>
    isRecord(item) && isText(item.title, 200) && isImageSource(item.src) &&
    (item.kind === 'Thumbnail' || item.kind === 'Icon' || item.kind === 'Render' || item.kind === 'Logo') &&
    typeof item.width === 'number' && Number.isFinite(item.width) && item.width > 0 && item.width <= 10000 &&
    typeof item.height === 'number' && Number.isFinite(item.height) && item.height > 0 && item.height <= 10000 &&
    (item.folder === undefined || isText(item.folder, 120)) &&
    (item.commission === undefined || isText(item.commission, 120)) &&
    isValidCommissionAssignment(item, value.commissionScopes),
  )
  const validFolders = value.folders.every((folder) => isText(folder, 120))
  const validCommissions = value.commissions === undefined || value.commissions.every((commission) => isText(commission, 120))
  const validLogoTemplates = value.logoTemplates === undefined || value.logoTemplates.every((template) =>
    isRecord(template) && typeof template.title === 'string' && isText(template.title, 120) && template.title.trim().length > 0 && isImageSource(template.src) &&
    (template.details === undefined || isText(template.details, 2000)) &&
    (template.customizable === undefined || isText(template.customizable, 2000)),

  )
  if (value.posterImageSources !== undefined && (!Array.isArray(value.posterImageSources) || value.posterImageSources.length > 5 || !value.posterImageSources.every(isOptionalImageSource))) return false
  if (value.marketplaceItems !== undefined && (!Array.isArray(value.marketplaceItems) || value.marketplaceItems.length > 100)) return false
  const validMarketplaceItems = value.marketplaceItems === undefined || value.marketplaceItems.every((item) =>
    isRecord(item) && isText(item.name, 120) && (item.type === 'Bundle' || item.type === 'Offer') &&
    isImageSource(item.image) && isText(item.description, 1000) && isText(item.includes, 500) &&
    (item.galleryImages === undefined || (Array.isArray(item.galleryImages) && item.galleryImages.length <= 12 && item.galleryImages.every(isOptionalImageSource))) &&
    isText(item.usd, 40) && isText(item.robux, 80) &&
    (item.robloxUrl === undefined || isOptionalHttpsUrl(item.robloxUrl)),
  )

  return validPricing && validVouches && validPortfolio && validFolders && validCommissions && validLogoTemplates && validMarketplaceItems && validAnnouncements
}
