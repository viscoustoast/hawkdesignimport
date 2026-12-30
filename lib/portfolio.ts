export const commissionScopeOptions = [
  { value: 'Universal', label: 'Universal' },
  { value: 'Thumbnail', label: 'Thumbnails' },
  { value: 'Icon', label: 'Icons' },
  { value: 'Logo', label: 'Logos' },
  { value: 'Render', label: 'Renders' },
] as const

export type CommissionScope = (typeof commissionScopeOptions)[number]['value']
export type PortfolioKind = Exclude<CommissionScope, 'Universal'>

export type PortfolioItem = {
  src: string
  title: string
  kind: PortfolioKind
  width: number
  height: number
  folder?: string
  commission?: string
}

export type LogoTemplate = {
  title: string
  src: string
  details?: string
  customizable?: string
}

export const thumbnailsAndIcons: PortfolioItem[] = [
  { src: '/images/portfolio/task-force-2.png', title: 'Task Force II — Squad', kind: 'Thumbnail', width: 2250, height: 1080 },
  { src: '/images/portfolio/tf2-game-icon.png', title: 'Task Force II — Game Icon', kind: 'Icon', width: 1080, height: 1080 },
  { src: '/images/portfolio/tf2-banner-1.png', title: 'Task Force II — Laser Sight', kind: 'Thumbnail', width: 1920, height: 1080 },
  { src: '/images/portfolio/task-force-icon.png', title: 'Task Force II — Emblem', kind: 'Icon', width: 1080, height: 1080 },
  { src: '/images/portfolio/tf2-banner-2.png', title: 'Task Force II — Forest Light', kind: 'Thumbnail', width: 1920, height: 1080 },
  { src: '/images/portfolio/arc-themis-icon.png', title: 'ARC-Themis — Cover', kind: 'Icon', width: 1080, height: 1080 },
  { src: '/images/portfolio/arc-themis.png', title: 'ARC-Themis — Centurion Order', kind: 'Thumbnail', width: 1920, height: 1080 },
  { src: '/images/portfolio/site-jacoby.png', title: 'Site Jacoby — The New Beginning', kind: 'Thumbnail', width: 1920, height: 1080 },
  { src: '/images/portfolio/themis-justified-order.png', title: 'Themis — Justified Order', kind: 'Thumbnail', width: 1920, height: 1080 },
  { src: '/images/portfolio/o5-council.png', title: 'SCP: Roleplay — The O5 Council', kind: 'Thumbnail', width: 1920, height: 1080 },
  { src: '/images/portfolio/tf2-banner-3.png', title: 'Task Force II — Split Light', kind: 'Thumbnail', width: 1920, height: 1080 },
  { src: '/images/portfolio/alpha-1.png', title: 'Alpha-1 — Red Right Hand', kind: 'Thumbnail', width: 1920, height: 1080 },
  { src: '/images/portfolio/chaos-command.png', title: 'The Chaos Command', kind: 'Thumbnail', width: 1920, height: 1080 },
  { src: '/images/portfolio/nu-7.png', title: 'MTF Nu-7 — Hammer Down', kind: 'Thumbnail', width: 1920, height: 1080 },
]

export const logos: PortfolioItem[] = []

const renderFiles = [
  ['a1', 'Alpha-1 Operative'],
  ['a1u', 'Alpha-1 Operative — Unmasked'],
  ['b7u', 'Beta-7 Operative'],
  ['ci', 'Chaos Insurgency Operative'],
  ['ciu', 'Chaos Insurgency — Red Tiger'],
  ['ia', 'Internal Affairs Agent'],
  ['iau', 'Internal Affairs — Field Agent'],
  ['e11', 'Epsilon-11 Operative'],
  ['e11u', 'Epsilon-11 — Night Ops'],
  ['isd', 'ISD Operative'],
  ['isdu', 'ISD — Breacher'],
  ['rrt', 'Rapid Response Team'],
  ['nu7', 'Nu-7 Rifleman'],
  ['nu7u', 'Nu-7 — Grenadier'],
  ['rrtu', 'Rapid Response Team — Night Vision'],
  ['sd', 'Security Department Officer'],
  ['sdu', 'Security Department — P90'],
  ['u11-captain', 'Unit-11 Captain'],
  ['u11-captain-m', 'Unit-11 Captain — Gold'],
  ['u11-recruit', 'Unit-11 Recruit'],
  ['u11-recruit-master', 'Unit-11 Recruit Master'],
  ['ia-red', 'Internal Affairs — Crimson'],
  ['cxi', 'Chaos Insurgency — Woodland'],
  ['goc', 'Global Occult Coalition'],
  ['ad', 'Administrative Department'],
  ['et', 'Engineering & Technical'],
  ['jacoby-ci', 'Site Jacoby — Chaos Insurgency'],
  ['jacoby-ia', 'Site Jacoby — Internal Affairs'],
  ['jacoby-sd', 'Site Jacoby — Security Department'],
  ['jacoby-md', 'Site Jacoby — Medical Department'],
  ['jacoby-rrt', 'Site Jacoby — Rapid Response Team'],
  ['jacoby-mtf', 'Site Jacoby — Mobile Task Force'],
  ['jacoby-cafeteria', 'Site Jacoby — Cafeteria Staff'],
  ['rrt-camo', 'Rapid Response Team — Red Optics'],
  ['scd', 'Scientific Department Researcher'],
  ['ad-agent', 'Administrative Department — Agent'],
  ['cd', 'Class-D — Armed Escapee'],
  ['sd-helmet', 'Security Department — Tactical'],
  ['jacoby-k25', 'Site Jacoby — Night Operator'],
  ['isd-redo', 'ISD — Winter Camo'],
  ['jacoby-rsa', 'Site Jacoby — Multicam Operator'],
  ['goc-beret', 'Global Occult Coalition — Beret'],
  ['jacoby-cd', 'Site Jacoby — Class-D'],
] as const

export const renders: PortfolioItem[] = renderFiles.map(([file, title]) => ({
  src: `/images/renders/${file}.png`,
  title,
  kind: 'Render',
  width: 1000,
  height: 1000,
}))

export const pricing = [
  { name: 'Render', usd: 3, robux: '450–500' },
  { name: 'Icon', usd: 12, robux: '1,500' },
  { name: 'Thumbnail', usd: 18, robux: '2,250' },
]
