import { ArrowUpRight, Check, Pencil, Sparkles } from 'lucide-react'
import Image from 'next/image'
import { SectionLabel } from './section-label'
import type { AboutContent } from '@/lib/site-content'

const icons = [Check, Sparkles, Pencil, ArrowUpRight]

export function AboutSection({ about, profileImage }: { about: AboutContent; profileImage: string }) {
  return (
    <section id="about" data-reveal className="scroll-mt-24 px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <SectionLabel number="02" label="About" />
          <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white md:text-6xl">{about.title}</h2>
          <p className="mt-3 text-sm text-white/55 md:text-base">{about.subtitle}</p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1fr_1.08fr]">
          <article data-glow-card className="pointer-glow relative isolate overflow-hidden rounded-3xl border border-[var(--site-outline)] bg-[var(--site-panel)] p-6 sm:p-8">
            <div className="relative z-10">
              <div className="mb-6 flex items-center gap-3">
                <div className="relative size-11 overflow-hidden rounded-full border border-white/15 bg-white/5">
                  <Image src={profileImage} alt="Hawk, graphic designer" fill sizes="44px" className="object-cover" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Hawk</p>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">Graphics designer</p>
                </div>
              </div>
              <div className="flex flex-col gap-5 text-sm leading-7 text-white/65 sm:text-[15px]">
                {about.paragraphs.map((paragraph, index) => <p key={`${index}-${paragraph.slice(0, 20)}`}>{paragraph}</p>)}
              </div>
            </div>
          </article>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {about.stats.map((stat, index) => (
              <article key={`${stat.label}-${index}`} data-glow-card className="pointer-glow relative isolate flex min-h-32 flex-col items-center justify-center overflow-hidden rounded-2xl border border-[var(--site-outline)] bg-[var(--site-panel)] p-5 text-center transition-transform duration-300 hover:-translate-y-1 sm:min-h-36">
                <strong className="relative z-10 text-4xl font-semibold tracking-tight text-white sm:text-5xl">{stat.value}</strong>
                <span className="relative z-10 mt-3 text-[10px] uppercase tracking-[0.16em] text-white/55">{stat.label}</span>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {about.strengths.map((strength, index) => {
            const Icon = icons[index % icons.length]
            return (
              <article key={`${strength.title}-${index}`} data-glow-card className="pointer-glow relative isolate overflow-hidden rounded-2xl border border-[var(--site-outline)] bg-[var(--site-panel)] p-5 transition-transform duration-300 hover:-translate-y-1 sm:p-6">
                <div className="relative z-10">
                  <span className="font-mono text-xs text-white/35">{String(index + 1).padStart(2, '0')}</span>
                  <span className="mt-5 grid size-9 place-items-center rounded-xl border border-white/10 bg-white/[0.035] text-white/75"><Icon className="size-4" aria-hidden="true" /></span>
                  <h3 className="mt-4 text-sm font-semibold text-white">{strength.title}</h3>
                  <p className="mt-2 text-xs leading-5 text-white/55">{strength.description}</p>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
