import fs from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const outFile = process.argv[2] ?? path.join(here, 'dist', 'index.html')
const require = createRequire(path.join(root, 'package.json'))

const esbuild = await import(process.env.ESBUILD_PATH ? pathToFileURL(process.env.ESBUILD_PATH).href : 'esbuild')
const sharp = require('sharp')
const postcss = require('postcss')
const tailwind = require('@tailwindcss/postcss')

const UNUSED = new Set(['/images/santa-hat-overlay.png'])

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  const files = await Promise.all(entries.map((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(full) : [full]
  }))
  return files.flat()
}

async function toWebpDataUri(buffer, maxWidth, quality) {
  const image = sharp(buffer).rotate()
  const meta = await image.metadata()
  const resized = meta.width && meta.width > maxWidth ? image.resize({ width: maxWidth }) : image
  const out = await resized.webp({ quality, alphaQuality: 90, effort: 6 }).toBuffer()
  return `data:image/webp;base64,${out.toString('base64')}`
}

async function buildAssets() {
  const assets = {}
  const files = (await walk(path.join(root, 'public', 'images'))).filter((file) => /\.(png|jpe?g|webp)$/i.test(file))
  for (const file of files) {
    const key = `/${path.relative(path.join(root, 'public'), file).split(path.sep).join('/')}`
    if (UNUSED.has(key)) continue
    const isPortfolio = key.startsWith('/images/portfolio/')
    assets[key] = await toWebpDataUri(await fs.readFile(file), isPortfolio ? 1600 : 1000, isPortfolio ? 72 : 78)
  }

  const sources = await Promise.all(['components', 'lib'].map((dir) => walk(path.join(root, dir))))
  const remote = new Set()
  for (const file of sources.flat()) {
    if (!/\.(tsx?|jsx?)$/.test(file)) continue
    const text = await fs.readFile(file, 'utf8')
    for (const match of text.matchAll(/https:\/\/[^'"`\s)]+\.(?:png|jpe?g|webp|gif)/g)) remote.add(match[0])
  }
  for (const url of remote) {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`Failed to download ${url}: ${response.status}`)
    assets[url] = await toWebpDataUri(Buffer.from(await response.arrayBuffer()), 800, 80)
  }

  const icon = await fs.readFile(path.join(root, 'public', 'icon.svg'), 'utf8')
  return { assets, favicon: `data:image/svg+xml;base64,${Buffer.from(icon).toString('base64')}` }
}

async function buildFonts() {
  const userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
  const families = [
    ['Inter', 'Inter:wght@100..900'],
    ['JetBrains Mono', 'JetBrains+Mono:wght@100..800'],
  ]
  let css = ''
  for (const [, query] of families) {
    const response = await fetch(`https://fonts.googleapis.com/css2?family=${query}&display=swap`, { headers: { 'user-agent': userAgent } })
    if (!response.ok) throw new Error(`Failed to download font CSS ${query}`)
    const blocks = (await response.text()).split('/* ').filter((block) => block.startsWith('latin */'))
    for (const block of blocks) {
      const url = block.match(/url\((https:[^)]+)\)/)?.[1]
      if (!url) continue
      const font = Buffer.from(await (await fetch(url)).arrayBuffer()).toString('base64')
      css += block.replace(/^latin \*\/\s*/, '').replace(url, `data:font/woff2;base64,${font}`)
    }
  }
  return `${css}:root{--font-inter:'Inter';--font-jetbrains-mono:'JetBrains Mono'}`
}

async function buildCss() {
  const input = path.join(root, 'app', 'globals.css')
  const result = await postcss([tailwind({ base: root, optimize: { minify: true } })]).process(await fs.readFile(input, 'utf8'), { from: input })
  return result.css
}

const rawImagePlugin = {
  name: 'raw-img-assets',
  setup(build) {
    build.onLoad({ filter: /[\\/]components[\\/].*\.tsx$/ }, async (args) => {
      const source = await fs.readFile(args.path, 'utf8')
      if (!/<img\s/.test(source)) return undefined
      const resolver = path.join(here, 'src', 'shims', 'assets.ts').split(path.sep).join('/')
      const contents = `import { resolveAsset as __resolveAsset } from '${resolver}'\n${source.replace(/<img(\s+)src=\{([^}]+)\}/g, '<img$1src={__resolveAsset($2)}')}`
      return { contents, loader: 'tsx' }
    })
  },
}

async function buildJs() {
  const result = await esbuild.build({
    entryPoints: [path.join(here, 'src', 'main.tsx')],
    bundle: true,
    write: false,
    minify: true,
    format: 'iife',
    target: ['es2020'],
    jsx: 'automatic',
    legalComments: 'none',
    absWorkingDir: root,
    nodePaths: [path.join(root, 'node_modules')],
    alias: {
      'next/image': path.join(here, 'src', 'shims', 'next-image.tsx'),
      'next/link': path.join(here, 'src', 'shims', 'next-link.tsx'),
      '@': root,
    },
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [rawImagePlugin],
    logLevel: 'warning',
  })
  return result.outputFiles[0].text
}

const safeScript = (code) => code.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')

const [{ assets, favicon }, fonts, css, js] = await Promise.all([buildAssets(), buildFonts(), buildCss(), buildJs()])

const html = `<!DOCTYPE html>
<html lang="en" class="dark scroll-smooth bg-black">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<title>Hawk's GFX | Graphics Design Portfolio</title>
<meta name="description" content="Browse Hawk’s graphic design portfolio, transparent commission pricing, client reviews, and commission process.">
<link rel="icon" type="image/svg+xml" href="${favicon}">
<style>${fonts}</style>
<style>${css}</style>
</head>
<body class="font-sans antialiased">
<div id="root"></div>
<script>window.__ASSETS__=${safeScript(JSON.stringify(assets))};</script>
<script>${safeScript(js)}</script>
</body>
</html>
`

await fs.mkdir(path.dirname(outFile), { recursive: true })
await fs.writeFile(outFile, html)
console.log(`Wrote ${outFile} (${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MB, ${Object.keys(assets).length} images)`)
