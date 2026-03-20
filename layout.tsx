import type { Metadata, Viewport } from 'next'

import './globals.css'
import { LOGO_BASE64, HOMESCREEN_LOGO_180, HOMESCREEN_LOGO_192 } from '@/lib/logo'

export const metadata: Metadata = {
  title: 'PlanX Peptides — Research Portal',
  description: '14 Compounds · 99% Purity · Clinical Protocols for Research. The definitive peptide reference for those who refuse to follow the herd.',
  generator: 'PlanX',
  applicationName: 'PlanX Peptides',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'PlanX',
  },
  formatDetection: {
    telephone: false,
  },
  manifest: '/manifest.json',
  icons: {
    icon: '/apple-touch-icon.png',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
}

export const viewport: Viewport = {
  themeColor: '#080C10',
  width: 'device-width',
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        {/* Explicit viewport for maximum cross-device compatibility */}
        <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=5, viewport-fit=cover" />
        <link rel="apple-touch-icon" sizes="180x180" href={HOMESCREEN_LOGO_180} />
        <link rel="apple-touch-icon" href={HOMESCREEN_LOGO_180} />
        <link rel="icon" type="image/png" sizes="192x192" href={HOMESCREEN_LOGO_192} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="PlanX" />
      </head>
      <body className="antialiased safe-area-top safe-area-bottom">
        {children}
        
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js')
                    .then(reg => console.log('SW registered'))
                    .catch(err => console.log('SW registration failed'));
                });
              }
            `,
          }}
        />
      </body>
    </html>
  )
}
