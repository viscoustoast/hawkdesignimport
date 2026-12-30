'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { TopographyBackground } from '@/components/topography-background'
import { colorThemes, type AdminContent, type SiteColorTheme } from '@/lib/site-content'

export function CommissionDetailPage({ name, items, content }: { name: string; items: AdminContent['portfolioItems']; content: AdminContent }) {
  const colorTheme: SiteColorTheme = content.colorTheme && Object.hasOwn(colorThemes, content.colorTheme) ? content.colorTheme : 'midnight'
  const isLightTheme = colorTheme === 'winter' || colorTheme === 'christmas'
  const isChristmasTheme = colorTheme === 'christmas'
  const theme = colorThemes[colorTheme]
  const themeStyle = {
    '--site-canvas': theme.canvas,
    '--site-accent': theme.accent,
    '--site-accent-foreground': theme.accentForeground,
    '--site-panel': theme.panel,
    '--site-outline': theme.outline,
    '--site-outline-strong': theme.outlineStrong,
  } as CSSProperties

  return (
    <div className="relative min-h-svh bg-[var(--site-canvas)] text-white" data-color-theme={isLightTheme ? 'winter' : colorTheme} data-seasonal={isChristmasTheme ? 'christmas' : undefined} style={themeStyle}>
      <TopographyBackground colorTheme={colorTheme} seasonal={isChristmasTheme} />
      <main className="relative z-10 mx-auto flex min-h-svh w-full max-w-7xl flex-col px-5 pb-12 pt-6 sm:px-8 sm:pt-8">
        <Link href="/?from=commission" className="inline-flex w-fit items-center rounded-full border border-[var(--site-outline)] bg-black/25 px-4 py-2.5 text-sm text-white/75 backdrop-blur-md transition-colors hover:border-[var(--site-outline-strong)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--site-accent)]">
          Return to Main Website
        </Link>
        <section aria-labelledby="commission-title" className="mt-12 sm:mt-16">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-[var(--site-accent)]">Commission</p>
          <h1 id="commission-title" className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-6xl">{name}</h1>
          {items.length > 0 ? (
            <ul className="mt-8 grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, index) => (
                <li key={`${item.src}-${item.title}-${index}`} className="overflow-hidden rounded-xl border border-[var(--site-outline)] bg-[var(--site-panel)]">
                  <Image src={item.src} alt={item.title} width={item.width} height={item.height} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" unoptimized className="h-auto w-full" />
                  <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                    <h2 className="min-w-0 truncate text-sm font-medium">{item.title}</h2>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-white/50">{item.kind}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 text-sm leading-relaxed text-white/60">Artwork for this commission will appear here.</p>
          )}
        </section>
      </main>
    </div>
  )
}
