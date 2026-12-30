'use client'

import { useState, type AnimationEvent } from 'react'
import { ArrowDown, Snowflake, TreePine } from 'lucide-react'
import { TopographyBackground } from '@/components/topography-background'
import type { SiteColorTheme } from '@/lib/site-content'

export function EntryGate({ onEnter, colorTheme = 'midnight', seasonal = false }: { onEnter: () => void; colorTheme?: SiteColorTheme; seasonal?: boolean }) {
  const [isOpening, setIsOpening] = useState(false)

  function handleAnimationEnd(event: AnimationEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget && isOpening) onEnter()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Enter Hawk's graphics portfolio"
      data-color-theme={colorTheme}
      data-seasonal={seasonal ? 'christmas' : undefined}
      className={`entry-gate${isOpening ? ' entry-gate--opening' : ''}`}
      onClick={() => {
        if (!isOpening) setIsOpening(true)
      }}
      onAnimationEnd={handleAnimationEnd}
    >
      <TopographyBackground colorTheme={colorTheme} overlay />
      <div className="entry-gate__content">
        {seasonal && (
          <div className="entry-gate__winter-ornaments" aria-hidden="true">
            <TreePine className="size-8" />
            <TreePine className="size-5" />
            <Snowflake className="size-6" />
            <TreePine className="size-5" />
            <TreePine className="size-8" />
          </div>
        )}
        <p className="entry-gate__eyebrow">HAWK&apos;S GFX <span aria-hidden="true">/</span> PORTFOLIO</p>
        <h1 className="entry-gate__title">HAWK</h1>
        {seasonal && <p className="entry-gate__seasonal-message">Merry Christmas</p>}
        <p className="entry-gate__subtitle">Independent graphics designer</p>
        <button
          type="button"
          className="entry-gate__button"
          disabled={isOpening}
          aria-label="Enter the portfolio"
        >
          <span>Enter portfolio</span>
          <ArrowDown aria-hidden="true" className="size-4" />
        </button>
        <p className="entry-gate__hint">Click anywhere to continue</p>
      </div>
    </div>
  )
}
