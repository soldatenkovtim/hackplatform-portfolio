import type { Metadata, Viewport } from 'next'
import { headers } from 'next/headers'
import { Inter, Inter_Tight } from '@/shared/lib/app-fonts'
import './globals.css'
import { CookieSettingsProvider } from '@/widgets'
import { Providers } from '@/components/providers/session-provider'
import { BugBountyPlatformChromeProvider } from '@/features/bug-bounty/ui/bug-bounty-platform-chrome'
import { LayoutContent } from './layout-content'
import { YandexMetrika } from '@/components/yandex-metrika'

const inter = Inter({ subsets: ['latin', 'cyrillic'] })
const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const SITE_URL = 'https://demo.hackplatform.dev'

export async function generateMetadata(): Promise<Metadata> {
  const headersList = await headers()
  const pathname = headersList.get('x-pathname') || '/'

  return {
    metadataBase: new URL(SITE_URL),
    title: 'HackPlatform - Data science & ML competition platform',
    description: 'Platform for online hackathons, data analysis competitions, and ML projects',
    alternates: {
      canonical: pathname,
    },
    verification: {
      yandex: '',
      google: '',
    },
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const headersList = await headers()
  const pathname = headersList.get('x-pathname') || ''
  
  return (
    <html lang="en">
      <body className={`${inter.className} ${interTight.className}`}>
        <YandexMetrika />
        <Providers>
          <CookieSettingsProvider>
            <BugBountyPlatformChromeProvider>
              <LayoutContent pathname={pathname}>{children}</LayoutContent>
            </BugBountyPlatformChromeProvider>
          </CookieSettingsProvider>
        </Providers>
      </body>
    </html>
  )
}
