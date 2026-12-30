'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import { commissionScopeOptions, logos, renders, thumbnailsAndIcons, type CommissionScope, type LogoTemplate, type PortfolioItem } from '@/lib/portfolio'
import { getCommissionSlug } from '@/lib/site-content'

const allItems = [...thumbnailsAndIcons, ...logos, ...renders]

type CollectionPanel = {
  eyebrow: string
  title: string
  items: PortfolioItem[]
  columns?: string
  variant?: 'standard' | 'logos'
  emptyMessage?: string
  beforeItems?: ReactNode
}

export function PortfolioGallery({ items, folders = [], commissions = [], commissionScopes = {}, commissionSlugs = {}, logoTemplates = [] }: { items?: PortfolioItem[]; folders?: string[]; commissions?: string[]; commissionScopes?: Record<string, CommissionScope>; commissionSlugs?: Record<string, string>; logoTemplates?: LogoTemplate[] }) {
  const galleryItems = items ?? allItems
  const namedFolders = folders.filter(Boolean)
  const commissionNames = [...new Set([...commissions, ...galleryItems.map((item) => item.commission).filter((name): name is string => Boolean(name))])]
  const groupsForScope = (scope: CommissionScope) => commissionNames.flatMap((name) => {
    if ((commissionScopes[name] ?? 'Universal') !== scope) return []
    const groupItems = galleryItems.filter((item) => item.commission === name && (scope === 'Universal' || item.kind === scope))
    return groupItems.length > 0 ? [{ name, scope, items: groupItems, slug: getCommissionSlug({ commissionSlugs }, name) }] : []
  })
  const universalCommissionGroups = groupsForScope('Universal')
  const thumbnailCommissionGroups = groupsForScope('Thumbnail')
  const iconCommissionGroups = groupsForScope('Icon')
  const logoCommissionGroups = groupsForScope('Logo')
  const renderCommissionGroups = groupsForScope('Render')
  const folderGroups = namedFolders.map((name) => ({ name, items: galleryItems.filter((item) => item.folder === name && !item.commission) })).filter((group) => group.items.length > 0)
  const ungroupedItems = galleryItems.filter((item) => !item.folder && !item.commission)
  const thumbnailItems = ungroupedItems.filter((item) => item.kind === 'Thumbnail' || item.kind === 'Icon')
  const logoItems = ungroupedItems.filter((item) => item.kind === 'Logo')
  const renderItems = ungroupedItems.filter((item) => item.kind === 'Render')
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [activeTemplate, setActiveTemplate] = useState<LogoTemplate | null>(null)
  const [activeCollection, setActiveCollection] = useState<CollectionPanel | null>(null)

  const open = (item: PortfolioItem) => {
    setActiveTemplate(null)
    setActiveIndex(galleryItems.indexOf(item))
    dialogRef.current?.showModal()
  }

  const openTemplate = (template: LogoTemplate) => {
    setActiveIndex(null)
    setActiveTemplate(template)
    dialogRef.current?.showModal()
  }

  const thumbnailGroups = [...thumbnailCommissionGroups, ...iconCommissionGroups]
  const thumbnailPanel: CollectionPanel = {
    eyebrow: 'Portfolio section',
    title: 'Thumbnails & Icons',
    items: thumbnailItems,
    beforeItems: thumbnailGroups.length > 0 ? (
      <div className="mb-6 flex flex-col gap-4">
        {thumbnailGroups.map((group) => <CommissionGalleryGroup key={group.name} name={group.name} scope={group.scope} items={group.items} slug={group.slug} onOpen={open} />)}
      </div>
    ) : undefined,
  }
  const logoPanel: CollectionPanel = {
    eyebrow: 'Portfolio section',
    title: 'Logos',
    items: logoItems,
    columns: 'columns-2 sm:columns-3',
    variant: 'logos',
    emptyMessage: 'Logo work will appear here when it is added in the admin panel.',
    beforeItems: (
      <>
        <LogoTemplatesSection templates={logoTemplates} onOpen={openTemplate} />
        {logoCommissionGroups.length > 0 && (
          <div className="mb-6 flex flex-col gap-4">
            {logoCommissionGroups.map((group) => <CommissionGalleryGroup key={group.name} name={group.name} scope={group.scope} items={group.items} slug={group.slug} onOpen={open} />)}
          </div>
        )}
      </>
    ),
  }
  const renderPanel: CollectionPanel = {
    eyebrow: 'Portfolio section',
    title: 'Renders',
    items: renderItems,
    columns: 'columns-2 sm:columns-3',
    beforeItems: renderCommissionGroups.length > 0 ? (
      <div className="mb-6 flex flex-col gap-4">
        {renderCommissionGroups.map((group) => <CommissionGalleryGroup key={group.name} name={group.name} scope={group.scope} items={group.items} slug={group.slug} onOpen={open} />)}
      </div>
    ) : undefined,
  }
  const thumbnailTotal = thumbnailItems.length + thumbnailGroups.reduce((total, group) => total + group.items.length, 0)
  const logoTotal = logoItems.length + logoCommissionGroups.reduce((total, group) => total + group.items.length, 0)
  const renderTotal = renderItems.length + renderCommissionGroups.reduce((total, group) => total + group.items.length, 0)
  const categoryCards = [
    {
      id: 'thumbnails',
      title: thumbnailPanel.title,
      countLabel: `${String(thumbnailTotal).padStart(2, '0')} pieces`,
      previews: [...thumbnailItems, ...thumbnailGroups.flatMap((group) => group.items)].slice(0, 3),
      panel: thumbnailPanel,
    },
    {
      id: 'logos',
      title: logoPanel.title,
      countLabel: `${String(logoTotal).padStart(2, '0')} pieces${logoTemplates.length > 0 ? ` · ${String(logoTemplates.length).padStart(2, '0')} examples` : ''}`,
      previews: [...logoTemplates, ...logoItems, ...logoCommissionGroups.flatMap((group) => group.items)].slice(0, 3),
      panel: logoPanel,
    },
    {
      id: 'renders',
      title: renderPanel.title,
      countLabel: `${String(renderTotal).padStart(2, '0')} pieces`,
      previews: [...renderItems, ...renderCommissionGroups.flatMap((group) => group.items)].slice(0, 3),
      panel: renderPanel,
    },
  ]

  useEffect(() => {
    if (!activeCollection) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !dialogRef.current?.open) setActiveCollection(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [activeCollection])

  const step = useCallback((dir: 1 | -1) => {
    setActiveIndex((i) => (i === null || galleryItems.length === 0 ? i : (i + dir + galleryItems.length) % galleryItems.length))
  }, [galleryItems.length])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!dialogRef.current?.open || activeTemplate) return
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeTemplate, step])

  const active = activeTemplate ?? (activeIndex !== null ? galleryItems[activeIndex] : null)
  const activeKind = activeTemplate ? 'Logo Template' : activeIndex !== null ? galleryItems[activeIndex].kind : undefined
  const activeWidth = activeIndex !== null ? galleryItems[activeIndex].width : 1080
  const activeHeight = activeIndex !== null ? galleryItems[activeIndex].height : 1080
  const activeTemplateOptions = activeTemplate?.customizable?.split(/\r?\n/).map((option) => option.trim()).filter(Boolean) ?? []

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {universalCommissionGroups.length > 0 && (
        <details className="group rounded-2xl border border-[var(--site-outline)] bg-[var(--site-panel)] p-5 shadow-[0_0_22px_rgba(148,163,184,0.10)] backdrop-blur-md sm:p-6">
          <summary className="mb-5 flex cursor-pointer list-none items-center justify-between gap-4 border-b border-white/15 pb-3 [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2">
              <span className="text-2xl font-semibold tracking-tight text-white">Commissions</span>
              <ChevronDown className="size-5 text-white/55 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
            </span>
            <span className="font-mono text-xs text-white/40 tabular-nums">
              {String(universalCommissionGroups.reduce((total, group) => total + group.items.length, 0)).padStart(2, '0')} pieces
            </span>
          </summary>
          <div className="flex flex-col gap-4">
            {universalCommissionGroups.map((group) => <CommissionGalleryGroup key={group.name} name={group.name} scope={group.scope} items={group.items} slug={group.slug} onOpen={open} />)}
          </div>
        </details>
      )}
      {folderGroups.length > 0 && <div className="grid gap-4 sm:grid-cols-2">{folderGroups.map((group) => <button key={group.name} type="button" onClick={() => setActiveCollection({ eyebrow: 'Folder', title: group.name, items: group.items, columns: 'columns-1 sm:columns-2 md:columns-3' })} className="group flex items-center justify-between rounded-xl border border-white/15 bg-white/[0.03] p-5 text-left transition hover:border-white/40 hover:bg-white/[0.07]"><span><span className="block font-mono text-[10px] uppercase tracking-widest text-white/40">Folder</span><span className="mt-1 block text-lg font-medium text-white">{group.name}</span></span><span className="font-mono text-xs text-white/50">{String(group.items.length).padStart(2, '0')} images →</span></button>)}</div>}
      {activeCollection && typeof document !== 'undefined' && createPortal(
        <div role="dialog" aria-modal="true" aria-label={`${activeCollection.title} gallery`} className="fixed inset-0 z-50 overflow-y-auto bg-black/90 p-5">
          <div className="mx-auto max-w-6xl pt-10">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/40">{activeCollection.eyebrow}</p>
                <h3 className="mt-1 text-3xl font-semibold text-white">{activeCollection.title}</h3>
              </div>
              <button type="button" onClick={() => setActiveCollection(null)} className="rounded-full border border-white/20 px-4 py-2 text-sm text-white hover:bg-[var(--site-accent)] hover:text-[var(--site-accent-foreground)]">Close</button>
            </div>
            <div className="rounded-2xl border border-[var(--site-outline)] bg-[var(--site-panel)] p-4 backdrop-blur-md sm:p-6">
              <GallerySection
                title={activeCollection.title}
                items={activeCollection.items}
                onOpen={open}
                columns={activeCollection.columns}
                variant={activeCollection.variant}
                emptyMessage={activeCollection.emptyMessage}
                beforeItems={activeCollection.beforeItems}
                showHeading={false}
              />
            </div>
          </div>
        </div>,
        document.body,
      )}
      <div className="grid w-full min-w-0 grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-3">
        {categoryCards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => setActiveCollection(card.panel)}
            data-glow-card
            className="pointer-glow group relative isolate flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--site-outline)] bg-[var(--site-panel)] p-4 text-left backdrop-blur-md transition-[transform,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[var(--site-outline-strong)] hover:bg-white/[0.055] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--site-accent)] sm:p-5"
          >
            <span className="relative z-10 flex h-full flex-col">
              <span className="grid grid-cols-3 gap-2">
                {card.previews.length > 0 ? card.previews.map((preview, index) => (
                  <span key={`${preview.src}-${index}`} className="relative block aspect-[4/3] overflow-hidden rounded-xl border border-[var(--site-outline)] bg-black/20">
                    <Image src={preview.src} alt="" fill sizes="(min-width: 1024px) 120px, 30vw" unoptimized className="object-cover transition duration-500 group-hover:scale-[1.05]" />
                  </span>
                )) : (
                  <span className="col-span-3 grid aspect-[4/3] place-items-center rounded-xl border border-dashed border-white/15 text-xs text-white/45">No artwork yet</span>
                )}
              </span>
              <span className="mt-5 block font-mono text-[10px] uppercase tracking-[0.2em] text-white/45 tabular-nums">{card.countLabel}</span>
              <span className="mb-5 mt-1 block text-2xl font-semibold tracking-tight text-white">{card.title}</span>
              <span className="mt-auto flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                <span className="text-sm font-medium text-white/75 transition-colors group-hover:text-[var(--site-accent)]">Open gallery</span>
                <span className="grid size-8 place-items-center rounded-full border border-white/15 text-white/80 transition-colors group-hover:border-[var(--site-accent)] group-hover:text-[var(--site-accent)]">
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </span>
              </span>
            </span>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        onClose={() => {
          setActiveIndex(null)
          setActiveTemplate(null)
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialogRef.current?.close()
        }}
        aria-label={active?.title ?? 'Artwork preview'}
        className="m-auto max-h-none max-w-none bg-transparent p-0 outline-none backdrop:bg-black/90 backdrop:backdrop-blur-sm"
      >
        {active && (
          <div className={activeTemplate ? 'grid max-h-[88vh] w-[min(94vw,1400px)] grid-cols-1 gap-4 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_340px] lg:overflow-visible' : 'flex w-[min(92vw,1400px)] flex-col gap-4'}>
            <div className={`flex items-center justify-between gap-4 text-white ${activeTemplate ? 'col-span-full' : ''}`}>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/50">
                  {activeKind}
                  {activeIndex !== null && (
                    <> — {String(activeIndex + 1).padStart(2, '0')} / {String(galleryItems.length).padStart(2, '0')}</>
                  )}
                </p>
                <p className="text-lg font-medium">{active.title}</p>
              </div>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="rounded-full border border-white/20 p-2 transition-colors hover:bg-[var(--site-accent)] hover:text-[var(--site-accent-foreground)]"
              >
                <X className="size-5" aria-hidden="true" />
                <span className="sr-only">Close preview</span>
              </button>
            </div>
            <div className="relative flex min-w-0 items-center justify-center">
              <Image
                key={active.src}
                src={active.src}
                alt={active.title}
                width={activeWidth}
                height={activeHeight}
                sizes="92vw"
                unoptimized
                className="max-h-[78vh] w-auto rounded-lg border border-white/10 object-contain animate-in fade-in duration-300"
              />
              {activeIndex !== null && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    className="absolute left-2 rounded-full border border-white/20 bg-black/60 p-2 text-white transition-colors hover:bg-[var(--site-accent)] hover:text-[var(--site-accent-foreground)]"
                  >
                    <ChevronLeft className="size-5" aria-hidden="true" />
                    <span className="sr-only">Previous artwork</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    className="absolute right-2 rounded-full border border-white/20 bg-black/60 p-2 text-white transition-colors hover:bg-[var(--site-accent)] hover:text-[var(--site-accent-foreground)]"
                  >
                    <ChevronRight className="size-5" aria-hidden="true" />
                    <span className="sr-only">Next artwork</span>
                  </button>
                </>
              )}
            </div>
            {activeTemplate && (
              <aside aria-label={`${activeTemplate.title} details and customization`} className="flex max-h-[78vh] flex-col gap-6 overflow-y-auto rounded-xl border border-white/10 bg-white/[0.03] p-5 text-white">
                <section aria-labelledby="template-details-heading">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">Template info</p>
                  <h3 id="template-details-heading" className="mt-2 text-lg font-semibold">Details</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-white/65">
                    {activeTemplate.details?.trim() || 'Details for this template have not been added yet.'}
                  </p>
                </section>
                <section aria-labelledby="template-customizable-heading">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">Made to order</p>
                  <h3 id="template-customizable-heading" className="mt-2 text-lg font-semibold">What you can customize</h3>
                  {activeTemplateOptions.length > 0 ? (
                    <ul className="mt-3 grid gap-2 text-sm text-white/65">
                      {activeTemplateOptions.map((option, index) => (
                        <li key={`${option}-${index}`} className="flex gap-2">
                          <span aria-hidden="true" className="text-white/35">—</span>
                          <span>{option}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-white/45">Customization options have not been added yet.</p>
                  )}
                </section>
              </aside>
            )}
          </div>
        )}
      </dialog>
    </div>
  )
}

