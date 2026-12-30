'use client'

import Image from 'next/image'
import { ChevronDown } from 'lucide-react'
import type { PortfolioItem } from '@/lib/portfolio'

const featuredWork = [
  { key: 'o5-council', match: 'o5 council', label: 'SCP: Roleplay — The O5 Council' },
  { key: 'task-force-game-icon', match: 'task force ii — game icon', label: 'Task Force II — Game Icon' },
  { key: 'site-jacoby-new-beginning', match: 'site jacoby — the new beginning', label: 'Site Jacoby — The New Beginning' },
  { key: 'arc-themis-centurion-order', match: 'arc-themis — centurion order', label: 'ARC-Themis — Centurion Order' },
  { key: 'site-zero-game-icon', match: 'site zero game icon', label: 'Site Zero Game Icon' },
]

const footerCredit = 'Worked for SCP: Roleplay, SCP: Task Force, Site Noctum and Site Jacoby'

export function AdminPortfolioPoster({ items, sources, onChange }: { items: PortfolioItem[]; sources: string[]; onChange: (sources: string[]) => void }) {
  const choices = items.filter((item) => item.kind === 'Thumbnail' || item.kind === 'Icon')
  const defaults = featuredWork.map((work) => items.find((item) => item.title.toLocaleLowerCase().includes(work.match))?.src ?? '')
  const posterItems = featuredWork.map((work, index) => {
    const source = sources[index] !== undefined ? sources[index] : defaults[index]
    return { ...work, source, item: items.find((item) => item.src === source) }
  })

  function updateSource(index: number, source: string) {
    const nextSources = featuredWork.map((_, currentIndex) => sources[currentIndex] !== undefined ? sources[currentIndex] : defaults[currentIndex])
    nextSources[index] = source
    onChange(nextSources)
  }

  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 [&::-webkit-details-marker]:hidden">
        <div>
          <div className="flex items-center gap-2">
            <h3 id="selected-work-poster-heading" className="text-sm font-medium text-white">Selected work poster</h3>
            <ChevronDown className="size-4 text-white/45 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
          </div>
          <p className="mt-1 text-xs text-white/45">Choose five thumbnails or icons and preview them at a 30° angle.</p>
        </div>
        <span className="rounded-full border border-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Admin preview</span>
      </summary>

      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {posterItems.map(({ key, label, source }, index) => (
          <div key={key} className="grid gap-2 rounded-lg border border-white/10 bg-black/30 p-3">
            <label className="grid gap-1.5 text-xs text-white/65">Poster image {index + 1}
              <select value={source} onChange={(event) => updateSource(index, event.target.value)} className="min-w-0 rounded-md border border-white/15 bg-zinc-900 px-2.5 py-2 text-xs text-white">
                <option value="">No image</option>
                {choices.map((choice) => <option key={choice.src} value={choice.src}>{choice.title} · {choice.kind}</option>)}
                {source && !choices.some((choice) => choice.src === source) && <option value={source}>Custom image source</option>}
              </select>
            </label>
            <label className="grid gap-1.5 text-xs text-white/65">Image URL
              <input type="text" value={source} onChange={(event) => updateSource(index, event.target.value)} placeholder="https://… or /images/…" className="min-w-0 rounded-md border border-white/15 bg-white/5 px-2.5 py-2 text-xs text-white outline-none focus:border-white/50" />
            </label>
            <span className="text-[11px] text-white/40">{label}</span>
          </div>
        ))}
      </div>

      <div className="mt-3 rounded-xl border border-white/10 bg-black/40 p-3 sm:p-5">
        <article aria-label="Five-piece graphic design poster" className="mx-auto max-w-[760px] bg-[#f1efe9] px-4 py-5 text-[#171717] shadow-2xl sm:px-8 sm:py-8">
          <header className="border-b border-[#171717]/15 pb-4 sm:pb-6">
            <div className="flex items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.18em] text-[#171717]/55 sm:text-[10px]">
              <span className="font-semibold tracking-[0.28em] text-[#171717]">HAWK</span>
              <span>Graphic design · selected works</span>
            </div>
            <div className="mt-5 flex items-end justify-between gap-3 sm:mt-8">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#886b48] sm:text-[10px]">A small collection</p>
                <h4 className="mt-1 text-3xl font-semibold leading-none tracking-[-0.06em] sm:text-5xl">Selected work</h4>
              </div>
              <span className="pb-1 font-mono text-[10px] tracking-[0.15em] text-[#171717]/45 sm:text-xs">01 — 05</span>
            </div>
          </header>

          <div className="mt-4 grid grid-cols-6 gap-x-2.5 gap-y-4 sm:mt-6 sm:gap-x-4 sm:gap-y-6">
            {posterItems.map(({ key, source, item }, index) => (
              <figure key={key} className={`col-span-2 min-w-0 ${index === 3 ? 'col-start-2' : ''} ${index === 4 ? 'col-start-4' : ''}`}>
                <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-[#dedbd3]">
                  {source ? (
                    <Image
                      src={source}
                      alt={item?.title ?? featuredWork[index].label}
                      width={item?.width ?? 1920}
                      height={item?.height ?? 1080}
                      sizes="(max-width: 640px) 30vw, 220px"
                      unoptimized
                      className="h-full w-full rotate-[-30deg] scale-[0.6] object-contain"
                    />
                  ) : (
                    <div role="status" className="flex h-full items-center justify-center px-2 text-center font-mono text-[9px] uppercase leading-relaxed tracking-wide text-[#171717]/50">
                      Choose an image above to show it here
                    </div>
                  )}
                </div>
                <figcaption className="mt-2 flex items-start gap-1.5 sm:mt-3 sm:gap-2">
                  <span className="pt-0.5 font-mono text-[8px] text-[#886b48] sm:text-[9px]">0{index + 1}</span>
                  <span className="min-w-0 text-[9px] font-medium leading-snug sm:text-xs">{item?.title ?? featuredWork[index].label}</span>
                </figcaption>
              </figure>
            ))}
          </div>

          <footer className="mt-5 border-t border-[#171717]/15 pt-3 sm:mt-7 sm:pt-4">
            <p className="text-center text-[9px] font-medium leading-relaxed tracking-[0.015em] sm:text-xs">{footerCredit}</p>
          </footer>
        </article>
      </div>
      <p className="mt-2 text-xs text-white/40">This poster preview is only shown in the admin panel and is not added to the public page. Add images in the Portfolio tab first or paste a direct image URL above.</p>
    </details>
  )
}
