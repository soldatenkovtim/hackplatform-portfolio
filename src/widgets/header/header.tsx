'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { iconImages } from '@/shared/config/icon-images'
import { useBugBountyPlatformChrome } from '@/features/bug-bounty/ui/bug-bounty-platform-chrome'
import { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { onProfileUpdated } from '@/shared/lib/profile-update-event'
import { getProfileDisplayName } from '@/shared/lib/profile-display-name'
import { UserAvatar } from '@/shared/ui'

/**
 * Переживает remount Header внутри одной SPA-сессии (например, между
 * /bugbounty и /bugbounty/core-platform), но сбрасывается при полной перезагрузке.
 */
let headerNavStackMemory: string[] = []

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [profileData, setProfileData] = useState<any>(null)
  const [isHeaderVisible, setIsHeaderVisible] = useState(true)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const mobileMenuRef = useRef<HTMLDivElement>(null)
  const headerInnerRef = useRef<HTMLDivElement>(null)
  const [isMounted, setIsMounted] = useState(false)
  const [menuLayout, setMenuLayout] = useState({ top: 0, left: 0, width: 0 })
  const [userMenuLayout, setUserMenuLayout] = useState<{
    top: number
    right: number
  } | null>(null)
  const loadingRef = useRef(false)
  const lastUserIdRef = useRef<string | null>(null)
  const loadProfileRef = useRef<(() => Promise<void>) | null>(null)
  const lastScrollY = useRef(0)
  const popNavigationRef = useRef(false)
  const backNavigationPathRef = useRef<string | null>(null)
  const skipNextPathSyncRef = useRef<string | null>(null)
  const pathname = usePathname()
  const router = useRouter()
  /** In-app стек: не используем router.back(), чтобы не уходить на внешние страницы из history. */
  const [navStack, setNavStack] = useState<string[]>(() => headerNavStackMemory)
  const { data: session } = useSession()
  const effectiveNavStack = useMemo(() => navStack, [navStack])
  const canGoBack = (effectiveNavStack?.length ?? 0) > 1

  useEffect(() => {
    const handlePopState = () => {
      popNavigationRef.current = true
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (!pathname) return
    setNavStack((prev) => {
      if (prev.length === 0) {
        const next = [pathname]
        headerNavStackMemory = next
        return next
      }
      const top = prev[prev.length - 1]
      if (top === pathname) {
        headerNavStackMemory = prev
        return prev
      }

      // Этот роут уже заранее учтён (мы сами сделали pop стека перед router.push).
      if (skipNextPathSyncRef.current === pathname) {
        skipNextPathSyncRef.current = null
        backNavigationPathRef.current = null
        popNavigationRef.current = false
        headerNavStackMemory = prev
        return prev
      }

      // Back/forward кнопками браузера: если пришли в предыдущий элемент, тоже pop на один.
      if (popNavigationRef.current && prev.length > 1 && prev[prev.length - 2] === pathname) {
        popNavigationRef.current = false
        backNavigationPathRef.current = null
        const next = prev.slice(0, -1)
        headerNavStackMemory = next
        return next
      }

      popNavigationRef.current = false
      backNavigationPathRef.current = null
      const next = [...prev, pathname]
      headerNavStackMemory = next
      return next
    })
  }, [pathname])
  const { guestAuthHandlers } = useBugBountyPlatformChrome()
  
  useEffect(() => {
    setIsMenuOpen(false)
    setIsUserMenuOpen(false)
  }, [pathname])

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMenuOpen])

  // Close mobile menu on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMenuOpen) {
        setIsMenuOpen(false)
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isMenuOpen])

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const syncMenuLayout = useCallback(() => {
    if (!headerInnerRef.current) return
    const rect = headerInnerRef.current.getBoundingClientRect()
    setMenuLayout({
      top: rect.bottom + 10,
      left: rect.left,
      width: rect.width,
    })
  }, [])

  const syncUserMenuLayout = useCallback(() => {
    if (!headerInnerRef.current) return
    if (window.innerWidth >= 640) {
      setUserMenuLayout(null)
      return
    }
    const rect = headerInnerRef.current.getBoundingClientRect()
    setUserMenuLayout({
      top: rect.bottom + 18,
      right: window.innerWidth - rect.right,
    })
  }, [])

  useLayoutEffect(() => {
    if (!isMenuOpen) return
    syncMenuLayout()
    window.addEventListener('resize', syncMenuLayout)
    window.addEventListener('scroll', syncMenuLayout, { passive: true })
    return () => {
      window.removeEventListener('resize', syncMenuLayout)
      window.removeEventListener('scroll', syncMenuLayout)
    }
  }, [isMenuOpen, isHeaderVisible, syncMenuLayout])

  useLayoutEffect(() => {
    if (!isUserMenuOpen) {
      setUserMenuLayout(null)
      return
    }
    syncUserMenuLayout()
    window.addEventListener('resize', syncUserMenuLayout)
    window.addEventListener('scroll', syncUserMenuLayout, { passive: true })
    return () => {
      window.removeEventListener('resize', syncUserMenuLayout)
      window.removeEventListener('scroll', syncUserMenuLayout)
    }
  }, [isUserMenuOpen, isHeaderVisible, syncUserMenuLayout])

  // Отслеживание прокрутки для динамического хедера
  useEffect(() => {
    // Инициализируем начальную позицию
    lastScrollY.current = window.scrollY

    const handleScroll = () => {
      const currentScrollY = window.scrollY
      const scrollDifference = currentScrollY - lastScrollY.current

      // Минимальная разница для срабатывания (чтобы избежать дрожания)
      const threshold = 10

      // В начале страницы всегда показываем
      if (currentScrollY <= 50) {
        setIsHeaderVisible(true)
      } 
      // Если прокрутили вниз
      else if (scrollDifference > threshold && currentScrollY > 100) {
        setIsHeaderVisible(false)
      } 
      // Если прокрутили вверх (любое движение вверх показывает хедер)
      else if (scrollDifference < 0) {
        setIsHeaderVisible(true)
      }

      lastScrollY.current = currentScrollY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Получаем стабильный идентификатор пользователя
  const userId = session?.user?.email || (session?.user as any)?.id || null

  // Загружаем данные профиля для синхронизации (оптимизированная версия)
  useEffect(() => {
    if (!userId) {
      // Очищаем данные профиля при выходе
      if (lastUserIdRef.current !== null) {
        setProfileData(null)
        lastUserIdRef.current = null
      }
      return
    }

    // Загружаем только если еще не загружали или изменился пользователь
    if (lastUserIdRef.current === userId || loadingRef.current) {
      return
    }

    const loadProfile = async () => {
      // Предотвращаем множественные одновременные запросы
      if (loadingRef.current) return
      
      loadingRef.current = true
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 8000)
      try {
        const response = await fetch('/api/profile', { 
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-cache' },
          signal: controller.signal,
        })
        if (response.ok) {
          const data = await response.json()
          setProfileData(data)
          const savedUserId = data.email || userId
          lastUserIdRef.current = savedUserId
        }
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.error('Error loading profile in header:', error)
        }
      } finally {
        clearTimeout(timeoutId)
        loadingRef.current = false
      }
    }

    loadProfile()
  }, [userId])

  // Мгновенно реагируем на изменение имени/ника/аватара в профиле,
  // не дожидаясь перезагрузки страницы.
  useEffect(() => {
    return onProfileUpdated((detail) => {
      setProfileData((prev: any) => {
        const base = prev ?? {}
        const next = { ...base }
        if (detail.name !== undefined) next.name = detail.name
        if (detail.username !== undefined) next.username = detail.username
        if (detail.avatar !== undefined) next.avatar = detail.avatar
        return next
      })
    })
  }, [])

  // Обновляем профиль при фокусе на окне (только если пользователь авторизован)
  useEffect(() => {
    if (!userId) return
    
    const handleFocus = () => {
      // Обновляем только если прошло достаточно времени с последнего запроса
      if (loadingRef.current || lastUserIdRef.current === userId) return
      
      loadingRef.current = true
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 8000)
      fetch('/api/profile', { 
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
        signal: controller.signal,
      })
        .then(response => {
          if (response.ok) return response.json()
          throw new Error('Failed to load profile')
        })
        .then(data => {
          setProfileData(data)
          const savedUserId = data.email || userId
          lastUserIdRef.current = savedUserId
        })
        .catch(error => {
          if ((error as Error).name !== 'AbortError') {
            console.error('Error loading profile in header:', error)
          }
        })
        .finally(() => {
          clearTimeout(timeoutId)
          loadingRef.current = false
        })
    }
    
    window.addEventListener('focus', handleFocus)
    return () => {
      window.removeEventListener('focus', handleFocus)
    }
  }, [userId])

  // Закрываем меню при клике вне его
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false)
      }
    }

    if (isUserMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isUserMenuOpen])

  // Закрываем меню профиля при прокрутке: хедер прячется (translateY) при скролле
  // вниз, и абсолютно спозиционированное меню иначе «зависает» в воздухе.
  useEffect(() => {
    if (!isUserMenuOpen) return
    const handleScrollClose = () => setIsUserMenuOpen(false)
    window.addEventListener('scroll', handleScrollClose, { passive: true })
    return () => window.removeEventListener('scroll', handleScrollClose)
  }, [isUserMenuOpen])

  // Helper to get link style based on active state
  const getLinkStyle = (linkPath: string) => {
    const isActive = pathname === linkPath || (linkPath !== '/' && pathname?.startsWith(linkPath))
    return {
      color: isActive ? '#ffc759' : 'rgba(255, 255, 255, 0.64)',
      fontFamily: 'Inter, sans-serif',
      fontSize: '16px',
      fontStyle: 'normal' as const,
      fontWeight: 500,
      lineHeight: '24px',
      letterSpacing: '-0.128px',
    }
  }

  const isMobileNavActive = (linkPath: string) =>
    pathname === linkPath || (linkPath !== '/' && Boolean(pathname?.startsWith(linkPath)))

  const handleHeaderBack = useCallback(() => {
    const stack = effectiveNavStack
    if (!stack || stack.length <= 1) {
      router.push(session ? '/profile' : '/')
      return
    }
    const target = stack[stack.length - 2]
    const nextStack = stack.slice(0, -1)
    headerNavStackMemory = nextStack
    setNavStack(nextStack)
    backNavigationPathRef.current = target
    skipNextPathSyncRef.current = target
    router.push(target)
  }, [router, session, effectiveNavStack])

  return (
    <>
    <header 
      className="site-header fixed top-0 left-0 right-0 z-50 box-border w-full max-w-full"
      style={{
        transform: isMenuOpen || isHeaderVisible ? 'translateY(0)' : 'translateY(-100%)',
        transition: 'transform 0.3s ease-in-out',
        willChange: 'transform',
      }}
    >
      <div 
        ref={headerInnerRef}
        className="header-inner-container flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] md:items-center"
        style={{
          width: '100%',
          maxWidth: '1440px',
          margin: '0 auto',
          backgroundColor: '#0d0512',
          borderRadius: '16px',
          boxSizing: 'border-box',
        }}
      >
        {/* Logo (+ универсальная кнопка «Back» на мобилке) */}
        <div className="header-brand-cluster flex items-center justify-self-start" style={{ flexShrink: 0, gap: '20px' }}>
          {canGoBack ? (
            <button
              type="button"
              onClick={handleHeaderBack}
              className="champ-header-back md:hidden"
              aria-label="Back"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M14.5 5.5L8 12l6.5 6.5"
                  stroke="rgba(255,255,255,0.72)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ) : null}
          <Link href="/" className="flex items-center">
            <img
              src="/logo/logo-header.svg"
              alt="HackPlatform"
              width={125}
              height={38}
              style={{ width: '125px', height: '38px', flexShrink: 0 }}
            />
          </Link>
        </div>

        {/* Navigation Menu */}
        <nav 
          className="hidden md:flex items-center justify-center justify-self-center"
          style={{
            gap: '93px',
          }}
        >
          <Link
            href={session ? "/profile" : "/"}
            className="hover:opacity-80 transition-opacity"
            style={getLinkStyle(session ? '/profile' : '/')}
          >
            {session ? 'Profile' : 'Home'}
          </Link>
          <Link
            href="/competitions"
            className="hover:opacity-80 transition-opacity"
            style={getLinkStyle('/competitions')}
          >
            Competitions
          </Link>
          <Link
            href="/bugbounty"
            className="hover:opacity-80 transition-opacity"
            style={getLinkStyle('/bugbounty')}
          >
            Bug Bounty
          </Link>
          <Link
            href="/partners"
            className="hover:opacity-80 transition-opacity"
            style={getLinkStyle('/partners')}
          >
            Partners
          </Link>
        </nav>

        {/* Right side - Auth */}
        <div className="header-actions flex items-center justify-end justify-self-end">
            {session?.user ? (
              <div className="relative" ref={userMenuRef}>
                {(() => {
                  // Используем данные из профиля, если они загружены, иначе из сессии
                  const displayName = getProfileDisplayName({
                    name: profileData?.name ?? session.user.name,
                    username: profileData?.username ?? (session.user as { username?: string }).username,
                    email: profileData?.email ?? session.user.email,
                  })
                  const displayUsername = profileData?.username || (session.user as any).username
                  const displayAvatar =
                    profileData?.avatar || (session.user as { image?: string | null }).image

                  const handleSignOut = async () => {
                    setIsUserMenuOpen(false)
                    try {
                      await signOut({
                        callbackUrl: '/',
                        redirect: true,
                      })
                    } catch (error) {
                      console.error('Error signing out:', error)
                      window.location.href = '/'
                    }
                  }

                  return (
                    <>
                      <button
                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                        className="user-button-gradient flex items-center justify-center hover:opacity-80 transition-opacity"
                      >
                        {/* Person icon */}
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="#EBEBF2"/>
                          <path d="M12 14.5C6.99 14.5 2.91 17.86 2.91 22C2.91 22.28 3.13 22.5 3.41 22.5H20.59C20.87 22.5 21.09 22.28 21.09 22C21.09 17.86 17.01 14.5 12 14.5Z" fill="#EBEBF2"/>
                        </svg>
                        <span 
                          className="hidden sm:inline"
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '14px',
                            fontWeight: 500,
                            lineHeight: '20px',
                            letterSpacing: '-0.056px',
                            color: '#EBEBF2',
                            padding: '0 4px',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {displayName}
                        </span>
                      </button>

                      {isUserMenuOpen && (() => {
                        const userRole = (session.user as any)?.role
                        const userId = (session.user as any)?.id || session.user.email
                        const isPartner = userRole === 'partner' || userId === 'partner-1' || session.user.email === 'partner@example.com'
                        const isAdmin = userRole === 'admin' || userId === 'admin-1'
                        
                        return (
                          <div
                            className="absolute z-50 user-menu-dropdown"
                            style={
                              userMenuLayout
                                ? {
                                    position: 'fixed',
                                    top: userMenuLayout.top,
                                    right: userMenuLayout.right,
                                    left: 'auto',
                                  }
                                : undefined
                            }
                          >
                            <div className="user-menu-panel">
                              <div className="user-menu-user">
                                <div className="user-menu-avatar" aria-hidden>
                                  <UserAvatar
                                    src={displayAvatar}
                                    alt={displayName}
                                    className="user-menu-avatar-media"
                                  />
                                </div>
                                <div className="user-menu-identity">
                                  <p className="user-menu-name">{displayName}</p>
                                  {displayUsername ? (
                                    <p className="user-menu-username">@{displayUsername}</p>
                                  ) : null}
                                </div>
                              </div>

                              <div className="user-menu-divider" aria-hidden />

                              {isAdmin && (
                                <Link
                                  href="/admin/bug-bounty"
                                  onClick={() => setIsUserMenuOpen(false)}
                                  className="user-menu-link"
                                >
                                  <img src={iconImages.admin} alt="" className="invert opacity-90" style={{ width: '24px', height: '24px' }} />
                                  Admin dashboard
                                </Link>
                              )}
                              {isPartner && (
                                <Link
                                  href="/partner/dashboard"
                                  onClick={() => setIsUserMenuOpen(false)}
                                  className="user-menu-link"
                                >
                                  <img src={iconImages.partner} alt="" className="invert opacity-90" style={{ width: '24px', height: '24px' }} />
                                  Partner dashboard
                                </Link>
                              )}

                              <button
                                type="button"
                                onClick={() => void handleSignOut()}
                                className="user-menu-logout-btn"
                              >
                                Log out
                              </button>
                            </div>
                          </div>
                        )
                      })()}
                    </>
                  )
                })()}
              </div>
            ) : guestAuthHandlers ? (
              <button
                type="button"
                title="Sign in and register for bug bounty"
                className="login-button-gradient flex justify-center items-center hover:opacity-80 transition-opacity"
                onClick={() => guestAuthHandlers.onLogin()}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="#EBEBF2"/>
                  <path d="M12 14.5C6.99 14.5 2.91 17.86 2.91 22C2.91 22.28 3.13 22.5 3.41 22.5H20.59C20.87 22.5 21.09 22.28 21.09 22C21.09 17.86 17.01 14.5 12 14.5Z" fill="#EBEBF2"/>
                </svg>
                <span
                  className="hidden sm:inline"
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 500,
                    lineHeight: '20px',
                    letterSpacing: '-0.056px',
                    color: '#EBEBF2',
                    padding: '0 4px',
                  }}
                >
                  Sign in
                </span>
              </button>
            ) : (
              <Link href="/auth" title="Sign in and register on the platform">
                <button
                  type="button"
                  className="login-button-gradient flex justify-center items-center hover:opacity-80 transition-opacity"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="#EBEBF2"/>
                    <path d="M12 14.5C6.99 14.5 2.91 17.86 2.91 22C2.91 22.28 3.13 22.5 3.41 22.5H20.59C20.87 22.5 21.09 22.28 21.09 22C21.09 17.86 17.01 14.5 12 14.5Z" fill="#EBEBF2"/>
                  </svg>
                  <span
                    className="hidden sm:inline"
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      lineHeight: '20px',
                      letterSpacing: '-0.056px',
                      color: '#EBEBF2',
                      padding: '0 4px',
                    }}
                  >
                    Sign in
                  </span>
                </button>
              </Link>
            )}
            {isMenuOpen ? (
              <button
                type="button"
                className="hamburger-btn hamburger-btn-bordered md:hidden"
                onClick={() => setIsMenuOpen(false)}
                aria-label="Close menu"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M6 6L18 18M18 6L6 18"
                    stroke="#EBEBF2"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            ) : (
              <button
                type="button"
                className="hamburger-btn hamburger-btn-bordered md:hidden"
                onClick={() => setIsMenuOpen(true)}
                aria-label="Open menu"
                aria-expanded={false}
              >
                <span className="hamburger-line hamburger-line-1" />
                <span className="hamburger-line hamburger-line-2" />
                <span className="hamburger-line hamburger-line-3" />
              </button>
            )}
          </div>
        </div>

      <style jsx>{`
        .header-inner-container {
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2);
        }

        :global(.champ-header-back) {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          border-radius: 8px;
          background: rgba(192, 192, 204, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.48);
          box-sizing: border-box;
          text-decoration: none;
          transition: background-color 0.2s ease;
        }

        :global(.champ-header-back:hover) {
          background: rgba(192, 192, 204, 0.14);
        }

        @media (min-width: 768px) {
          :global(.champ-header-back) {
            display: none !important;
          }
        }

        :global(.site-header) {
          padding: 10px 16px;
          box-sizing: border-box;
        }

        .header-inner-container {
          padding: 16px 24px;
          min-width: 0;
        }

        .header-actions {
          gap: 16px;
          flex-shrink: 0;
        }

        /* Правый край плашки совпадает с правым краем карточки шапки
           (компенсируем правый паддинг .header-inner-container = 24px), а верх
           опускаем ниже нижнего паддинга карточки (16px) + зазор 8px. */
        :global(.user-menu-dropdown) {
          right: -24px;
          top: calc(100% + 24px);
        }

        :global(.user-menu-panel) {
          width: max-content;
          min-width: 225px;
          max-width: min(420px, calc(100vw - 32px));
          padding: 20px;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 16px;
          background-color: #151519;
          border-radius: 8px;
          box-shadow: 0px 10px 15px rgba(0, 0, 0, 0.4);
        }

        :global(.user-menu-user) {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          min-width: 0;
        }

        :global(.user-menu-avatar) {
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(
            305deg,
            #feda3b -2.67%,
            #ef5541 38.9%,
            #801fdb 77.17%,
            #7e2a89 98.46%
          );
        }

        :global(.user-menu-avatar-media) {
          width: 100%;
          height: 100%;
        }

        :global(.user-menu-identity) {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
          min-width: 0;
          flex: 1;
        }

        :global(.user-menu-name) {
          margin: 0;
          width: 100%;
          font-family: Inter, sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.28px;
          color: #fff;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        :global(.user-menu-username) {
          margin: 0;
          width: 100%;
          font-family: Inter, sans-serif;
          font-size: 14px;
          font-weight: 400;
          line-height: 20px;
          letter-spacing: -0.056px;
          color: rgba(255, 255, 255, 0.56);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        :global(.user-menu-divider) {
          width: 100%;
          height: 1px;
          background-color: rgba(255, 255, 255, 0.1);
        }

        :global(.user-menu-link) {
          display: flex;
          align-items: center;
          width: 100%;
          gap: 20px;
          color: rgba(255, 255, 255, 0.72);
          font-family: Inter, sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.128px;
          text-decoration: none;
          transition: opacity 0.2s ease;
        }

        :global(.user-menu-link:hover) {
          opacity: 0.8;
        }

        :global(.user-menu-logout-btn) {
          width: 100%;
          margin: 0;
          padding: 12px 16px;
          border: none;
          border-radius: 8px;
          background-color: #2f2f37;
          color: #ebebf2;
          font-family: Inter, sans-serif;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.128px;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }

        :global(.user-menu-logout-btn:hover) {
          background-color: #383840;
        }

        @media (max-width: 639px) {
          :global(.user-menu-panel) {
            width: max-content;
            min-width: 225px;
            max-width: min(360px, calc(100vw - 24px));
            padding: 16px;
          }

          :global(.user-menu-avatar) {
            display: none;
          }

          :global(.user-menu-user) {
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
          }

          :global(.user-menu-logout-btn) {
            background-color: #e84144;
            color: #fff;
          }

          :global(.user-menu-logout-btn:hover) {
            background-color: #d63a3d;
          }
        }

        /* Как у секций главной: мобильная шапка только до 639px */
        @media (max-width: 639px) {
          :global(.site-header) {
            padding: 10px 20px;
          }

          .header-inner-container {
            padding: 10px 20px;
            max-width: 100%;
          }

          .header-actions {
            gap: 20px;
          }
        }
        
        .login-button-gradient {
          position: relative;
          width: 40px;
          height: 40px;
          padding: 0;
          gap: 2px;
          border-radius: 8px;
          background: transparent;
          border: none;
          cursor: pointer;
          flex-shrink: 0;
        }

        @media (min-width: 640px) {
          .login-button-gradient {
            width: auto;
            height: auto;
            padding: 10px 12px;
          }
        }
        
        .login-button-gradient::before,
        .user-button-gradient::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 8px;
          padding: 1px;
          background: radial-gradient(449.96% 144.97% at -5.1% 0%, #CD81FF 0%, #F23D00 25.5%, #FF9500 50%, #FDB938 100%);
          -webkit-mask: 
            linear-gradient(#fff 0 0) content-box, 
            linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
        }
        
        .user-button-gradient {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          padding: 0;
          gap: 2px;
          border-radius: 8px;
          background: transparent;
          border: none;
          cursor: pointer;
          flex-shrink: 0;
        }
        
        @media (min-width: 640px) {
          .user-button-gradient {
            width: auto;
            height: auto;
            padding: 10px 12px;
          }
        }
        
        /* Animated Hamburger Button */
        .hamburger-btn {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          width: 40px;
          height: 40px;
          padding: 8px;
          background: transparent;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          z-index: 52;
          gap: 5px;
          flex-shrink: 0;
        }

        .hamburger-btn-bordered {
          position: relative;
        }

        .hamburger-btn-bordered::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 8px;
          padding: 1px;
          background: linear-gradient(
            305deg,
            #a55aff 0%,
            #ef5541 45%,
            #feda3b 100%
          );
          -webkit-mask:
            linear-gradient(#fff 0 0) content-box,
            linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
        }
        
        .hamburger-line {
          display: block;
          width: 22px;
          height: 2px;
          background: #fff;
          border-radius: 2px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          transform-origin: center;
        }
        
        /* Desktop styles */
        @media (min-width: 768px) {
          .hamburger-btn {
            display: none !important;
          }
        }
        
      `}</style>
    </header>

    {isMounted && isMenuOpen
      ? createPortal(
          <div className="mobile-menu-root" aria-hidden={false}>
            <div
              className="mobile-menu-backdrop"
              onClick={() => setIsMenuOpen(false)}
              aria-hidden
            />
            <div
              ref={mobileMenuRef}
              className="mobile-menu-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              style={{
                top: menuLayout.top,
                left: menuLayout.left,
                width: menuLayout.width,
              }}
            >
              <nav className="mobile-nav">
                <Link
                  href={session ? '/profile' : '/'}
                  onClick={() => setIsMenuOpen(false)}
                  className={`mobile-nav-link${isMobileNavActive(session ? '/profile' : '/') ? ' mobile-nav-link--active' : ''}`}
                >
                  {session ? 'Profile' : 'Home'}
                </Link>
                <Link
                  href="/competitions"
                  onClick={() => setIsMenuOpen(false)}
                  className={`mobile-nav-link${isMobileNavActive('/competitions') ? ' mobile-nav-link--active' : ''}`}
                >
                  Competitions
                </Link>
                <Link
                  href="/bugbounty"
                  onClick={() => setIsMenuOpen(false)}
                  className={`mobile-nav-link${isMobileNavActive('/bugbounty') ? ' mobile-nav-link--active' : ''}`}
                >
                  Bug Bounty
                </Link>
                <Link
                  href="/partners"
                  onClick={() => setIsMenuOpen(false)}
                  className={`mobile-nav-link${isMobileNavActive('/partners') ? ' mobile-nav-link--active' : ''}`}
                >
                  Partners
                </Link>
              </nav>

              <div className="mobile-menu-footer">
                <button
                  type="button"
                  className="mobile-menu-dismiss"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>
            <style jsx global>{`
              .mobile-menu-root {
                position: fixed;
                inset: 0;
                z-index: 49;
                pointer-events: none;
              }

              .mobile-menu-backdrop {
                position: fixed;
                inset: 0;
                background: rgba(0, 0, 0, 0.75);
                pointer-events: auto;
              }

              .mobile-menu-panel {
                position: fixed;
                bottom: 20px;
                display: flex;
                flex-direction: column;
                box-sizing: border-box;
                padding: 20px;
                background-color: #0d0512;
                border-radius: 16px;
                box-shadow: 0 4px 24px rgba(0, 0, 0, 0.2);
                pointer-events: auto;
                overflow: hidden;
                z-index: 1;
              }

              .mobile-menu-panel .mobile-nav {
                display: flex;
                flex-direction: column;
                gap: 14px;
                flex: 1;
                min-height: 0;
                overflow-y: auto;
              }

              .mobile-menu-panel .mobile-nav-link {
                display: block;
                color: #fff;
                font-family: Inter, sans-serif;
                font-size: 20px;
                font-style: normal;
                font-weight: 500;
                line-height: 130%;
                letter-spacing: -0.32px;
                text-decoration: none;
              }

              .mobile-menu-panel .mobile-nav-link--active {
                color: #ffc759;
              }

              .mobile-menu-panel .mobile-menu-footer {
                flex-shrink: 0;
                margin-top: auto;
                padding-top: 24px;
              }

              .mobile-menu-panel .mobile-menu-dismiss {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                min-height: 56px;
                padding: 16px 24px;
                border: none;
                border-radius: 16px;
                background: #fff;
                color: #0d0512;
                font-family: 'Inter', sans-serif;
                font-size: 16px;
                font-weight: 600;
                line-height: 1.3;
                letter-spacing: -0.128px;
                cursor: pointer;
              }

              @media (min-width: 768px) {
                .mobile-menu-root {
                  display: none !important;
                }
              }
            `}</style>
          </div>,
          document.body,
        )
      : null}
    </>
  )
}