function CommissionGalleryGroup({ name, scope, items, slug, onOpen }: { name: string; scope: CommissionScope; items: PortfolioItem[]; slug: string; onOpen: (item: PortfolioItem) => void }) {
  const scopeLabel = commissionScopeOptions.find((option) => option.value === scope)?.label ?? scope
  const kindLabel = scope === 'Universal' ? '' : `${scopeLabel} · `

  return (
    <div className="grid gap-2">
      <details aria-label={`${name} commission`} data-glow-card className="pointer-glow group relative isolate overflow-hidden rounded-2xl border border-[var(--site-outline)] bg-[var(--site-panel-strong)]/60 p-3 backdrop-blur-md transition-[border-color,box-shadow] duration-300 open:border-[var(--site-outline-strong)] sm:p-4">
        <summary className="relative z-10 flex min-h-28 cursor-pointer list-none flex-col items-center justify-center rounded-xl border border-white/10 bg-[var(--site-panel-strong)]/60 px-12 py-5 text-center backdrop-blur-sm transition-colors hover:border-white/20 [&::-webkit-details-marker]:hidden">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">{kindLabel}{items.length} {items.length === 1 ? 'piece' : 'pieces'}</p>
          <h3 className="mt-2 font-sans text-2xl font-bold tracking-[-0.04em] text-white sm:text-3xl">{name}</h3>
          <ChevronDown className="absolute right-4 top-1/2 size-5 -translate-y-1/2 text-white/55 transition-transform duration-200 group-open:rotate-180 sm:right-5" aria-hidden="true" />
        </summary>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-35" style={{ backgroundImage: 'radial-gradient(ellipse at 15% 18%, rgba(71, 85, 105, 0.16), transparent 58%), repeating-radial-gradient(ellipse at 18% 18%, transparent 0 21px, rgba(203, 213, 225, 0.04) 21.5px 22.5px, transparent 23px 38px), repeating-radial-gradient(ellipse at 92% 105%, transparent 0 30px, rgba(148, 163, 184, 0.035) 30.5px 31.5px, transparent 32px 49px)' }} />
        <div className="relative z-10 pt-4 sm:pt-5">
          <GallerySection title={name} items={items} onOpen={onOpen} columns="columns-1 sm:columns-2 md:columns-3" showHeading={false} />
        </div>
      </details>
      <Link href={`/${slug}`} className="inline-flex w-fit items-center gap-1.5 px-1 text-xs text-white/50 transition-colors hover:text-[var(--site-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--site-accent)]">
        View dedicated commission page <ArrowUpRight aria-hidden="true" />
      </Link>
    </div>
  )
}

