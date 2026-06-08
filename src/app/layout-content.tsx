'use client'

import { usePathname } from 'next/navigation'
import { cn } from '@/shared/lib/utils'
import { useBugBountyPlatformChrome } from '@/features/bug-bounty/ui/bug-bounty-platform-chrome'
import { Header, Footer, CookieSettings, CookieConsentBanners } from '@/widgets'

interface LayoutContentProps {
  children: React.ReactNode
  pathname?: string
}

export function LayoutContent({ children, pathname: serverPathname }: LayoutContentProps) {
  const clientPathname = usePathname()
  const { platformChromeActive } = useBugBountyPlatformChrome()

  // Приоритет: клиентский pathname (всегда актуальный), затем серверный как fallback
  const pathname = clientPathname || serverPathname || ''

  // Страницы без хедера и футера платформы
  const isAuthPage = pathname.startsWith('/auth')
  const isBugBountyAdminPage = pathname.startsWith('/admin/bug-bounty')

  /** Багбаунти продукта: Header/Footer HackPlatform только на гостевом лендинге (`platformChromeActive`). */
  const isBugBountyProductFlow =
    /^\/bugbounty\/(core-platform|strategy-lab)(\/|$)/.test(pathname)

  const mainClassName = cn(
    'main-content',
    platformChromeActive && 'pt-[var(--hackplatform-platform-header-offset,90px)]',
  )

  const platformChrome = (
    <>
      <Header />
      <main className={mainClassName}>{children}</main>
      <Footer />
      <CookieSettings />
      <CookieConsentBanners />
    </>
  )

  // По умолчанию показываем хедер/футер (безопасный fallback)
  if (!pathname) {
    return platformChrome
  }

  if (isAuthPage || isBugBountyAdminPage) {
    return <>{children}</>
  }

  if (isBugBountyProductFlow) {
    /** Стабильное дерево: иначе при auth ↔ welcome меняется обёртка и React remount сбрасывает step. */
    return (
      <>
        <div className={cn(!platformChromeActive && 'hidden')}>
          <Header />
        </div>
        <main className={cn('main-content', platformChromeActive && 'md:pt-[var(--hackplatform-platform-header-offset,90px)]')}>{children}</main>
        <div
          className={cn(
            !platformChromeActive && 'hidden',
            platformChromeActive && 'mt-8 max-md:hidden md:mt-12',
          )}
        >
          <Footer />
        </div>
        <CookieSettings />
        <CookieConsentBanners />
      </>
    )
  }

  return platformChrome
}
