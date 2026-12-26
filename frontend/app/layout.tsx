import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Noto_Sans_Meetei_Mayek, Noto_Sans_Ol_Chiki } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });
// Manipuri and Santali letters are missing on many devices; browsers fetch these only when a page shows them
const meetei = Noto_Sans_Meetei_Mayek({ subsets: ['meetei-mayek'], preload: false, variable: '--font-meetei' })
const olChiki = Noto_Sans_Ol_Chiki({ subsets: ['ol-chiki'], preload: false, variable: '--font-ol-chiki' })

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export const metadata: Metadata = {
  title: 'IndusAI - Your Intelligent Assistant',
  description: 'Chat with advanced AI for conversations, code generation, research, and document analysis. Fast, secure, and free to start.',
  generator: 'v0.app',
  keywords: 'IndusAI, AI chat, chatbot, artificial intelligence, code generation, AI assistant',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
      { url: '/favicon-48.png', type: 'image/png', sizes: '48x48' },
      { url: '/favicon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: '/apple-touch-icon.png',
  },
}

import { ThemeProvider } from '@/components/theme-provider'

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${meetei.variable} ${olChiki.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  )
}
