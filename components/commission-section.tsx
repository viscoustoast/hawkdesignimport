import Image from 'next/image'
import { SectionLabel } from './section-label'
import { COMMISSIONS_SERVER_URL, type SiteCopy } from '@/lib/site-content'

const defaultSteps: { title: string; body: React.ReactNode }[] = [
  {
    title: 'Basic Information',
    body: 'Send me basic information of what you want done, a render, an icon or a thumbnail, plus any references, extra text, so on.',
  },
  {
    title: 'Details',
    body: 'Send me the morphs you want, specifically tell me what you want and how you want it so I can tell you the cost.',
  },
  {
    title: 'Revisions',
    body: (
      <>
        You have 2 free revisions before the revisions are added to your final price, you pay me{' '}
        <strong className="font-semibold text-white group-hover:text-[var(--site-accent-foreground)]">after</strong> the commission is finished.
      </>
    ),
  },
  {
    title: 'Finals',
    body: "After I'm done, you, the client will provide me with the payment agreed on before I provide you the final product.",
  },
]

export function CommissionSection({ copy }: { copy?: SiteCopy }) {
  const steps: Array<{ title: string; description: React.ReactNode }> = copy?.processSteps ?? defaultSteps.map(({ title, body }) => ({ title, description: body }))
  return (
    <section id="commission" data-reveal className="scroll-mt-24 px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionLabel number="05" label="Commission" />
        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 className="max-w-2xl text-4xl font-semibold tracking-tight text-white text-balance md:text-6xl">
            {copy?.commissionTitle ?? 'How a commission works.'}
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-white/60 md:text-base">{copy?.commissionDescription ?? 'A straightforward process, from sharing your idea to receiving the finished artwork.'}</p>
        </div>

        <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} data-glow-card className="pointer-glow group relative isolate overflow-hidden rounded-2xl border border-[var(--site-outline)] bg-[var(--site-panel)] p-5 backdrop-blur-md transition-[transform,border-color,background-color] duration-300 hover:-translate-y-1 hover:border-[var(--site-outline-strong)] hover:bg-white/[0.055] sm:p-6">
              <span className="grid size-9 place-items-center rounded-full border border-[var(--site-outline)] font-mono text-xs text-white/60 transition-colors group-hover:bg-[var(--site-accent)] group-hover:text-[var(--site-accent-foreground)]">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-7 text-lg font-semibold text-white sm:text-xl">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">                {s.description}</p>
            </li>
          ))}
        </ol>

        <div data-glow-card className="pointer-glow relative isolate mt-10 flex flex-col items-start justify-between gap-6 overflow-hidden rounded-2xl border border-[var(--site-outline)] bg-[var(--site-panel)] p-6 backdrop-blur-xl sm:p-8 md:flex-row md:items-center">
          <div>
          <p className="text-2xl font-semibold tracking-tight text-white">{copy?.commissionCtaTitle ?? 'Ready when you are.'}</p>
          <p className="mt-1 text-sm leading-relaxed text-white/65 sm:text-base">
              {(copy?.commissionCtaDescription ?? 'DM thehawk_1 on Discord to talk through your project.').replace('thehawk_1', copy?.contactHandle ?? 'thehawk_1')}
          </p>
          </div>
          <a
            href={COMMISSIONS_SERVER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-[var(--site-outline-strong)] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--site-panel-strong)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <Image src="/images/discord-mark.png" alt="" aria-hidden="true" width={18} height={18} className="discord-mark size-[18px] object-contain brightness-0 invert" />
            {copy?.commissionCtaLabel ?? 'Review pricing'}
          </a>
        </div>
      </div>

      <footer className="mx-auto mt-24 flex max-w-6xl items-center justify-between border-t border-[var(--site-outline)] pt-6 font-mono text-xs uppercase tracking-widest text-white/40">
        <span>{copy?.footerLabel ?? 'Hawk — Graphics Design'}</span>
        <span>© {new Date().getFullYear()}</span>
      </footer>
    </section>
  )
}
