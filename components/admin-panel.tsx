'use client'

import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import Image from 'next/image'
import { ArrowDown, ArrowUp, ChevronDown, X, Plus, Trash2, Save, Upload } from 'lucide-react'
import { AdminPortfolioPoster } from './admin-portfolio-poster'
import { AdminDiscordEmbedEditor } from './admin-discord-embed'
import type { Vouch } from './vouches-section'
import { commissionScopeOptions, type CommissionScope, type LogoTemplate, type PortfolioItem } from '@/lib/portfolio'
import { colorThemes, defaultSiteContent, siteSectionLabels, siteSectionOrder, slugifyCommissionName, type AdminContent, type MarketplaceListing, type SiteAnnouncement, type SiteColorTheme, type SiteSectionId } from '@/lib/site-content'

type AdminPanelProps = { content: AdminContent; onChange: (content: AdminContent) => void; onClose: () => void }

const inputClass = 'min-w-0 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-white/50'

function AdminTextField({ label, value, onChange, multiline = false }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean }) {
  return <label className="grid gap-2 text-sm text-white/70">{label}{multiline ? <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={3} className={`${inputClass} resize-y`} /> : <input value={value} onChange={(event) => onChange(event.target.value)} className={inputClass} />}</label>
}

function withAppearanceDefaults(content: AdminContent): AdminContent {
  const commissions = [...new Set([...(content.commissions ?? []), ...content.portfolioItems.map((item) => item.commission).filter((name): name is string => Boolean(name))])]

  return {
    ...content,
    commissions,
    profileImage: content.profileImage?.trim() ? content.profileImage : '/images/profile.png',
    discordEmbed: content.discordEmbed ?? defaultSiteContent.discordEmbed!,
    colorTheme: content.colorTheme && Object.hasOwn(colorThemes, content.colorTheme) ? content.colorTheme : 'midnight',
    about: content.about ?? defaultSiteContent.about!,
    siteCopy: content.siteCopy ?? defaultSiteContent.siteCopy!,
    announcements: content.announcements ?? [],
    cursorEnabled: content.cursorEnabled ?? true,
    glowEnabled: content.glowEnabled ?? true,
    sectionOrder: content.sectionOrder?.length === siteSectionOrder.length && new Set(content.sectionOrder).size === siteSectionOrder.length && content.sectionOrder.every((section) => siteSectionOrder.includes(section)) ? content.sectionOrder : [...siteSectionOrder],
    commissionScopes: Object.fromEntries(commissions.map((name) => [name, content.commissionScopes?.[name] ?? 'Universal'])) as Record<string, CommissionScope>,
  }
}

