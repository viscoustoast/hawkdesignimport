'use client'

import { useEffect } from 'react'

export function ImageProtection() {
  useEffect(() => {
    const isImage = (target: EventTarget | null) =>
      target instanceof HTMLElement && (target.tagName === 'IMG' || target.closest('[data-protected]') !== null)

    const block = (e: Event) => {
      if (isImage(e.target)) e.preventDefault()
    }

    const blockSaveShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') e.preventDefault()
    }

    document.addEventListener('contextmenu', block)
    document.addEventListener('dragstart', block)
    document.addEventListener('copy', block)
    document.addEventListener('keydown', blockSaveShortcut)
    return () => {
      document.removeEventListener('contextmenu', block)
      document.removeEventListener('dragstart', block)
      document.removeEventListener('copy', block)
      document.removeEventListener('keydown', blockSaveShortcut)
    }
  }, [])

  return null
}
