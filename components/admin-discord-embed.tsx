'use client'

import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import Image from 'next/image'
import { ImagePlus, Upload } from 'lucide-react'
import type { DiscordEmbedSettings } from '@/lib/site-content'

const inputClass = 'min-w-0 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-white/50'

export function AdminDiscordEmbedEditor({
  value,
  accessKey,
  onChange,
}: {
  value: DiscordEmbedSettings
  accessKey: string
  onChange: (value: DiscordEmbedSettings) => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [previewError, setPreviewError] = useState(false)
  const canPreview = (value.image.startsWith('/') && !value.image.startsWith('//')) || /^https:\/\//i.test(value.image)

  useEffect(() => setPreviewError(false), [value.image])

  function update(key: keyof DiscordEmbedSettings, nextValue: string) {
    onChange({ ...value, [key]: nextValue })
  }

  async function handleFileSelection(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadError('')
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: { authorization: `Bearer ${accessKey}` },
        body: formData,
      })
      const result = await response.json().catch(() => null) as { url?: string; error?: string } | null
      if (!response.ok || !result?.url) throw new Error(result?.error ?? 'The image upload failed. Try again.')
      update('image', result.url)
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'The image upload failed. Try again.')
    } finally {
      setUploading(false)
      input.value = ''
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.9fr)]">
      <section aria-labelledby="discord-embed-fields" className="grid content-start gap-4 rounded-xl border border-white/10 bg-black/20 p-4 sm:p-5">
        <div>
          <h4 id="discord-embed-fields" className="text-sm font-medium text-white">Link preview details</h4>
          <p className="mt-1 text-xs leading-relaxed text-white/45">These values become the social metadata Discord reads when someone shares your site.</p>
        </div>
        <label className="grid gap-2 text-sm text-white/70">
          Site name
          <input maxLength={120} value={value.siteName} onChange={(event) => update('siteName', event.target.value)} className={inputClass} />
        </label>
        <label className="grid gap-2 text-sm text-white/70">
          Preview title
          <input maxLength={120} value={value.title} onChange={(event) => update('title', event.target.value)} className={inputClass} />
          <span className="text-xs text-white/40">Up to 120 characters</span>
        </label>
        <label className="grid gap-2 text-sm text-white/70">
          Preview description
          <textarea maxLength={500} rows={4} value={value.description} onChange={(event) => update('description', event.target.value)} className={`${inputClass} resize-y`} />
          <span className="text-xs text-white/40">Up to 500 characters</span>
        </label>
        <label className="grid gap-2 text-sm text-white/70">
          Embed sidebar color
          <div className="flex items-center gap-3">
            <input type="color" aria-label="Choose Discord embed sidebar color" value={value.color} onChange={(event) => update('color', event.target.value)} className="size-11 cursor-pointer rounded-lg border border-white/15 bg-transparent p-1" />
            <input aria-label="Discord embed sidebar color hex" value={value.color} onChange={(event) => update('color', event.target.value)} pattern="#[0-9a-fA-F]{6}" className={`${inputClass} w-32 font-mono uppercase`} />
          </div>
          <span className="text-xs text-white/40">This sets the colored bar in the embed preview.</span>
        </label>
        <div className="grid gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" onChange={handleFileSelection} className="hidden" aria-label="Choose Discord preview image" />
            <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading || !accessKey.trim()} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs text-white/80 transition hover:border-white/35 hover:text-white disabled:cursor-not-allowed disabled:opacity-40">
              <Upload className="size-3.5" />{uploading ? 'Uploading…' : 'Upload image'}
            </button>
            {value.image && <button type="button" onClick={() => update('image', '')} className="text-xs text-white/55 underline underline-offset-4 hover:text-white">Remove image</button>}
          </div>
          {!accessKey.trim() && <p className="text-xs text-white/40">Enter the admin key below to enable uploads.</p>}
          <label className="grid gap-1.5 text-xs text-white/55">Image URL<input aria-label="Discord preview image URL" placeholder="Direct image URL or /images/..." value={value.image} onChange={(event) => update('image', event.target.value)} className={inputClass} /></label>
          <span className="text-xs text-white/40">PNG, JPEG, WebP, AVIF, or GIF · 4 MB max</span>
          {uploadError && <p role="alert" className="text-xs text-red-300">{uploadError}</p>}
        </div>
      </section>

      <section aria-labelledby="discord-preview-heading" className="grid content-start gap-3">
        <div>
          <h4 id="discord-preview-heading" className="text-sm font-medium text-white">Live preview</h4>
          <p className="mt-1 text-xs text-white/45">An approximation of how the shared link can appear in Discord.</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#313338] p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div aria-hidden="true" className="mt-0.5 size-9 shrink-0 rounded-full bg-gradient-to-br from-sky-300 to-violet-500" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-white">Hawk</span>
                <span className="rounded bg-[#5865f2] px-1.5 py-0.5 text-[10px] font-semibold text-white">APP</span>
                <span className="text-[11px] text-white/45">Today at 12:00 PM</span>
              </div>
              <p className="mt-1 break-all text-sm text-white/90">https://your-website.com</p>
              <article style={{ borderLeftColor: value.color }} className="mt-2 max-w-[440px] overflow-hidden rounded border-l-4 border-white/20 bg-[#2b2d31] p-3 sm:p-4">
                <p className="text-xs font-semibold text-white/80">{value.siteName || 'Your site name'}</p>
                <h5 className="mt-1 break-words text-sm font-semibold text-[#00a8fc]">{value.title || 'Your preview title'}</h5>
                <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-relaxed text-white/75">{value.description || 'Your preview description will appear here.'}</p>
                {canPreview && !previewError ? (
                  <div className="relative mt-3 aspect-[1.91/1] max-h-[220px] w-full overflow-hidden rounded bg-[#1e1f22]">
                    <Image src={value.image} alt="Discord link preview image" fill sizes="(max-width: 1024px) 80vw, 400px" unoptimized className="object-cover" onError={() => setPreviewError(true)} />
                  </div>
                ) : (
                  <div className="mt-3 flex aspect-[1.91/1] max-h-[220px] items-center justify-center gap-2 rounded border border-dashed border-white/10 bg-[#1e1f22] text-xs text-white/40">
                    <ImagePlus className="size-4" aria-hidden="true" />
                    {previewError ? 'Image preview unavailable' : 'No preview image selected'}
                  </div>
                )}
              </article>
            </div>
          </div>
        </div>
        <p className="text-xs leading-relaxed text-white/40">Discord can cache old previews for a while after you save new details.</p>
      </section>
    </div>
  )
}
