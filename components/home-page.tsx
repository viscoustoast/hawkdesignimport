'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { AboutSection } from '@/components/about-section'
import { EntryGate } from '@/components/entry-gate'
import { AdminPanel } from '@/components/admin-panel'
import { CommissionSection } from '@/components/commission-section'
import { IntroSection } from '@/components/intro-section'
import { PointerEffects } from '@/components/pointer-effects'
import { SiteHeader } from '@/components/site-header'
import { TopographyBackground } from '@/components/topography-background'
import { VouchesSection } from '@/components/vouches-section'
import { WorkSection } from '@/components/work-section'
import { colorThemes, defaultSiteContent, siteSectionOrder, type AdminContent, type SiteColorTheme } from '@/lib/site-content'

export function HomePage({ initialContent, startEntered = false }: { initialContent: AdminContent; startEntered?: boolean }) {
  const [content, setContent] = useState(initialContent)
  const [adminOpen, setAdminOpen] = useState(false)
  const [entered, setEntered] = useState(startEntered)
  const [themeOverride, setThemeOverride] = useState<SiteColorTheme | null>(null)
  const savedTheme: SiteColorTheme = content.colorTheme && Object.hasOwn(colorThemes, content.colorTheme) ? content.colorTheme : 'midnight'
  const colorTheme = themeOverride ?? savedTheme
  const isLightTheme = colorTheme === 'winter' || colorTheme === 'christmas'
  const isChristmasTheme = colorTheme === 'christmas'
  const theme = colorThemes[colorTheme]
  const sectionContent = {
    about: <AboutSection about={content.about ?? defaultSiteContent.about!} profileImage={content.profileImage ?? '/images/profile.png'} />,
    work: <WorkSection pricingItems={content.pricing} portfolioItems={content.portfolioItems} folders={content.folders} commissions={content.commissions} commissionScopes={content.commissionScopes} commissionSlugs={content.commissionSlugs} logoTemplates={content.logoTemplates} announcements={content.announcements ?? []} copy={content.siteCopy} />,
    reviews: <VouchesSection vouches={content.vouches} copy={content.siteCopy} />,
    commission: <CommissionSection copy={content.siteCopy} />,
  }
  const sectionOrder = content.sectionOrder ?? defaultSiteContent.sectionOrder ?? [...siteSectionOrder]
  const themeStyle = {
    '--site-canvas': theme.canvas,
    '--site-header': theme.header,
    '--site-accent': theme.accent,
    '--site-accent-foreground': theme.accentForeground,
    '--site-panel': theme.panel,
    '--site-panel-strong': theme.panelStrong,
    '--site-outline': theme.outline,
    '--site-outline-strong': theme.outlineStrong,
    '--site-glow': theme.glow,
  } as CSSProperties

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.shiftKey && event.key.toLowerCase() === 'h') {
        event.preventDefault()
        setAdminOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    const revealElements = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let observer: IntersectionObserver | null = null
    if (!reduceMotion && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const element = entry.target as HTMLElement
          if (entry.isIntersecting) {
            element.dataset.revealState = 'visible'
            observer?.unobserve(element)
          } else {
            element.dataset.revealState = 'pending'
          }
        })
      }, { threshold: 0.01, rootMargin: '0px 0px -24px 0px' })
    }

    revealElements.forEach((element) => observer?.observe(element))

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      observer?.disconnect()
    }
  }, [])

  return (
    <div className={`relative min-h-svh ${content.cursorEnabled !== false ? 'custom-cursor-active' : ''}`} data-color-theme={isLightTheme ? 'winter' : colorTheme} data-seasonal={isChristmasTheme ? 'christmas' : undefined} data-glow-mode={content.glowEnabled === false ? 'off' : 'on'} style={themeStyle}>
      {entered && <TopographyBackground colorTheme={colorTheme} seasonal={isChristmasTheme} />}
      <div inert={!entered} aria-hidden={!entered}>
        <PointerEffects enabled={content.cursorEnabled !== false} />
        <SiteHeader
          title={content.title}
          copy={content.siteCopy ?? defaultSiteContent.siteCopy}
          colorTheme={isLightTheme ? 'winter' : 'midnight'}
          onToggleTheme={() => setThemeOverride(isLightTheme ? 'midnight' : 'winter')}
        />
        <main className="relative z-10">
          <IntroSection title={content.title} intro={content.intro} profileImage={content.profileImage ?? '/images/profile.png'} copy={content.siteCopy} />
          {sectionOrder.map((section) => <div key={section}>{sectionContent[section]}</div>)}
        </main>
        {adminOpen && <AdminPanel content={content} onChange={setContent} onClose={() => setAdminOpen(false)} />}
      </div>
      {!entered && <EntryGate colorTheme={isLightTheme ? 'winter' : colorTheme} seasonal={isChristmasTheme} onEnter={() => setEntered(true)} />}
    </div>
  )
}