export function AdminPanel({ content, onChange, onClose }: AdminPanelProps) {
  const [draft, setDraft] = useState(() => withAppearanceDefaults(content))
  const [accessKey, setAccessKey] = useState('')
  const [keyError, setKeyError] = useState('')
  const [activeSection, setActiveSection] = useState<'Content' | 'About' | 'Layout' | 'Portfolio' | 'Pricing' | 'Announcements' | 'Reviews' | 'Discord'>('Content')
  useEffect(() => setDraft(withAppearanceDefaults(content)), [content])
  const about = draft.about ?? defaultSiteContent.about!
  const siteCopy = draft.siteCopy ?? defaultSiteContent.siteCopy!
  const discordEmbed = draft.discordEmbed ?? defaultSiteContent.discordEmbed!
  const updateAbout = (key: keyof NonNullable<AdminContent['about']>, value: NonNullable<AdminContent['about']>[keyof NonNullable<AdminContent['about']>]) => update('about', { ...about, [key]: value })
  const updateSiteCopy = (key: keyof NonNullable<AdminContent['siteCopy']>, value: NonNullable<AdminContent['siteCopy']>[keyof NonNullable<AdminContent['siteCopy']>]) => update('siteCopy', { ...siteCopy, [key]: value })
  const updateDiscordEmbed = (value: NonNullable<AdminContent['discordEmbed']>) => update('discordEmbed', value)
  const logoTemplates = draft.logoTemplates ?? []
  const commissionNames = draft.commissions ?? []
  const commissionScopes = draft.commissionScopes ?? {}
  const commissionSlugs = draft.commissionSlugs ?? {}
  const update = <K extends keyof AdminContent>(key: K, value: AdminContent[K]) => setDraft((current) => ({ ...current, [key]: value }))
  const sectionOrder = draft.sectionOrder ?? [...siteSectionOrder]
  const moveSection = (index: number, direction: -1 | 1) => {
    const destination = index + direction
    if (destination < 0 || destination >= sectionOrder.length) return
    const reordered = [...sectionOrder]
    ;[reordered[index], reordered[destination]] = [reordered[destination], reordered[index]]
    update('sectionOrder', reordered)
  }
  const updateVouch = (index: number, key: keyof Vouch, value: string) => update('vouches', draft.vouches.map((item, i) => i === index ? { ...item, [key]: key === 'rating' ? Math.max(1, Math.min(5, Number(value) || 1)) : value } : item))
  const [saving, setSaving] = useState(false)
  const updateItem = (index: number, key: keyof PortfolioItem, value: string) => update('portfolioItems', draft.portfolioItems.map((item, i) => i === index ? { ...item, [key]: key === 'width' || key === 'height' ? Number(value) || 800 : value, ...(key === 'commission' && value ? { folder: '' } : {}) } : item))
  const updateLogoTemplate = (index: number, key: keyof LogoTemplate, value: string) => update('logoTemplates', logoTemplates.map((template, i) => i === index ? { ...template, [key]: value } : template))
  const announcements = draft.announcements ?? []
  const announcementSections = [...new Set(draft.pricing.map((item) => item.name.trim()).filter(Boolean))]
  const updateAnnouncement = (index: number, key: keyof SiteAnnouncement, value: string | number | boolean | undefined) => setDraft((current) => ({ ...current, announcements: (current.announcements ?? []).map((item, i) => i === index ? { ...item, [key]: value } : item) }))
  const addAnnouncement = () => setDraft((current) => ({ ...current, announcements: [...(current.announcements ?? []), { active: true, type: 'Update', section: 'All services', message: 'Share what’s new with your clients.' }] }))
  const addLogoTemplate = () => {
    const name = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta', 'Eta', 'Theta', 'Iota', 'Kappa'][logoTemplates.length] ?? String(logoTemplates.length + 1)
    update('logoTemplates', [...logoTemplates, { title: `Template ${name}`, src: '', details: '', customizable: '' }])
  }
  const addPortfolioItem = (kind: PortfolioItem['kind']) => {
    const dimensions = kind === 'Thumbnail' ? { width: 1920, height: 1080 } : kind === 'Logo' ? { width: 1200, height: 900 } : { width: 1080, height: 1080 }
    update('portfolioItems', [...draft.portfolioItems, { title: `New ${kind.toLowerCase()}`, kind, src: '', ...dimensions, folder: '', commission: '' }])
  }
  const updateCommissionName = (index: number, name: string) => {
    const previousName = commissionNames[index]
    const nextScopes = { ...commissionScopes }
    const nextSlugs = { ...commissionSlugs }
    const scope = nextScopes[previousName] ?? 'Universal'
    delete nextScopes[previousName]
    nextScopes[name] = scope
    if (nextSlugs[previousName] !== undefined) {
      nextSlugs[name] = nextSlugs[previousName]
      delete nextSlugs[previousName]
    }
    update('commissions', commissionNames.map((commission, currentIndex) => currentIndex === index ? name : commission))
    update('commissionScopes', nextScopes)
    update('commissionSlugs', nextSlugs)
    update('portfolioItems', draft.portfolioItems.map((item) => item.commission === previousName ? { ...item, commission: name } : item))
  }
  const updateCommissionSlug = (name: string, slug: string) => update('commissionSlugs', { ...commissionSlugs, [name]: slug })
  const updateCommissionScope = (index: number, scope: CommissionScope) => {
    const name = commissionNames[index]
    update('commissionScopes', { ...commissionScopes, [name]: scope })
    update('portfolioItems', draft.portfolioItems.map((item) => item.commission === name && scope !== 'Universal' && item.kind !== scope ? { ...item, commission: '', folder: '' } : item))
  }
  const removeCommission = (index: number) => {
    const removedName = commissionNames[index]
    const nextScopes = { ...commissionScopes }
    const nextSlugs = { ...commissionSlugs }
    delete nextScopes[removedName]
    delete nextSlugs[removedName]
    update('commissions', commissionNames.filter((_, currentIndex) => currentIndex !== index))
    update('commissionScopes', nextScopes)
    update('commissionSlugs', nextSlugs)
    update('portfolioItems', draft.portfolioItems.map((item) => item.commission === removedName ? { ...item, commission: '' } : item))
  }

  async function saveChanges() {
    if (!draft.profileImage?.trim()) {
      setKeyError('Add a profile picture URL or restore the default image before saving.')
      return
    }
    if (draft.portfolioItems.some((item) => !item.src.trim()) || logoTemplates.some((template) => !template.src.trim())) {
      setKeyError('Upload an image or enter a direct image URL for each portfolio item and logo template before saving.')
      return
    }
    if (announcements.some((item) => (item.type === 'Discount' || item.discountPercent !== undefined) && (!item.discountPercent || !item.until))) {
      setKeyError('Set a discount percentage and end date for each discount or percentage-based offer before saving.')
      return
    }

    setSaving(true)
    setKeyError('')
    try {
      const response = await fetch('/api/site-content', {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${accessKey}`,
        },
        body: JSON.stringify(draft),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) throw new Error(result?.error ?? 'Changes could not be saved. Try again.')
      onChange(result?.content ?? draft)
      onClose()
    } catch (error) {
      setKeyError(error instanceof Error ? error.message : 'Changes could not be saved. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-sm sm:p-5 md:items-center">
    <section aria-label="Admin editor" className="my-3 max-h-[94vh] w-full max-w-6xl overflow-y-auto rounded-2xl border border-white/15 bg-zinc-950 p-4 shadow-2xl sm:my-5 sm:p-7 lg:p-9">
      <div className="flex items-start justify-between gap-4"><div><p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/40">Admin mode</p><h2 className="mt-2 text-2xl font-semibold text-white">Edit site content</h2><p className="mt-1 text-sm text-white/50">Save changes to publish content. Uploaded files are stored permanently in your site&apos;s media storage and image URLs are saved in the site database. Temporary v0 chat image links are copied into your site storage when you save.</p></div><button type="button" onClick={onClose} className="rounded-full p-2 text-white/50 hover:bg-white/10 hover:text-white" aria-label="Close admin editor"><X className="size-5" /></button></div>
      <div className="mt-8">
        <nav aria-label="Admin sections" role="tablist" className="sticky top-0 z-10 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-zinc-950/95 p-1 shadow-lg backdrop-blur sm:grid-cols-4 xl:grid-cols-8">
          {(['Content', 'About', 'Layout', 'Portfolio', 'Pricing', 'Announcements', 'Reviews', 'Discord'] as const).map((section) => (
            <button key={section} id={`admin-tab-${section.toLowerCase()}`} type="button" role="tab" aria-selected={activeSection === section} aria-controls="admin-section-panel" onClick={() => setActiveSection(section)} className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${activeSection === section ? 'bg-white text-black shadow-sm' : 'text-white/55 hover:bg-white/[0.06] hover:text-white'}`}>
              {section}
            </button>
          ))}
        </nav>
        <section id="admin-section-panel" role="tabpanel" aria-labelledby={`admin-tab-${activeSection.toLowerCase()}`} className="mt-4 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-5">
          <header className="rounded-xl border border-white/10 bg-black px-5 py-6 text-center sm:py-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">Site manager</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{activeSection === 'Content' ? 'Site content' : activeSection === 'About' ? 'About section' : activeSection === 'Layout' ? 'Layout & copy' : activeSection === 'Portfolio' ? 'Portfolio library' : activeSection === 'Pricing' ? 'Pricing' : activeSection === 'Announcements' ? 'Announcements & offers' : activeSection === 'Reviews' ? 'Client reviews' : 'Discord link preview'}</h3>
            <p className="mx-auto mt-2 max-w-lg text-sm text-white/50">{activeSection === 'Content' ? 'Adjust your identity, introduction, and theme.' : activeSection === 'About' ? 'Edit your story, statistics, and design principles.' : activeSection === 'Layout' ? 'Edit every section label, call to action, and visual effect.' : activeSection === 'Portfolio' ? 'Organize all artwork into folders and client commissions.' : activeSection === 'Pricing' ? 'Keep service tiers and rates up to date.' : activeSection === 'Announcements' ? 'Publish updates, new template notices, offers, and section-specific discounts.' : activeSection === 'Reviews' ? 'Manage client feedback shown on your site.' : 'Customize the title, description, image, and accent color people see when sharing your link.'}</p>
          </header>
          <div className={`mt-5 grid gap-5 ${activeSection === 'Content' || activeSection === 'Portfolio' ? 'lg:grid-cols-2' : ''}`}>
            {activeSection === 'Content' && <>
              <EditorList title="Site appearance">
                <label className="grid gap-2 text-sm text-white/70">Color theme
                  <select aria-label="Site color theme" value={draft.colorTheme ?? 'midnight'} onChange={(event) => update('colorTheme', event.target.value as SiteColorTheme)} className={inputClass}>
                    {Object.entries(colorThemes).map(([value, theme]) => <option key={value} value={value}>{theme.label}</option>)}
                  </select>
                  <span className="text-xs text-white/45">{colorThemes[draft.colorTheme ?? 'midnight'].description}</span>
                </label>
                <ProfileImageEditor src={draft.profileImage ?? '/images/profile.png'} accessKey={accessKey} onUpdate={(value) => update('profileImage', value)} />
                <label className="flex items-center gap-3 text-sm text-white/70"><input type="checkbox" checked={draft.cursorEnabled !== false} onChange={(event) => update('cursorEnabled', event.target.checked)} className="size-4 accent-white" />Custom cursor</label>
                <label className="flex items-center gap-3 text-sm text-white/70"><input type="checkbox" checked={draft.glowEnabled !== false} onChange={(event) => update('glowEnabled', event.target.checked)} className="size-4 accent-white" />Pointer-following card glow</label>
              </EditorList>
              <EditorList title="Hero copy"><label className="grid gap-2 text-sm text-white/70">Hero title<input value={draft.title} onChange={(e) => update('title', e.target.value)} className={inputClass} /></label><label className="grid gap-2 text-sm text-white/70">Introduction copy<textarea value={draft.intro} onChange={(e) => update('intro', e.target.value)} rows={3} className={`${inputClass} resize-y`} /></label></EditorList>
              <div className="lg:col-span-2"><AdminPortfolioPoster items={draft.portfolioItems} sources={draft.posterImageSources ?? []} onChange={(sources) => update('posterImageSources', sources)} /></div>
            </>}
            {activeSection === 'Discord' && <AdminDiscordEmbedEditor value={discordEmbed} accessKey={accessKey} onChange={updateDiscordEmbed} />}
            {activeSection === 'About' && <>
              <EditorList title="About heading and biography">
                <AdminTextField label="Section heading" value={about.title} onChange={(value) => updateAbout('title', value)} />
                <AdminTextField label="Section subtitle" value={about.subtitle} onChange={(value) => updateAbout('subtitle', value)} />
                {about.paragraphs.map((paragraph, index) => <div key={`about-paragraph-${index}`} className="flex items-start gap-2"><div className="flex-1"><AdminTextField label={`Biography paragraph ${index + 1}`} value={paragraph} multiline onChange={(value) => updateAbout('paragraphs', about.paragraphs.map((item, i) => i === index ? value : item))} /></div><button type="button" onClick={() => updateAbout('paragraphs', about.paragraphs.filter((_, i) => i !== index))} className="mt-7 px-2 text-white/35 hover:text-red-300" aria-label={`Remove biography paragraph ${index + 1}`}><Trash2 className="size-4" /></button></div>)}
                <button type="button" onClick={() => updateAbout('paragraphs', [...about.paragraphs, 'Write a short introduction.'])} className="inline-flex items-center gap-2 text-xs text-white/60 hover:text-white"><Plus className="size-4" /> Add paragraph</button>
              </EditorList>
              <EditorList title="Statistics" addLabel="Add statistic" onAdd={() => updateAbout('stats', [...about.stats, { value: '0+', label: 'New stat' }])}>
                {about.stats.map((stat, index) => <div key={`about-stat-${index}`} className="grid grid-cols-[1fr_1.5fr_auto] gap-2"><input aria-label={`Statistic ${index + 1} value`} value={stat.value} onChange={(event) => updateAbout('stats', about.stats.map((item, i) => i === index ? { ...item, value: event.target.value } : item))} className={inputClass} /><input aria-label={`Statistic ${index + 1} label`} value={stat.label} onChange={(event) => updateAbout('stats', about.stats.map((item, i) => i === index ? { ...item, label: event.target.value } : item))} className={inputClass} /><button type="button" onClick={() => updateAbout('stats', about.stats.filter((_, i) => i !== index))} className="px-2 text-white/35 hover:text-red-300" aria-label={`Remove statistic ${index + 1}`}><Trash2 className="size-4" /></button></div>)}
              </EditorList>
              <EditorList title="Design principles" addLabel="Add principle" onAdd={() => updateAbout('strengths', [...about.strengths, { title: 'New principle', description: 'Describe what clients can expect.' }])}>
                {about.strengths.map((strength, index) => <div key={`about-strength-${index}`} className="flex items-start gap-2 rounded-xl border border-white/10 p-3"><div className="grid flex-1 gap-2"><input aria-label={`Principle ${index + 1} title`} value={strength.title} onChange={(event) => updateAbout('strengths', about.strengths.map((item, i) => i === index ? { ...item, title: event.target.value } : item))} className={inputClass} /><textarea aria-label={`Principle ${index + 1} description`} value={strength.description} onChange={(event) => updateAbout('strengths', about.strengths.map((item, i) => i === index ? { ...item, description: event.target.value } : item))} rows={2} className={`${inputClass} resize-y`} /></div><button type="button" onClick={() => updateAbout('strengths', about.strengths.filter((_, i) => i !== index))} className="px-2 text-white/35 hover:text-red-300" aria-label={`Remove principle ${index + 1}`}><Trash2 className="size-4" /></button></div>)}
              </EditorList>
            </>}
            {activeSection === 'Layout' && <>
              <EditorList title="Main section order">
                <p className="text-xs leading-relaxed text-white/45">Reorder the page sections without changing any of their content.</p>
                <ol className="grid gap-2">
                  {sectionOrder.map((section, index) => (
                    <li key={section} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.025] px-3 py-2.5">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/10 font-mono text-xs text-white/60">{String(index + 1).padStart(2, '0')}</span>
                      <span className="flex-1 text-sm text-white/80">{siteSectionLabels[section]}</span>
                      <button type="button" onClick={() => moveSection(index, -1)} disabled={index === 0} aria-label={`Move ${siteSectionLabels[section]} up`} className="rounded-md p-2 text-white/55 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-25"><ArrowUp className="size-4" /></button>
                      <button type="button" onClick={() => moveSection(index, 1)} disabled={index === sectionOrder.length - 1} aria-label={`Move ${siteSectionLabels[section]} down`} className="rounded-md p-2 text-white/55 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-25"><ArrowDown className="size-4" /></button>
                    </li>
                  ))}
                </ol>
              </EditorList>
              <EditorList title="Brand and hero">
                <AdminTextField label="Header tagline" value={siteCopy.headerTagline} onChange={(value) => updateSiteCopy('headerTagline', value)} />
                <AdminTextField label="About navigation label" value={siteCopy.navAbout} onChange={(value) => updateSiteCopy('navAbout', value)} />
                <AdminTextField label="Work navigation label" value={siteCopy.navWork} onChange={(value) => updateSiteCopy('navWork', value)} />
                <AdminTextField label="Reviews navigation label" value={siteCopy.navVouches} onChange={(value) => updateSiteCopy('navVouches', value)} />
                <AdminTextField label="Process navigation label" value={siteCopy.navProcess} onChange={(value) => updateSiteCopy('navProcess', value)} />
                <AdminTextField label="Header button label" value={siteCopy.navCommission} onChange={(value) => updateSiteCopy('navCommission', value)} />
                <AdminTextField label="Hero eyebrow" value={siteCopy.heroLabel} onChange={(value) => updateSiteCopy('heroLabel', value)} />
                <AdminTextField label="Primary button label" value={siteCopy.primaryCta} onChange={(value) => updateSiteCopy('primaryCta', value)} />
                <AdminTextField label="Secondary button label" value={siteCopy.secondaryCta} onChange={(value) => updateSiteCopy('secondaryCta', value)} />
              </EditorList>
              <EditorList title="Pricing section">
                <AdminTextField label="Section heading" value={siteCopy.workTitle} onChange={(value) => updateSiteCopy('workTitle', value)} />
                <AdminTextField label="Section description" value={siteCopy.workDescription} multiline onChange={(value) => updateSiteCopy('workDescription', value)} />
                <AdminTextField label="Pricing scope note" value={siteCopy.pricingScopeNote} multiline onChange={(value) => updateSiteCopy('pricingScopeNote', value)} />
                <AdminTextField label="Payment methods label" value={siteCopy.paymentMethodsLabel} onChange={(value) => updateSiteCopy('paymentMethodsLabel', value)} />
                <AdminTextField label="Tax note" value={siteCopy.taxNote} onChange={(value) => updateSiteCopy('taxNote', value)} />
              </EditorList>
              <EditorList title="Vouches section">
                <AdminTextField label="Section heading" value={siteCopy.vouchesTitle} onChange={(value) => updateSiteCopy('vouchesTitle', value)} />
                <AdminTextField label="Section description" value={siteCopy.vouchesDescription} multiline onChange={(value) => updateSiteCopy('vouchesDescription', value)} />
              </EditorList>
              <EditorList title="Commission section">
                <AdminTextField label="Section heading" value={siteCopy.commissionTitle} onChange={(value) => updateSiteCopy('commissionTitle', value)} />
                <AdminTextField label="Section description" value={siteCopy.commissionDescription} multiline onChange={(value) => updateSiteCopy('commissionDescription', value)} />
                <AdminTextField label="Call-to-action heading" value={siteCopy.commissionCtaTitle} onChange={(value) => updateSiteCopy('commissionCtaTitle', value)} />
                <AdminTextField label="Call-to-action description" value={siteCopy.commissionCtaDescription} multiline onChange={(value) => updateSiteCopy('commissionCtaDescription', value)} />
                <AdminTextField label="Discord handle" value={siteCopy.contactHandle} onChange={(value) => updateSiteCopy('contactHandle', value)} />
                <AdminTextField label="Call-to-action button" value={siteCopy.commissionCtaLabel} onChange={(value) => updateSiteCopy('commissionCtaLabel', value)} />
                <AdminTextField label="Footer label" value={siteCopy.footerLabel} onChange={(value) => updateSiteCopy('footerLabel', value)} />
              </EditorList>
              <EditorList title="Commission steps" addLabel="Add process step" onAdd={() => updateSiteCopy('processSteps', [...siteCopy.processSteps, { title: 'New step', description: 'Describe this step.' }])}>
                {siteCopy.processSteps.map((step, index) => <div key={`process-step-${index}`} className="flex items-start gap-2 rounded-xl border border-white/10 p-3"><div className="grid flex-1 gap-2"><input aria-label={`Process step ${index + 1} title`} value={step.title} onChange={(event) => updateSiteCopy('processSteps', siteCopy.processSteps.map((item, i) => i === index ? { ...item, title: event.target.value } : item))} className={inputClass} /><textarea aria-label={`Process step ${index + 1} description`} value={step.description} onChange={(event) => updateSiteCopy('processSteps', siteCopy.processSteps.map((item, i) => i === index ? { ...item, description: event.target.value } : item))} rows={2} className={`${inputClass} resize-y`} /></div><button type="button" onClick={() => updateSiteCopy('processSteps', siteCopy.processSteps.filter((_, i) => i !== index))} className="px-2 text-white/35 hover:text-red-300" aria-label={`Remove process step ${index + 1}`}><Trash2 className="size-4" /></button></div>)}
              </EditorList>
            </>}
            {activeSection === 'Announcements' && <EditorList title="Announcements" addLabel="Add announcement" onAdd={addAnnouncement}>
              <p className="text-xs leading-relaxed text-white/45">Create updates, template releases, and offers. A discount or percentage-based offer changes only the selected pricing section and shows the original and reduced prices.</p>
              {announcements.length === 0 && <p className="rounded-xl border border-dashed border-white/10 px-4 py-5 text-sm text-white/40">No announcements yet. Add one to publish your latest news or offers.</p>}
              {announcements.map((item, index) => <article key={`announcement-${index}`} className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-4">
                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto] sm:items-end">
                  <label className="grid gap-1 text-xs text-white/50">Announcement type<select aria-label={`Announcement ${index + 1} type`} value={item.type} onChange={(event) => {
                    const type = event.target.value as SiteAnnouncement['type']
                    updateAnnouncement(index, 'type', type)
                    if (type === 'Discount' && !item.discountPercent) updateAnnouncement(index, 'discountPercent', 10)
                    if (type === 'Update' || type === 'New template') {
                      updateAnnouncement(index, 'discountPercent', undefined)
                      updateAnnouncement(index, 'until', undefined)
                    }
                  }} className={inputClass}><option>Update</option><option>New template</option><option>Offer</option><option>Discount</option></select></label>
                  <label className="grid gap-1 text-xs text-white/50">Applies to<select aria-label={`Announcement ${index + 1} section`} value={item.section} onChange={(event) => updateAnnouncement(index, 'section', event.target.value)} className={inputClass}><option>All services</option>{announcementSections.map((section) => <option key={section}>{section}</option>)}</select></label>
                  <label className="flex items-center gap-2 pb-2 text-xs text-white/65"><input type="checkbox" checked={item.active} onChange={(event) => updateAnnouncement(index, 'active', event.target.checked)} className="size-4 accent-white" />Published</label>
                  <button type="button" onClick={() => update('announcements', announcements.filter((_, currentIndex) => currentIndex !== index))} className="px-2 pb-2 text-white/35 hover:text-red-300" aria-label={`Remove announcement ${index + 1}`}><Trash2 className="size-4" /></button>
                </div>
                <label className="grid gap-1 text-xs text-white/50">Announcement message<textarea aria-label={`Announcement ${index + 1} message`} maxLength={500} rows={2} value={item.message} onChange={(event) => updateAnnouncement(index, 'message', event.target.value)} className={`${inputClass} resize-y`} /></label>
                {(item.type === 'Discount' || item.type === 'Offer') && <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-xs text-white/50">Discount percentage<input aria-label={`Announcement ${index + 1} discount percentage`} type="number" min="1" max="99" step="1" value={item.discountPercent ?? ''} onChange={(event) => updateAnnouncement(index, 'discountPercent', event.target.value ? Number(event.target.value) : undefined)} className={inputClass} /></label>
                  <label className="grid gap-1 text-xs text-white/50">Offer end date<input aria-label={`Announcement ${index + 1} end date`} type="date" required={item.type === 'Discount' || Boolean(item.discountPercent)} value={item.until ?? ''} onChange={(event) => updateAnnouncement(index, 'until', event.target.value || undefined)} className={inputClass} /></label>
                </div>}
              </article>)}
            </EditorList>}
            {activeSection === 'Portfolio' && <>
              <EditorList title="Commissions" addLabel="Add commission" onAdd={() => {
                const name = `Commission ${commissionNames.length + 1}`
                update('commissions', [...commissionNames, name])
                update('commissionScopes', { ...commissionScopes, [name]: 'Universal' })
              }}>
                <p className="text-xs leading-relaxed text-white/45">Universal groups appear above the portfolio sections. Type-specific groups appear in their matching section. Assigning art removes its folder placement; changing a group&apos;s section returns incompatible art to the main gallery.</p>
                {commissionNames.length === 0 && <p className="rounded-xl border border-dashed border-white/10 px-4 py-5 text-sm text-white/40">Create a commission, choose where it appears, then assign matching artwork to it.</p>}
                {commissionNames.map((commission, index) => <div key={`commission-${index}`} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_150px_auto]">
                  <label className="grid gap-1 text-xs text-white/50">Commission name<input aria-label={`Commission ${index + 1} name`} value={commission} onChange={(event) => updateCommissionName(index, event.target.value)} className={inputClass} /></label>
                  <label className="grid gap-1 text-xs text-white/50">Page URL<div className="flex min-w-0 items-center gap-2"><span className="shrink-0 font-mono text-xs text-white/40">/</span><input aria-label={`Commission ${index + 1} URL slug`} value={commissionSlugs[commission] ?? slugifyCommissionName(commission)} onChange={(event) => updateCommissionSlug(commission, event.target.value)} className={inputClass} /></div><span className="text-[11px] text-white/35">Use lowercase letters, numbers, and hyphens.</span></label>
                  <label className="grid gap-1 text-xs text-white/50">Section<select aria-label={`Commission ${index + 1} section`} value={commissionScopes[commission] ?? 'Universal'} onChange={(event) => updateCommissionScope(index, event.target.value as CommissionScope)} className={inputClass}>{commissionScopeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
                  <button type="button" onClick={() => removeCommission(index)} className="px-2 text-white/35 hover:text-red-300" aria-label={`Remove commission ${index + 1}`}><Trash2 className="size-4" /></button>
                </div>)}
              </EditorList>
              <EditorList title="Folders" addLabel="Add folder" onAdd={() => update('folders', [...draft.folders, `Folder ${draft.folders.length + 1}`])}>{draft.folders.map((folder, index) => <div key={`folder-${index}`} className="flex gap-2"><input aria-label={`Folder ${index + 1} name`} value={folder} onChange={(e) => update('folders', draft.folders.map((value, i) => i === index ? e.target.value : value))} className={inputClass} /><button type="button" onClick={() => update('folders', draft.folders.filter((_, i) => i !== index))} className="px-2 text-white/35 hover:text-red-300" aria-label="Remove folder"><Trash2 className="size-4" /></button></div>)}</EditorList>
              <EditorList title="Logo templates" addLabel="Add template" onAdd={addLogoTemplate}>
                {logoTemplates.length === 0 && <p className="rounded-xl border border-dashed border-white/10 px-4 py-5 text-sm text-white/40">No logo templates added yet.</p>}
                {logoTemplates.map((template, index) => <LogoTemplateEditor key={`logo-template-${index}`} template={template} index={index} accessKey={accessKey} onUpdate={(key, value) => updateLogoTemplate(index, key, value)} onRemove={() => update('logoTemplates', logoTemplates.filter((_, i) => i !== index))} />)}
              </EditorList>
              {(['Thumbnail', 'Icon', 'Logo', 'Render'] as const).map((kind) => {
                const items = draft.portfolioItems.flatMap((item, index) => item.kind === kind ? [{ item, index }] : [])
                const title = kind === 'Thumbnail' ? 'Thumbnails' : kind === 'Logo' ? 'Logos' : `${kind}s`
                return <EditorList key={kind} title={title} addLabel={`Add ${kind.toLowerCase()}`} onAdd={() => addPortfolioItem(kind)}>
                  {items.length === 0 && <p className="rounded-xl border border-dashed border-white/10 px-4 py-5 text-sm text-white/40">No {title.toLowerCase()} added yet.</p>}
                  {items.map(({ item, index }) => <PortfolioItemEditor key={`${kind}-${index}`} item={item} index={index} accessKey={accessKey} folders={draft.folders} commissions={commissionNames} commissionScopes={commissionScopes} onUpdate={(key, value) => updateItem(index, key, value)} onRemove={() => update('portfolioItems', draft.portfolioItems.filter((_, i) => i !== index))} />)}
                </EditorList>
              })}
            </>}
            {activeSection === 'Pricing' && <EditorList title="Pricing" addLabel="Add tier" onAdd={() => update('pricing', [...draft.pricing, { name: 'New service', usd: 0, robux: '0' }])}>{draft.pricing.map((item, index) => <div key={index} className="grid grid-cols-[1fr_76px_1fr_auto] gap-2"><input aria-label={`Price ${index + 1} name`} value={item.name} onChange={(e) => update('pricing', draft.pricing.map((v, i) => i === index ? { ...v, name: e.target.value } : v))} className={inputClass} /><input aria-label={`Price ${index + 1} USD`} type="number" min="0" value={item.usd} onChange={(e) => update('pricing', draft.pricing.map((v, i) => i === index ? { ...v, usd: Number(e.target.value) || 0 } : v))} className={inputClass} /><input aria-label={`Price ${index + 1} Robux`} value={item.robux} onChange={(e) => update('pricing', draft.pricing.map((v, i) => i === index ? { ...v, robux: e.target.value } : v))} className={inputClass} /><button type="button" onClick={() => update('pricing', draft.pricing.filter((_, i) => i !== index))} className="px-2 text-white/35 hover:text-red-300" aria-label="Remove price"><Trash2 className="size-4" /></button></div>)}</EditorList>}
            {activeSection === 'Reviews' && <EditorList title="Vouches" addLabel="Add vouch" onAdd={() => update('vouches', [...draft.vouches, { name: 'New client', role: 'Client type', quote: 'Write their feedback here.', rating: 5, pfp: '/images/profile.png' }])}>{draft.vouches.map((item, index) => <VouchEditor key={`vouch-${index}`} item={item} index={index} accessKey={accessKey} onUpdate={(key, value) => updateVouch(index, key, value)} onRemove={() => update('vouches', draft.vouches.filter((_, i) => i !== index))} />)}</EditorList>}
          </div>
        </section>
      </div>
      <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-end"><label className="grid flex-1 gap-2 text-sm text-white/70">Enter admin key to save<input aria-label="Admin key" value={accessKey} onChange={(e) => { setAccessKey(e.target.value); setKeyError('') }} placeholder="Key required" type="password" autoComplete="current-password" className={inputClass} /></label><button type="button" disabled={saving || !accessKey.trim()} onClick={saveChanges} className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-50"><Save className="size-4" /> {saving ? 'Saving…' : 'Save changes'}</button></div>{keyError && <p role="alert" className="mt-2 text-sm text-red-300">{keyError}</p>}
    </section>
  </div>
}