function LogoTemplatesSection({ templates, onOpen }: { templates: LogoTemplate[]; onOpen: (template: LogoTemplate) => void }) {
  if (templates.length === 0) return null

  return (
    <details open className="group mb-6 rounded-xl border border-[var(--site-outline)] bg-[var(--site-panel-strong)]/60 p-4 sm:p-5">
      <summary className="mb-5 flex cursor-pointer list-none items-end justify-between gap-4 border-b border-white/10 pb-4 [&::-webkit-details-marker]:hidden">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">Logo examples</p>
          <div className="mt-1 flex items-center gap-2">
            <h3 id="logo-templates-heading" className="text-xl font-semibold text-white">Templates</h3>
            <ChevronDown className="size-5 text-white/55 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
          </div>
        </div>
        <span className="font-mono text-xs text-white/50 tabular-nums">
          {String(templates.length).padStart(2, '0')} examples
        </span>
      </summary>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((template, index) => (
          <li key={`${template.title}-${template.src}-${index}`} className="overflow-hidden rounded-xl">
            <h4 className="px-4 pt-4 text-sm font-semibold text-white">{template.title}:</h4>
            <button
              type="button"
              onClick={() => onOpen(template)}
              aria-label={`Open ${template.title} logo template at full size`}
              className="group relative mt-3 block aspect-square w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-[var(--site-accent)]"
            >
              <Image
                src={template.src}
                alt={`${template.title} example image`}
                fill
                sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                unoptimized
                className="object-cover"
              />
              <span className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/75 via-transparent to-transparent p-4 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="text-sm font-medium text-white">View full size</span>
                <Maximize2 className="size-4 text-white" aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </details>
  )
}

function GallerySection({
  title,
  items,
  onOpen,
  columns = 'columns-1 sm:columns-2',
  variant = 'standard',
  emptyMessage,
  beforeItems,
  showHeading = true,
}: {
  title: string
  items: PortfolioItem[]
  onOpen: (item: PortfolioItem) => void
  columns?: string
  variant?: 'standard' | 'logos'
  emptyMessage?: string
  beforeItems?: ReactNode
  showHeading?: boolean
}) {
  const artworkContent = <>
    {beforeItems}
    {items.length === 0 && (
      <p role="status" className="rounded-xl border border-dashed border-white/15 px-5 py-8 text-center text-sm text-white/60">
        {emptyMessage ?? 'No artwork added yet.'}
      </p>
    )}
    <ul className={`${columns} gap-4 [&>li]:mb-4`}>
      {items.map((item, index) => (
        <li key={`${item.src}-${item.title}-${index}`} className="break-inside-avoid">
          <button
            type="button"
            onClick={() => onOpen(item)}
            data-glow-card
            className="pointer-glow group relative isolate block w-full overflow-hidden rounded-2xl border border-[var(--site-outline)] bg-[var(--site-panel)] text-left transition-[transform,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[var(--site-outline-strong)] hover:bg-white/[0.055] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--site-accent)]"
          >
            <div className="relative overflow-hidden bg-black/20">
              {variant === 'logos' || item.kind === 'Logo' ? (
                <div className="relative aspect-square overflow-hidden">
                  <Image src={item.src} alt="" fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" unoptimized className="object-cover transition duration-500 group-hover:scale-[1.03]" />
                </div>
              ) : (
                <Image src={item.src} alt="" width={item.width} height={item.height} sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" unoptimized className="h-auto w-full grayscale-[0.08] transition duration-500 group-hover:scale-[1.03] group-hover:grayscale-0" />
              )}
              <span className="pointer-events-none absolute right-3 top-3 grid size-8 place-items-center rounded-full border border-white/15 bg-black/45 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <Maximize2 className="size-3.5" aria-hidden="true" />
              </span>
            </div>
            <span className="flex items-center justify-between gap-3 px-3.5 py-3">
              <span className="min-w-0 truncate text-sm font-medium text-white">{item.title}</span>
              <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-white/50">{item.kind}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  </>

  if (!showHeading) return <div>{artworkContent}</div>

  return (
    <details open className="group w-full min-w-0 rounded-2xl border border-[var(--site-outline)] bg-[var(--site-panel)] p-4 backdrop-blur-md sm:p-6">
      <summary className="mb-5 flex cursor-pointer list-none items-end justify-between gap-4 border-b border-white/15 pb-3 [&::-webkit-details-marker]:hidden">
        <div className="flex items-center gap-2">
          <h3 className="text-2xl font-semibold tracking-tight text-white">{title}</h3>
          <ChevronDown className="size-5 text-white/55 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
        </div>
        <span className="font-mono text-xs text-white/40 tabular-nums">
          {String(items.length).padStart(2, '0')} pieces
        </span>
      </summary>
      {artworkContent}
    </details>
  )
}
