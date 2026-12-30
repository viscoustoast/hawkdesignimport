'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { Snowflake } from 'lucide-react'
import { colorThemes, type SiteColorTheme } from '@/lib/site-content'

function createNoise3D(seed = 1337) {
  const perm = new Uint8Array(512)
  const p = new Uint8Array(256)
  for (let i = 0; i < 256; i++) p[i] = i
  let s = seed
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647
    const j = s % (i + 1)
    const tmp = p[i]
    p[i] = p[j]
    p[j] = tmp
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255]

  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
  const lerp = (a: number, b: number, t: number) => a + t * (b - a)
  const grad = (hash: number, x: number, y: number, z: number) => {
    const h = hash & 15
    const u = h < 8 ? x : y
    const v = h < 4 ? y : h === 12 || h === 14 ? x : z
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v)
  }

  return (x: number, y: number, z: number) => {
    const X = Math.floor(x) & 255
    const Y = Math.floor(y) & 255
    const Z = Math.floor(z) & 255
    x -= Math.floor(x)
    y -= Math.floor(y)
    z -= Math.floor(z)
    const u = fade(x)
    const v = fade(y)
    const w = fade(z)
    const A = perm[X] + Y
    const AA = perm[A] + Z
    const AB = perm[A + 1] + Z
    const B = perm[X + 1] + Y
    const BA = perm[B] + Z
    const BB = perm[B + 1] + Z
    return lerp(
      lerp(
        lerp(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u),
        lerp(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u),
        v,
      ),
      lerp(
        lerp(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u),
        lerp(grad(perm[AB + 1], x, y - 1, z - 1), grad(perm[BB + 1], x - 1, y - 1, z - 1), u),
        v,
      ),
      w,
    )
  }
}

const CELL = 12
const LEVELS = 14
const FRAME_MS = 1000 / 30

function strengthenContour(color: string) {
  return color.replace(/,\s*([\d.]+)\)$/, (_match, alpha: string) => `, ${Math.min(Number(alpha) * 2.7 + 0.14, 0.52)})`)
}

export function TopographyBackground({ colorTheme = 'midnight', overlay = false, seasonal = false }: { colorTheme?: SiteColorTheme; overlay?: boolean; seasonal?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const noise = createNoise3D()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mouse = { x: -9999, y: -9999, strength: 0 }
    let cols = 0
    let rows = 0
    let field = new Float32Array(0)
    let width = 0
    let height = 0
    let raf = 0
    let last = 0
    let time = Math.random() * 100

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(width / CELL) + 1
      rows = Math.ceil(height / CELL) + 1
      field = new Float32Array(cols * rows)
    }

    const computeField = () => {
      const scale = 0.0028
      const radius = 180
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const px = i * CELL
          const py = j * CELL
          let v =
            noise(px * scale, py * scale, time) * 0.75 +
            noise(px * scale * 2.1, py * scale * 2.1, time * 1.3 + 40) * 0.25
          if (mouse.strength > 0.001) {
            const dx = px - mouse.x
            const dy = py - mouse.y
            v += Math.exp(-(dx * dx + dy * dy) / (2 * radius * radius)) * 0.55 * mouse.strength
          }
          field[j * cols + i] = v
        }
      }
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      computeField()

      for (let l = 0; l < LEVELS; l++) {
        const threshold = -0.7 + (l / (LEVELS - 1)) * 1.6
        const major = l % 4 === 0
        ctx.beginPath()
        const contour = major ? colorThemes[colorTheme].contourMajor : colorThemes[colorTheme].contourMinor
        ctx.strokeStyle = overlay ? strengthenContour(contour) : contour
        ctx.lineWidth = major ? 1.1 : 0.8

        for (let j = 0; j < rows - 1; j++) {
          for (let i = 0; i < cols - 1; i++) {
            const a = field[j * cols + i]
            const b = field[j * cols + i + 1]
            const c = field[(j + 1) * cols + i + 1]
            const d = field[(j + 1) * cols + i]
            const idx =
              (a > threshold ? 8 : 0) |
              (b > threshold ? 4 : 0) |
              (c > threshold ? 2 : 0) |
              (d > threshold ? 1 : 0)
            if (idx === 0 || idx === 15) continue

            const x = i * CELL
            const y = j * CELL
            const top = () => [x + CELL * ((threshold - a) / (b - a)), y] as const
            const right = () => [x + CELL, y + CELL * ((threshold - b) / (c - b))] as const
            const bottom = () => [x + CELL * ((threshold - d) / (c - d)), y + CELL] as const
            const left = () => [x, y + CELL * ((threshold - a) / (d - a))] as const

            const seg = (p: readonly [number, number], q: readonly [number, number]) => {
              ctx.moveTo(p[0], p[1])
              ctx.lineTo(q[0], q[1])
            }

            switch (idx) {
              case 1:
              case 14:
                seg(left(), bottom())
                break
              case 2:
              case 13:
                seg(bottom(), right())
                break
              case 3:
              case 12:
                seg(left(), right())
                break
              case 4:
              case 11:
                seg(top(), right())
                break
              case 5:
                seg(left(), top())
                seg(bottom(), right())
                break
              case 6:
              case 9:
                seg(top(), bottom())
                break
              case 7:
              case 8:
                seg(left(), top())
                break
              case 10:
                seg(left(), bottom())
                seg(top(), right())
                break
            }
          }
        }
        ctx.stroke()
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - last < FRAME_MS) return
      const delta = Math.min(now - last, 100)
      last = now
      time += delta * 0.00006
      mouse.strength += ((mouse.x > -9000 ? 1 : 0) - mouse.strength) * 0.08
      draw()
    }

    const onPointerMove = (e: PointerEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
    }
    const onPointerLeave = () => {
      mouse.x = -9999
      mouse.y = -9999
    }
    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && !reducedMotion) raf = requestAnimationFrame(loop)
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    if (!reducedMotion) {
      window.addEventListener('pointermove', onPointerMove)
      document.documentElement.addEventListener('pointerleave', onPointerLeave)
      document.addEventListener('visibilitychange', onVisibility)
      raf = requestAnimationFrame(loop)
    } else {
      window.addEventListener('resize', draw)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('resize', draw)
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [colorTheme])

  return (
    <div aria-hidden="true" className={`pointer-events-none fixed inset-0 ${overlay ? 'z-10' : 'z-0'} ${overlay ? '' : 'bg-[var(--site-canvas)]'}`}>
      <canvas ref={canvasRef} className="absolute inset-0" />
      {!overlay && seasonal && (
        <div className="winter-decorations" aria-hidden="true">
          {Array.from({ length: 24 }, (_, index) => {
            const duration = 11 + (index % 7) * 1.4
            const style = {
              '--flake-left': `${(index * 47) % 100}%`,
              '--flake-duration': `${duration}s`,
              '--flake-delay': `${-((index * 2.3) % duration)}s`,
              '--flake-drift': `${index % 2 === 0 ? 34 : -28}px`,
              '--flake-size': `${10 + (index % 4) * 3}px`,
            } as CSSProperties
            return <span key={index} className="winter-flake" style={style}><Snowflake aria-hidden="true" /></span>
          })}
        </div>
      )}
    </div>
  )
}
