import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HomePage } from '@/components/home-page'
import { CommissionDetailPage } from '@/components/commission-detail-page'
import { ImageProtection } from '@/components/image-protection'
import { TopographyBackground } from '@/components/topography-background'
import { LOCAL_MEDIA_PREFIX, localMediaKey } from './shims/assets'
import { defaultSiteContent, getCommissionSlug, isAdminContent, type AdminContent } from '@/lib/site-content'

const STORAGE_KEY = 'hawks-gfx:site-content'

function loadContent(): AdminContent {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (isAdminContent(parsed)) return parsed
    }
  } catch {}
  return defaultSiteContent
}

const nativeFetch = window.fetch.bind(window)
window.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
  const path = url.startsWith('/') ? url : ''
  if (path.startsWith('/api/site-content')) {
    const method = (init?.method ?? 'GET').toUpperCase()
    if (method === 'GET') return Response.json({ content: loadContent() })
    try {
      const content = JSON.parse(String(init?.body ?? 'null'))
      if (!isAdminContent(content)) return Response.json({ error: 'Invalid content.' }, { status: 400 })
      localStorage.setItem(STORAGE_KEY, JSON.stringify(content))
      return Response.json({ content, updatedAt: new Date().toISOString() })
    } catch {
      return Response.json({ error: 'Changes could not be saved in this browser.' }, { status: 500 })
    }
  }
  if (path.startsWith('/api/upload')) {
    const file = init?.body instanceof FormData ? init.body.get('file') : null
    if (!(file instanceof File) || !file.type.startsWith('image/')) return Response.json({ error: 'Choose an image file.' }, { status: 400 })
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(file)
    })
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
    try {
      localStorage.setItem(localMediaKey(id), dataUrl)
    } catch {
      return Response.json({ error: 'This image is too large to store in the browser. Use a direct image URL instead.' }, { status: 413 })
    }
    return Response.json({ url: `${LOCAL_MEDIA_PREFIX}${id}` })
  }
  return nativeFetch(input, init)
}

function parseRoute() {
  const match = window.location.hash.match(/^#\/c\/([^/?#]+)/)
  return match ? decodeURIComponent(match[1]) : null
}

function findCommission(content: AdminContent, slug: string) {
  const commissions = [...new Set([...(content.commissions ?? []), ...content.portfolioItems.map((item) => item.commission).filter((name): name is string => Boolean(name))])]
  const name = commissions.find((commission) => getCommissionSlug(content, commission) === slug)
  return name ? { name, items: content.portfolioItems.filter((item) => item.commission === name) } : null
}

function NotFound() {
  return (
    <div className="relative grid min-h-svh place-items-center bg-[#07080b] px-6 text-center text-white">
      <TopographyBackground colorTheme="midnight" seasonal={false} />
      <div className="relative z-10">
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-white/50">404</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Commission not found</h1>
        <a href="#/" className="mt-8 inline-flex rounded-full border border-white/20 px-4 py-2.5 text-sm text-white/75 hover:text-white">Return to Main Website</a>
      </div>
    </div>
  )
}

function App() {
  const [slug, setSlug] = useState(parseRoute)
  const [homeKey, setHomeKey] = useState(0)
  const [returnedFromCommission, setReturnedFromCommission] = useState(false)

  useEffect(() => {
    let previous = parseRoute()
    function handleHashChange() {
      const next = parseRoute()
      if (next !== previous) {
        if (previous && !next) {
          setReturnedFromCommission(true)
          setHomeKey((key) => key + 1)
        }
        window.scrollTo(0, 0)
        previous = next
        setSlug(next)
      }
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  useEffect(() => {
    if (!slug) {
      document.title = "Hawk's GFX | Graphics Design Portfolio"
      return
    }
    const commission = findCommission(loadContent(), slug)
    document.title = commission ? `${commission.name} Commission` : 'Commission not found'
  }, [slug])

  if (slug) {
    const content = loadContent()
    const commission = findCommission(content, slug)
    return commission ? <CommissionDetailPage name={commission.name} items={commission.items} content={content} /> : <NotFound />
  }

  return <HomePage key={homeKey} initialContent={loadContent()} startEntered={returnedFromCommission} />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <ImageProtection />
  </StrictMode>,
)