function VouchEditor({
  item,
  index,
  accessKey,
  onUpdate,
  onRemove,
}: {
  item: Vouch
  index: number
  accessKey: string
  onUpdate: (key: keyof Vouch, value: string) => void
  onRemove: () => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  async function handleFileSelection(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadError('')
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: { authorization: `Bearer ${accessKey}` },
        body: formData,
      })
      const result = await response.json().catch(() => null) as { url?: string; error?: string } | null
      if (!response.ok || !result?.url) throw new Error(result?.error ?? 'The image upload failed. Try again.')
      onUpdate('pfp', result.url)
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'The image upload failed. Try again.')
    } finally {
      setUploading(false)
      input.value = ''
    }
  }

  return (
    <div className="grid gap-3 rounded-xl border border-white/10 p-3">
      <div className="grid gap-2 sm:grid-cols-[1fr_1fr_64px_auto]">
        <input aria-label={`Vouch ${index + 1} name`} value={item.name} onChange={(event) => onUpdate('name', event.target.value)} className={inputClass} />
        <input aria-label={`Vouch ${index + 1} type`} value={item.role} onChange={(event) => onUpdate('role', event.target.value)} className={inputClass} />
        <input aria-label={`Vouch ${index + 1} rating`} type="number" min="1" max="5" value={item.rating} onChange={(event) => onUpdate('rating', event.target.value)} className={inputClass} />
        <button type="button" onClick={onRemove} className="px-2 text-white/35 hover:text-red-300" aria-label={`Remove vouch ${index + 1}`}><Trash2 className="size-4" /></button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" onChange={handleFileSelection} className="hidden" aria-label={`Choose vouch ${index + 1} profile image`} />
        <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading || !accessKey.trim()} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs text-white/80 transition hover:border-white/35 hover:text-white disabled:cursor-not-allowed disabled:opacity-40">
          <Upload className="size-3.5" />{uploading ? 'Uploading…' : 'Upload profile image'}
        </button>
        <span className="text-xs text-white/40">PNG, JPEG, WebP, AVIF, or GIF · 4 MB max</span>
      </div>
      <label className="grid gap-1.5 text-xs text-white/55">Profile image URL<input aria-label={`Vouch ${index + 1} profile image`} placeholder="Direct image URL or /images/..." value={item.pfp} onChange={(event) => onUpdate('pfp', event.target.value)} className={inputClass} /></label>
      {uploadError && <p role="alert" className="text-xs text-red-300">{uploadError}</p>}
      <textarea aria-label={`Vouch ${index + 1} quote`} rows={2} value={item.quote} onChange={(event) => onUpdate('quote', event.target.value)} className={`${inputClass} resize-y`} />
    </div>
  )
}

