import { TreePine } from 'lucide-react'

export function SectionLabel({ number, label }: { number: string; label: string }) {
  return (
    <p className="inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-white/60">
      <span className="text-[var(--site-accent)]">{number}</span>
      <span aria-hidden="true" className="h-px w-7 bg-[var(--site-accent)]/60" />
      {label}
      <span className="winter-section-mark" aria-hidden="true"><TreePine className="size-4" /><i /></span>
    </p>
  )
}
