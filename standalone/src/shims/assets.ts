const assets: Record<string, string> = (globalThis as unknown as { __ASSETS__?: Record<string, string> }).__ASSETS__ ?? {}

export const LOCAL_MEDIA_PREFIX = '/local-media/'
export const localMediaKey = (id: string) => `hawks-gfx:media:${id}`

export function resolveAsset(src: string | undefined | null) {
  if (!src) return src ?? ''
  if (src.startsWith(LOCAL_MEDIA_PREFIX)) {
    try {
      return localStorage.getItem(localMediaKey(src.slice(LOCAL_MEDIA_PREFIX.length))) ?? src
    } catch {
      return src
    }
  }
  return assets[src] ?? src
}

export function toHashHref(href: string) {
  if (href.startsWith('#') || /^[a-z]+:/i.test(href) || href.startsWith('//')) return href
  const path = href.split(/[?#]/)[0]
  if (path === '/' || path === '') return '#/'
  return `#/c/${path.replace(/^\/+/, '')}`
}