function ProfileImageEditor({ src, accessKey, onUpdate }: { src: string; accessKey: string; onUpdate: (value: string) => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [previewError, setPreviewError] = useState(false)
  const canPreview = (src.startsWith('/') && !src.startsWith('//')) || /^https:\/\//i.test(src)

  useEffect(() => setPreviewError(false), [src])

  async function handleFileSelection(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadError('')
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: { authorization: `Bearer ${accessKey}` },
        body: formData,
      })
      const result = await response.json().catch(() => null) as { url?: string; error?: string } | null
      if (!response.ok || !result?.url) throw new Error(result?.error ?? 'The image upload failed. Try again.')
      onUpdate(result.url)
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'The image upload failed. Try again.')
    } finally {
      setUploading(false)
      input.value = ''
    }
  }

  return (
    <div className="grid gap-3 sm:grid-cols-[96px_minmax(0,1fr)]">
      <div className="relative size-24 overflow-hidden rounded-full border border-white/15 bg-white/[0.03]">
        {canPreview && !previewError ? (
          <Image src={src} alt="Preview of the intro profile picture" fill sizes="96px" unoptimized className="object-cover" onError={() => setPreviewError(true)} />
        ) : (
          <div className="flex h-full items-center justify-center px-2 text-center text-xs text-white/45">{previewError ? 'Preview unavailable' : 'Image preview'}</div>
        )}
      </div>
      <div className="grid content-start gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" onChange={handleFileSelection} className="hidden" aria-label="Choose intro profile picture" />
          <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading || !accessKey.trim()} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs text-white/80 transition hover:border-white/35 hover:text-white disabled:cursor-not-allowed disabled:opacity-40">
            <Upload className="size-3.5" />{uploading ? 'Uploading…' : 'Upload profile picture'}
          </button>
          <button type="button" onClick={() => onUpdate('/images/profile.png')} className="text-xs text-white/55 underline underline-offset-4 hover:text-white">Use default</button>
        </div>
        {!accessKey.trim() && <p className="text-xs text-white/40">Enter the admin key below to enable uploads.</p>}
        <label className="grid gap-1.5 text-xs text-white/55">Profile picture URL<input aria-label="Intro profile picture URL" placeholder="Direct image URL or /images/..." value={src} onChange={(event) => onUpdate(event.target.value)} className={inputClass} /></label>
        <span className="text-xs text-white/40">PNG, JPEG, WebP, AVIF, or GIF · 4 MB max</span>
        {uploadError && <p role="alert" className="text-xs text-red-300">{uploadError}</p>}
      </div>
    </div>
  )
}

