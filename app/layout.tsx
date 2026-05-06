import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { DataProvider } from '@/lib/data-context'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'SteelFlow | Stock & Cost Intelligence',
  description: 'AI-powered stock management and cost optimization platform for integrated steel plants',
  generator: 'Uttam Innovative Solution Pvt. Ltd.',
  icons: {
    icon: [
      {
        url: '/Favicon.svg',
        type: 'image/svg+xml',
      },
    ],
  },
}

export const viewport: Viewport = {
  themeColor: '#1e5a8a',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-background text-foreground">
        <DataProvider>
          {children}
        </DataProvider>
        <Analytics />
      </body>
    </html>
  )
}
