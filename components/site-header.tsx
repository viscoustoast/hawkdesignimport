import { ChevronDown, Moon, Snowflake, Sun, TreePine } from 'lucide-react'

import type { SiteCopy } from '@/lib/site-content'

export function SiteHeader({ title = 'Hawk', copy, colorTheme = 'midnight', onToggleTheme }: { title?: string; copy?: SiteCopy; colorTheme?: 'midnight' | 'winter'; onToggleTheme: () => void }) {
  const links = [
    { href: '#about', label: copy?.navAbout ?? 'About' },
    { href: '#work', label: copy?.navWork ?? 'Work' },
    { href: '#vouches', label: copy?.navVouches ?? 'Reviews' },
    { href: '#commission', label: copy?.navProcess ?? 'Process' },
  ]
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--site-outline)] bg-[var(--site-header)] backdrop-blur-xl">
      <nav aria-label="Primary" className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-3.5 sm:gap-4 sm:px-5 md:px-8">
        <a href="#intro" className="group flex shrink-0 items-center gap-2.5 leading-none text-white">
          {/** Seasonal mark appears only when the Christmas theme is selected. */}
          <Snowflake aria-hidden="true" className="winter-mark size-4 text-[var(--site-accent)]" />
          <span className="flex flex-col"><span className="font-mono text-sm tracking-[0.24em]">{title}</span>
          <span className="mt-1.5 text-[10px] text-white/45 transition-colors group-hover:text-white/70">{copy?.headerTagline ?? 'Graphics designer'}</span></span>
        </a>
        <ul className="ml-auto hidden items-center gap-6 sm:flex md:gap-8">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="rounded-sm text-sm font-medium text-white/60 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--site-accent)]">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <details className="group relative ml-auto sm:hidden">
          <summary className="flex min-h-10 cursor-pointer list-none items-center gap-1.5 rounded-full border border-[var(--site-outline)] px-3 text-xs font-medium text-white/80 [&::-webkit-details-marker]:hidden">
            Menu
            <ChevronDown className="size-3.5 text-white/60 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <ul className="absolute right-0 top-full mt-2 grid min-w-36 gap-1 rounded-xl border border-[var(--site-outline)] bg-[#10131b] p-2 shadow-xl">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="block rounded-lg px-3 py-2.5 text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[var(--site-accent)]">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </details>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={colorTheme === 'winter' ? 'Switch to dark mode' : 'Switch to light mode'}
          title={colorTheme === 'winter' ? 'Switch to dark mode' : 'Switch to light mode'}
          className="inline-flex size-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--site-outline)] bg-[var(--site-panel)] text-white transition-colors hover:bg-[var(--site-panel-strong)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--site-accent)] md:w-auto md:px-3"
        >
          {colorTheme === 'winter' ? <Moon aria-hidden="true" className="size-4" /> : <Sun aria-hidden="true" className="size-4" />}
          <span className="sr-only md:not-sr-only">{colorTheme === 'winter' ? 'Dark' : 'Light'}</span>
        </button>
        <a href="#commission" className="inline-flex min-h-10 shrink-0 items-center rounded-full bg-[var(--site-accent)] px-3 text-xs font-semibold text-[var(--site-accent-foreground)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--site-accent)] sm:px-5 sm:text-sm">
          {copy?.navCommission ?? 'Commission'}
        </a>
      </nav>
      <div className="winter-garland" aria-hidden="true">
        <div className="winter-garland__foliage">
          {Array.from({ length: 13 }, (_, index) => <TreePine key={index} className="winter-tree" />)}
        </div>
        <div className="winter-garland__lights">
          {Array.from({ length: 17 }, (_, index) => <span key={index} className={`winter-light ${index % 2 === 0 ? 'winter-light--red' : 'winter-light--green'}`} />)}
        </div>
      </div>
    </header>
  )
}