function EditorList({ title, addLabel, onAdd, children }: { title: string; addLabel?: string; onAdd?: () => void; children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <details onToggle={(event) => setIsOpen(event.currentTarget.open)} className="group relative rounded-xl border border-white/10 bg-black/20 p-4 sm:p-5">
      <summary className={`flex min-h-8 cursor-pointer list-none items-center gap-2 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-white [&::-webkit-details-marker]:hidden ${addLabel && onAdd ? 'pr-28' : ''}`}>
        <h3>{title}</h3>
        <ChevronDown className="size-4 text-white/45 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
      </summary>
      {addLabel && onAdd && (
        <button type="button" onClick={onAdd} className="absolute right-4 top-4 inline-flex items-center gap-1.5 text-xs text-white/60 hover:text-white sm:right-5 sm:top-5">
          <Plus className="size-3.5" /> {addLabel}
        </button>
      )}
      {isOpen && <div className="mt-4 grid gap-4 border-t border-white/10 pt-4">{children}</div>}
    </details>
  )
}

function PortfolioItemEditor({
  item,
  index,
  accessKey,
  folders,
  commissions,
  commissionScopes,
  onUpdate,
  onRemove,
}: {
  item: PortfolioItem
  index: number
  accessKey: string
  folders: string[]
  commissions: string[]
  commissionScopes: Record<string, CommissionScope>
  onUpdate: (key: keyof PortfolioItem, value: string) => void
  onRemove: () => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [imageError, setImageError] = useState(false)
  const eligibleCommissions = commissions.filter((commission) => {
    const scope = commissionScopes[commission] ?? 'Universal'
    return scope === 'Universal' || scope === item.kind
  })

  useEffect(() => setImageError(false), [item.src])

  const canPreview = item.src.startsWith('/') && !item.src.startsWith('//') || isHttpsUrl(item.src)

  async function handleFileSelection(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadError('')
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: { authorization: `Bearer ${accessKey}` },
        body: formData,
      })
      const result = await response.json().catch(() => null) as { url?: string; error?: string } | null
      if (!response.ok || !result?.url) throw new Error(result?.error ?? 'The image upload failed. Try again.')
      onUpdate('src', result.url)
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'The image upload failed. Try again.')
    } finally {
      setUploading(false)
      input.value = ''
    }
  }

  return (
    <div className="grid gap-3 rounded-xl border border-white/10 p-3">
      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <input aria-label={`${item.kind} ${index + 1} title`} value={item.title} onChange={(event) => onUpdate('title', event.target.value)} className={inputClass} />
        <button type="button" onClick={onRemove} className="px-2 text-white/35 hover:text-red-300" aria-label={`Remove ${item.kind.toLowerCase()} ${index + 1}`}><Trash2 className="size-4" /></button>
      </div>
      <div className="grid gap-3 sm:grid-cols-[112px_minmax(0,1fr)]">
        <div className={`relative aspect-square overflow-hidden rounded-lg border border-white/10 ${item.kind === 'Logo' ? '' : 'bg-white/[0.03]'}`}>
          {canPreview && !imageError ? (
            <Image src={item.src} alt={`Preview of ${item.title}`} fill sizes="112px" className={item.kind === 'Logo' ? 'object-cover' : 'object-contain'} onError={() => setImageError(true)} onLoad={() => setImageError(false)} />
          ) : (
            <div className="flex h-full items-center justify-center px-2 text-center text-xs text-white/35">{imageError ? 'Preview unavailable' : 'Image preview'}</div>
          )}
        </div>
        <div className="grid min-w-0 content-start gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" onChange={handleFileSelection} className="hidden" aria-label={`Choose ${item.kind.toLowerCase()} image file`} />
            <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading || !accessKey.trim()} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs text-white/80 transition hover:border-white/35 hover:text-white disabled:cursor-not-allowed disabled:opacity-40">
              <Upload className="size-3.5" />{uploading ? 'Uploading…' : 'Upload image'}
            </button>
            <span className="text-xs text-white/40">PNG, JPEG, WebP, AVIF, or GIF · 4 MB max</span>
          </div>
          {!accessKey.trim() && <p className="text-xs text-white/40">Enter the admin key below to enable uploads.</p>}
          <label className="grid gap-1.5 text-xs text-white/55">Image URL<input aria-label={`${item.kind} ${index + 1} image URL`} placeholder="Direct image URL or /images/..." value={item.src} onChange={(event) => onUpdate('src', event.target.value)} className={inputClass} /></label>
          {uploadError && <p role="alert" className="text-xs text-red-300">{uploadError}</p>}
          {imageError && <p role="alert" className="text-xs text-amber-200">Image preview failed. Upload the image or use a direct image URL.</p>}
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="grid gap-1.5 text-xs text-white/55">Width<input aria-label={`${item.kind} ${index + 1} width`} type="number" min="1" max="10000" value={item.width} onChange={(event) => onUpdate('width', event.target.value)} className={inputClass} /></label>
            <label className="grid gap-1.5 text-xs text-white/55">Height<input aria-label={`${item.kind} ${index + 1} height`} type="number" min="1" max="10000" value={item.height} onChange={(event) => onUpdate('height', event.target.value)} className={inputClass} /></label>
            <label className="grid gap-1.5 text-xs text-white/55">Folder<select aria-label={`${item.kind} ${index + 1} folder`} value={item.folder ?? ''} onChange={(event) => onUpdate('folder', event.target.value)} className={inputClass}><option value="">No folder</option>{folders.map((folder) => <option key={folder} value={folder}>{folder}</option>)}</select></label>
            <label className="grid gap-1.5 text-xs text-white/55">Commission<select aria-label={`${item.kind} ${index + 1} commission`} value={item.commission ?? ''} onChange={(event) => onUpdate('commission', event.target.value)} className={inputClass}><option value="">No commission</option>{eligibleCommissions.map((commission) => <option key={commission} value={commission}>{commission}</option>)}</select></label>
          </div>
        </div>
      </div>
    </div>
  )
}

