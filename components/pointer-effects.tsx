'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export function PointerEffects({ enabled = true }: { enabled?: boolean }) {
  const cursorRef = useRef<HTMLDivElement>(null)
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null)

  useEffect(() => {
    if (!enabled) return

    const syncPortalTarget = () => {
      const openDialog = document.querySelector<HTMLElement>('dialog[open]')
      setPortalTarget(openDialog ?? document.body)
    }
    const observer = new MutationObserver(syncPortalTarget)
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['open'],
      childList: true,
      subtree: true,
    })
    syncPortalTarget()

    const root = document.documentElement
    root.classList.add('custom-cursor-active')

    let frame = 0
    let targetX = 0
    let targetY = 0
    let cursorX = 0
    let cursorY = 0
    let hasPosition = false

    const animate = () => {
      frame = 0
      const cursor = cursorRef.current
      if (!cursor) return

      const deltaX = targetX - cursorX
      const deltaY = targetY - cursorY
      cursorX += deltaX * 0.32
      cursorY += deltaY * 0.32
      cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`

      if (Math.abs(deltaX) > 0.12 || Math.abs(deltaY) > 0.12) {
        frame = window.requestAnimationFrame(animate)
      }
    }

    const move = (event: PointerEvent) => {
      targetX = event.clientX
      targetY = event.clientY
      if (!hasPosition) {
        cursorX = targetX
        cursorY = targetY
        hasPosition = true
      }
      cursorRef.current?.classList.add('is-visible')
      if (!frame) frame = window.requestAnimationFrame(animate)

      const target = document.elementFromPoint(targetX, targetY)?.closest<HTMLElement>('[data-glow-card]')
      if (target) {
        const bounds = target.getBoundingClientRect()
        target.style.setProperty('--pointer-x', `${((targetX - bounds.left) / bounds.width) * 100}%`)
        target.style.setProperty('--pointer-y', `${((targetY - bounds.top) / bounds.height) * 100}%`)
      }
    }

    const hide = () => {
      cursorRef.current?.classList.remove('is-visible')
      hasPosition = false
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
    }

    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', move, { passive: true })
    document.addEventListener('pointerdown', move, { passive: true })
    document.addEventListener('pointerleave', hide)
    return () => {
      observer.disconnect()
      root.classList.remove('custom-cursor-active')
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', move)
      document.removeEventListener('pointerdown', move)
      document.removeEventListener('pointerleave', hide)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [enabled])

  if (!enabled) return null

  const cursor = (
    <div aria-hidden="true" className="custom-cursor" ref={cursorRef}>
      <span />
    </div>
  )

  return portalTarget ? createPortal(cursor, portalTarget) : cursor
}
