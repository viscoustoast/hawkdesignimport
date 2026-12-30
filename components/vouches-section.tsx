'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Pause, Play, Star } from 'lucide-react'
import { SectionLabel } from './section-label'
import type { SiteCopy } from '@/lib/site-content'

export type Vouch = { name: string; role: string; quote: string; rating: number; pfp: string }

const defaultVouches: Vouch[] = [
  { name: 'SCP: Roleplay', role: 'Community client', quote: 'Fast delivery, clean visuals, and the final result looked better than the brief.', rating: 5, pfp: '/images/profile.png' },
  { name: 'Task Force II', role: 'Project client', quote: 'Hawk understood the atmosphere instantly. Every asset felt like it belonged in-game.', rating: 5, pfp: '/images/portfolio/tf2-game-icon.png' },
  { name: 'Site Jacoby', role: 'Creative client', quote: 'Professional throughout the whole process and very easy to work with.', rating: 5, pfp: '/images/portfolio/site-jacoby.png' },
  { name: 'ARC-Themis', role: 'Commission client', quote: 'The revisions were handled quickly and the artwork came out seriously polished.', rating: 5, pfp: '/images/portfolio/arc-themis-icon.png' },
]

export function VouchesSection({ vouches = defaultVouches, copy }: { vouches?: Vouch[]; copy?: SiteCopy }) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const sequenceRef = useRef<HTMLDivElement>(null)
  const [marquee, setMarquee] = useState({ copies: 1, duration: 36, ready: false })
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    const viewport = viewportRef.current
    const sequence = sequenceRef.current
    if (!viewport || !sequence || vouches.length === 0) return

    const updateMarquee = () => {
      const sequenceWidth = sequence.getBoundingClientRect().width
      const viewportWidth = viewport.getBoundingClientRect().width
      if (sequenceWidth <= 0 || viewportWidth <= 0) return

      const copies = Math.max(1, Math.ceil(viewportWidth / sequenceWidth))
      const duration = Math.max(12, (sequenceWidth * copies) / 40)
      setMarquee((current) =>
        current.copies === copies && Math.abs(current.duration - duration) < 0.5 && current.ready
          ? current
          : { copies, duration, ready: true },
      )
    }

    const observer = new ResizeObserver(updateMarquee)
    observer.observe(viewport)
    observer.observe(sequence)
    updateMarquee()

    return () => observer.disconnect()
  }, [vouches])

  return (
    <section id="vouches" data-reveal className="scroll-mt-24 overflow-hidden px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionLabel number="04" label="Vouches" />
        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="max-w-2xl text-4xl font-semibold tracking-tight text-white text-balance md:text-6xl">{copy?.vouchesTitle ?? 'What clients say'}</h2>
          <p className="max-w-xs text-sm leading-relaxed text-white/50">{copy?.vouchesDescription ?? 'A few words from people who trusted Hawk with their next visual.'}</p>
        </div>
      </div>
      {vouches.length > 0 && (
        <div className="mx-auto mt-10 max-w-6xl">
          <div className="mb-3 flex justify-end motion-reduce:hidden">
            <button type="button" onClick={() => setIsPaused((paused) => !paused)} aria-label={isPaused ? 'Resume review animation' : 'Pause review animation'} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-white/65 transition-colors hover:border-white/35 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              {isPaused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
              {isPaused ? 'Resume motion' : 'Pause motion'}
            </button>
          </div>
          <div ref={viewportRef} role="region" aria-label="Client reviews" className="relative overflow-hidden">
            <div
              className={`flex w-max hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] motion-reduce:animate-none ${marquee.ready ? 'animate-[vouch-scroll_36s_linear_infinite]' : 'animate-none'} ${isPaused ? '[animation-play-state:paused]' : ''}`}
            style={{ animationDuration: `${marquee.duration}s` }}
          >
            {[0, 1].map((setIndex) => (
              <div key={setIndex} aria-hidden={setIndex === 1} className="flex shrink-0">
                {Array.from({ length: marquee.copies }, (_, copyIndex) => (
                  <div
                    key={copyIndex}
                    ref={setIndex === 0 && copyIndex === 0 ? sequenceRef : undefined}
                    aria-hidden={setIndex === 0 && copyIndex > 0 ? true : undefined}
                    className="flex shrink-0 gap-4 pr-4"
                  >
                    {vouches.map((vouch, index) => (
                      <article key={`${vouch.name}-${index}`} data-glow-card className="pointer-glow relative isolate flex min-h-[230px] w-[min(84vw,360px)] shrink-0 flex-col overflow-hidden rounded-3xl border border-[var(--site-outline)] bg-[var(--site-panel)] p-5 sm:p-6">
                        <div className="relative z-10 flex h-full flex-col">
                          <div className="flex gap-1" aria-label={`${vouch.rating} out of 5 stars`}>
                            {Array.from({ length: vouch.rating }, (_, starIndex) => <Star key={starIndex} className="review-star size-3.5 fill-white text-white" aria-hidden="true" />)}
                          </div>
                          <p className="mt-4 flex-1 text-sm leading-6 text-white/65">&ldquo;{vouch.quote}&rdquo;</p>
                          <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
                            <div className="relative size-9 overflow-hidden rounded-full border border-white/15 bg-white/10">
                              <Image src={vouch.pfp} alt={`${vouch.name} profile`} fill sizes="36px" className="object-cover" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-white">{vouch.name}</p>
                              <p className="mt-0.5 truncate text-[10px] uppercase tracking-[0.12em] text-white/40">{vouch.role}</p>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ))}
              </div>
            ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