function LogoTemplateEditor({
  template,
  index,
  accessKey,
  onUpdate,
  onRemove,
}: {
  template: LogoTemplate
  index: number
  accessKey: string
  onUpdate: (key: keyof LogoTemplate, value: string) => void
  onRemove: () => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [imageError, setImageError] = useState(false)

  useEffect(() => setImageError(false), [template.src])

  const canPreview = template.src.startsWith('/') && !template.src.startsWith('//') || isHttpsUrl(template.src)

  async function handleFileSelection(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadError('')
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: { authorization: `Bearer ${accessKey}` },
        body: formData,
      })
      const result = await response.json().catch(() => null) as { url?: string; error?: string } | null
      if (!response.ok || !result?.url) throw new Error(result?.error ?? 'The image upload failed. Try again.')
      onUpdate('src', result.url)
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'The image upload failed. Try again.')
    } finally {
      setUploading(false)
      input.value = ''
    }
  }

  return (
    <div className="grid gap-3 rounded-xl border border-white/10 p-3">
      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <input aria-label={`Logo template ${index + 1} title`} value={template.title} onChange={(event) => onUpdate('title', event.target.value)} className={inputClass} />
        <button type="button" onClick={onRemove} className="px-2 text-white/35 hover:text-red-300" aria-label={`Remove logo template ${index + 1}`}><Trash2 className="size-4" /></button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-xs text-white/55">Template details<textarea aria-label={`Logo template ${index + 1} details`} maxLength={2000} rows={3} value={template.details ?? ''} onChange={(event) => onUpdate('details', event.target.value)} placeholder="Describe the template and its use." className={`${inputClass} resize-y`} /></label>
        <label className="grid gap-1.5 text-xs text-white/55">Customizable options <span className="text-white/35">One option per line</span><textarea aria-label={`Logo template ${index + 1} customizable options`} maxLength={2000} rows={3} value={template.customizable ?? ''} onChange={(event) => onUpdate('customizable', event.target.value)} placeholder={'Text\nColors\nEmblem'} className={`${inputClass} resize-y`} /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-[112px_minmax(0,1fr)]">
        <div className="relative aspect-square overflow-hidden rounded-lg border border-white/10">
          {canPreview && !imageError ? (
            <Image src={template.src} alt={`Preview of ${template.title}`} fill sizes="112px" className="object-cover" onError={() => setImageError(true)} onLoad={() => setImageError(false)} />
          ) : (
            <div className="flex h-full items-center justify-center px-2 text-center text-xs text-zinc-500">{imageError ? 'Preview unavailable' : 'Example preview'}</div>
          )}
        </div>
        <div className="grid min-w-0 content-start gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" onChange={handleFileSelection} className="hidden" aria-label={`Choose logo template ${index + 1} example image`} />
            <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading || !accessKey.trim()} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs text-white/80 transition hover:border-white/35 hover:text-white disabled:cursor-not-allowed disabled:opacity-40">
              <Upload className="size-3.5" />{uploading ? 'Uploading…' : 'Upload example image'}
            </button>
            <span className="text-xs text-white/40">PNG, JPEG, WebP, AVIF, or GIF · 4 MB max</span>
          </div>
          {!accessKey.trim() && <p className="text-xs text-white/40">Enter the admin key below to enable uploads.</p>}
          <label className="grid gap-1.5 text-xs text-white/55">Example image URL<input aria-label={`Logo template ${index + 1} example image URL`} placeholder="Direct image URL or /images/..." value={template.src} onChange={(event) => onUpdate('src', event.target.value)} className={inputClass} /></label>
          {uploadError && <p role="alert" className="text-xs text-red-300">{uploadError}</p>}
          {imageError && <p role="alert" className="text-xs text-amber-200">Image preview failed. Upload the image or use a direct image URL.</p>}
        </div>
      </div>
    </div>
  )
}

