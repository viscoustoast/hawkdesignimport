import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { ImageProtection } from '@/components/image-protection'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' })

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : 'http://localhost:3000'

const siteTitle = "Hawk's GFX | Graphics Design Portfolio"
const siteDescription = 'Browse Hawk’s graphic design portfolio, transparent commission pricing, client reviews, and commission process.'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  openGraph: {
    type: 'website',
    siteName: "Hawk's GFX",
    title: siteTitle,
    description: siteDescription,
    url: '/',
    images: [
      {
        url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/RYVAIR-SITEZERO-ICON%282%29-XRGFPOjw7Zu0UqNMG6TFhDUOqvoaiw.png',
        width: 660,
        height: 640,
        alt: 'Blue-violet close-up of a futuristic armored character with glowing lights',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    images: ['https://hebbkx1anhila5yf.public.blob.vercel-storage.com/RYVAIR-SITEZERO-ICON%282%29-XRGFPOjw7Zu0UqNMG6TFhDUOqvoaiw.png'],
  },
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`dark scroll-smooth bg-black ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <ImageProtection />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
