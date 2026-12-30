import type { CSSProperties, ImgHTMLAttributes } from 'react'
import { resolveAsset } from './assets'

type ImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src: string | { src: string }
  fill?: boolean
  priority?: boolean
  unoptimized?: boolean
  quality?: number
  placeholder?: string
  blurDataURL?: string
  loader?: unknown
}

export default function Image({ src, fill, priority, unoptimized: _u, quality: _q, placeholder: _p, blurDataURL: _b, loader: _l, sizes: _s, style, width, height, loading, ...rest }: ImageProps) {
  const raw = typeof src === 'string' ? src : src.src
  const fillStyle: CSSProperties = fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%', color: 'transparent' } : { color: 'transparent' }
  return (
    <img
      {...rest}
      src={resolveAsset(raw)}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      loading={loading ?? (priority ? 'eager' : 'lazy')}
      decoding="async"
      style={{ ...fillStyle, ...style }}
    />
  )
}