function MarketplaceListingEditor({ item, index, accessKey, onUpdate, onRemove }: {
  item: MarketplaceListing
  index: number
  accessKey: string
  onUpdate: <K extends keyof MarketplaceListing>(key: K, value: MarketplaceListing[K]) => void
  onRemove: () => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadingGallery, setUploadingGallery] = useState(false)
  const [uploadError, setUploadError] = useState('')

  async function uploadImage(file: File) {
    const formData = new FormData()
    formData.append('file', file)
    const response = await fetch('/api/upload', {
      method: 'POST',
      headers: { authorization: `Bearer ${accessKey}` },
      body: formData,
    })
    const result = await response.json().catch(() => null) as { url?: string; error?: string } | null
    if (!response.ok || !result?.url) throw new Error(result?.error ?? 'The image upload failed. Try again.')
    return result.url
  }

  async function handleFileSelection(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadError('')
    try {
      onUpdate('image', await uploadImage(file))
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'The image upload failed. Try again.')
    } finally {
      setUploading(false)
      input.value = ''
    }
  }

  async function handleGallerySelection(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const files = Array.from(input.files ?? [])
    if (!files.length) return
    const currentImages = (item.galleryImages ?? []).filter(Boolean)
    const availableSlots = 12 - currentImages.length
    if (availableSlots <= 0) {
      setUploadError('This listing already has 12 gallery images.')
      input.value = ''
      return
    }

    setUploadingGallery(true)
    setUploadError('')
    const acceptedFiles = files.slice(0, availableSlots)
    try {
      const results = await Promise.allSettled(acceptedFiles.map(uploadImage))
      const uploaded = results.flatMap((result) => result.status === 'fulfilled' ? [result.value] : [])
      if (uploaded.length) onUpdate('galleryImages', [...currentImages, ...uploaded])
      const failedCount = results.length - uploaded.length
      const skippedCount = files.length - acceptedFiles.length
      if (failedCount || skippedCount) {
        setUploadError(`${uploaded.length} image${uploaded.length === 1 ? '' : 's'} uploaded; ${failedCount + skippedCount} could not be added. Check the file type, size, and 12-image limit.`)
      }
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'The image upload failed. Try again.')
    } finally {
      setUploadingGallery(false)
      input.value = ''
    }
  }

  return <article className="grid gap-3 p-1">
    <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_150px_auto]">
      <input aria-label={`Marketplace listing ${index + 1} name`} value={item.name} onChange={(event) => onUpdate('name', event.target.value)} className={inputClass} />
      <select aria-label={`Marketplace listing ${index + 1} type`} value={item.type} onChange={(event) => onUpdate('type', event.target.value as MarketplaceListing['type'])} className={inputClass}><option value="Bundle">Bundle</option><option value="Offer">Offer</option></select>
      <button type="button" onClick={onRemove} className="px-2 text-white/35 hover:text-red-300" aria-label={`Remove marketplace listing ${index + 1}`}><Trash2 className="size-4" /></button>
    </div>
    <textarea aria-label={`Marketplace listing ${index + 1} description`} maxLength={1000} rows={2} value={item.description} onChange={(event) => onUpdate('description', event.target.value)} className={`${inputClass} resize-y`} />
    <div className="grid gap-2 sm:grid-cols-3">
      <input aria-label={`Marketplace listing ${index + 1} includes`} value={item.includes} onChange={(event) => onUpdate('includes', event.target.value)} placeholder="What's included" className={inputClass} />
      <input aria-label={`Marketplace listing ${index + 1} USD price`} value={item.usd} onChange={(event) => onUpdate('usd', event.target.value)} placeholder="$30" className={inputClass} />
  <input aria-label={`Marketplace listing ${index + 1} Robux price`} value={item.robux} onChange={(event) => onUpdate('robux', event.target.value)} placeholder="3,750 Robux" className={inputClass} />
  </div>
  <label className="grid gap-1.5 text-xs text-white/55">Optional Roblox game pass URL<input aria-label={`Marketplace listing ${index + 1} optional Roblox game pass URL`} type="url" placeholder="Optional · https://www.roblox.com/game-pass/..." value={item.robloxUrl ?? ''} onChange={(event) => onUpdate('robloxUrl', event.target.value)} className={inputClass} /><span className="text-white/40">Leave empty to direct everyone to a commissions-server ticket.</span></label>
  <div className="grid gap-2">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-white/55">Gallery images · up to 12 extras</p>
      <div>
        <input ref={galleryInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" multiple onChange={handleGallerySelection} className="hidden" aria-label={`Choose multiple gallery images for marketplace listing ${index + 1}`} />
        <button type="button" onClick={() => galleryInputRef.current?.click()} disabled={uploadingGallery || !accessKey.trim() || (item.galleryImages?.filter(Boolean).length ?? 0) >= 12} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs text-white/80 transition hover:border-white/35 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"><Upload className="size-3.5" />{uploadingGallery ? 'Uploading gallery…' : 'Upload multiple images'}</button>
      </div>
    </div>
    {(item.galleryImages ?? []).map((image, galleryIndex) => <div key={`gallery-${galleryIndex}`} className="flex items-center gap-2"><input aria-label={`Marketplace listing ${index + 1} gallery image ${galleryIndex + 1} URL`} placeholder="Direct image URL or /images/..." value={image} onChange={(event) => onUpdate('galleryImages', (item.galleryImages ?? []).map((source, slot) => slot === galleryIndex ? event.target.value : source))} className={inputClass} /><button type="button" onClick={() => onUpdate('galleryImages', (item.galleryImages ?? []).filter((_, slot) => slot !== galleryIndex))} aria-label={`Remove gallery image ${galleryIndex + 1} from listing ${index + 1}`} className="px-2 text-white/35 hover:text-red-300"><Trash2 className="size-4" /></button></div>)}
    {(item.galleryImages?.filter(Boolean).length ?? 0) < 12 && <button type="button" onClick={() => onUpdate('galleryImages', [...(item.galleryImages ?? []), ''])} className="w-fit text-xs text-white/55 transition hover:text-white"><Plus className="mr-1 inline size-3.5" />Add image URL</button>}
    <p className="text-xs leading-relaxed text-white/40">Gallery images are shown at their natural proportions. Select several files at once or add direct image URLs.</p>
  </div>
  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
  <label className="grid gap-1.5 text-xs text-white/55">Cover image URL<input aria-label={`Marketplace listing ${index + 1} image URL`} placeholder="Direct image URL or /images/..." value={item.image} onChange={(event) => onUpdate('image', event.target.value)} className={inputClass} /></label>
      <div className="flex flex-wrap items-center gap-3">
        <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" onChange={handleFileSelection} className="hidden" aria-label={`Choose marketplace listing ${index + 1} image`} />
        <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading || !accessKey.trim()} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs text-white/80 transition hover:border-white/35 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"><Upload className="size-3.5" />{uploading ? 'Uploading…' : 'Upload image'}</button>
        <span className="text-xs text-white/40">4 MB max</span>
      </div>
    </div>
    {!accessKey.trim() && <p className="text-xs text-white/40">Enter the admin key below to enable image uploads.</p>}
    {uploadError && <p role="alert" className="text-xs text-red-300">{uploadError}</p>}
  </article>
}

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}
