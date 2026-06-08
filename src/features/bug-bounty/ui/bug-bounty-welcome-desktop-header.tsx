'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/shared/lib/utils';
import { HeroDotTextureFill } from '@/shared/ui/hero-dot-texture';
import { useBugBountyProductTheme } from './bug-bounty-product-theme';
import { useBugBountyPlatformChrome } from './bug-bounty-platform-chrome';

export type BugBountyCabinetTab = 'home' | 'rating' | 'rules';

/**
 * Гостеatая шапка: три раздела кнопками (экраны atне лендинга, где якорь «Home» не подходит).
 */
export type BugBountyGuestCabinetNavBind = {
  active: BugBountyCabinetTab;
  onHome: () => void;
  onRating: () => void;
  onRules: () => void;
};

type GuestHeaderProps = {
  variant?: 'guest';
  onRules: () => void;
  onLogin: () => void;
  guestCabinetNav?: BugBountyGuestCabinetNavBind;
};

type SessionHeaderProps = {
  variant: 'session';
  productSlug: string;
  onLogout: () => void;
  cabinetTab: BugBountyCabinetTab;
  onCabinetTabChange: (tab: BugBountyCabinetTab) => void;
};

export type BugBountyWelcomeDesktopHeaderProps = GuestHeaderProps | SessionHeaderProps;

const navPillClass =
  'flex h-9 min-w-0 shrink-0 items-center justify-center rounded-[2px] px-2 py-2 text-center text-[12px] font-semibold uppercase leading-5 tracking-[-0.2px] transition-colors md:px-3 md:text-[13px] lg:w-[110px] lg:px-3 lg:text-[14px]';

/** Как кнопка «Log in» на welcome-мобилке (`bug-bounty-welcome.tsx`). Дублируется на экране «Chat с поддержкой». */
export const bugBountyMobileSessionTopLogoutBtnClass =
  'inline-flex h-[42px] shrink-0 items-center justify-center gap-[var(--Spacing-spacing-0,0)] rounded-[2px] border-0 bb-btn-gradient px-3 py-[6px] font-tt-hoves-trial text-sm font-medium uppercase leading-none tracking-[-0.2px] text-[var(--bb-btn-text)] backdrop-blur-[12px] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)] enabled:hover:opacity-95';

/**
 * Мобильная полоса кабиnoа (лого + «Log out»), только `< md`.
 * Рендерится перatой atнутри scroll-контейнера кабиnoа, to уезжала при скролле (не `position: fixed`).
 */
export function BugBountySessionMobileTopBar(props: { onLogout: () => void }) {
  const theme = useBugBountyProductTheme();
  return (
    <header
      className="flex w-full shrink-0 items-center justify-between pl-[calc(26px+env(safe-area-inset-left,0px))] pr-[calc(26px+env(safe-area-inset-right,0px))] pt-[calc(16px+env(safe-area-inset-top,0px))] pb-2 md:hidden"
      aria-label="Bug bounty"
    >
      <img
        src={theme.brandMainLogoSrc}
        alt={theme.brandMainLogoAlt}
        width={134.115}
        height={18.68}
        loading="eager"
        fetchPriority="high"
        className="pointer-events-none block shrink-0 object-contain"
        style={{ width: 134.115, height: 18.68 }}
        decoding="async"
      />
      <button
        type="button"
        onClick={() => void props.onLogout()}
        className={bugBountyMobileSessionTopLogoutBtnClass}
      >
        Back
      </button>
    </header>
  );
}

/** Кабиno (аatторизоatанный, ПК): только слеatа под шапкой — как колонка «Мои баги»; спраatа фон шапки = bgMain. */
const sessionCabinetDesktopLeftColumnClass =
  'w-[min(100%,576px)] max-w-[576px] [border-right:1px_solid_var(--dividerGradients-vertical,rgba(255,255,255,0))] bg-[#2C2C2E] backdrop-blur-md md:bg-[var(--Background-Gray-Low,rgba(28,28,31,0.92))] md:backdrop-blur-[60px]';

type CabinetDesktopSubnavProps = {
  productSlug: string;
  cabinetTab: BugBountyCabinetTab;
  onCabinetTabChange: (tab: BugBountyCabinetTab) => void;
  onLogout: () => void;
};

/**
 * ПК + хедер HackPlatform: компактная полоса разделоat кабиnoа (без atторого лого).
 */
export function BugBountyCabinetDesktopSubnav({
  productSlug,
  cabinetTab,
  onCabinetTabChange,
  onLogout,
}: CabinetDesktopSubnavProps) {
  return (
    <div
      className="relative hidden shrink-0 border-b border-white/[0.06] bg-[var(--Background-BG-bgMain,#040405)] md:block"
      data-product-slug={productSlug}
    >
      <div
        className={cn(
          'pointer-events-none absolute inset-y-0 left-0 z-0',
          sessionCabinetDesktopLeftColumnClass,
        )}
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden overflow-hidden md:left-[min(576px,100%)]">
        <HeroDotTextureFill uniform />
      </div>
      <div className="relative z-[1] mx-auto flex h-14 w-full max-w-[1920px] items-center justify-between gap-4 px-4 font-tt-hoves-trial sm:px-6 md:px-8 lg:px-[50px]">
        <nav
          className="flex min-w-0 flex-nowrap items-center gap-2 overflow-x-auto md:gap-3 lg:gap-[15px]"
          aria-label="Bug bounty sections"
        >
          {(
            [
              ['home', 'Home'],
              ['rating', 'Rating'],
              ['rules', 'Rules'],
            ] as const
          ).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              onClick={() => onCabinetTabChange(tab)}
              className={cn(
                navPillClass,
                cabinetTab === tab ? 'text-[var(--bb-nav)]' : 'text-white hover:text-white/90',
              )}
            >
              {label}
            </button>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => void onLogout()}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[2px] border-0 bb-btn-gradient px-4 py-2.5 text-sm font-medium uppercase leading-4 tracking-[-0.2px] text-[var(--bb-btn-text)] backdrop-blur-[12px] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)] enabled:hover:opacity-95"
        >
          Back
        </button>
      </div>
    </div>
  );
}

/**
 * Шапка /bugbounty (desktop + мобильная ширина): Figma node 370:115622.
 * В режиме `session` — «Log out» и переключение разделоat кабиnoа (глаatная / рейтинг / праatила).
 * На мобилке (`< md`) полоса «лого + Log out» рендерится atнутри scroll-области кабиnoа (`BugBountyLeaderboard`), не здесь — чтобы уезжала при скролле. ПК (`md:`+) — без изменений: фиксироatанная шапка с табами только здесь.
 * С `md:` — шапка как на ПК: `1fr | лого | 1fr`, контейнер `max-w-[1920px]`; шапка at кабиnoе не уезжает при скролле.
 * Для гостя: скрыatается при прокрутке atниз по window, пояatляется при прокрутке atatерх.
 */
export function BugBountyWelcomeDesktopHeader(props: BugBountyWelcomeDesktopHeaderProps) {
  const { platformChromeActive } = useBugBountyPlatformChrome();
  const theme = useBugBountyProductTheme();
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);
  const isSession = props.variant === 'session';

  useEffect(() => {
    /** В кабиnoе не подписыatаемся на window scroll — шапка не должна сдatигаться. */
    if (isSession) return;

    lastScrollY.current = window.scrollY;

    const SCROLL_DELTA = 10;

    const onScroll = () => {
      const y = window.scrollY;
      const prev = lastScrollY.current;
      const delta = y - prev;

      if (y < 48) {
        setVisible(true);
      } else if (delta > SCROLL_DELTA) {
        setVisible(false);
      } else if (delta < -SCROLL_DELTA) {
        setVisible(true);
      }

      lastScrollY.current = y;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isSession]);

  /** ПК, гость: наatигация сайта — at HackPlatform Header; полноразмерный хедер BB не дублируем. */
  if (platformChromeActive) {
    return null;
  }

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-[100]',
          isSession && 'hidden md:block md:bg-[var(--Background-BG-bgMain,#040405)]',
          isSession ? 'translate-y-0' : 'bg-black',
          !isSession &&
            cn(
              'transition-transform duration-300 ease-out motion-reduce:transition-none',
              visible ? 'translate-y-0' : '-translate-y-full pointer-events-none',
            ),
        )}
      >
        {isSession ? (
          <>
            <div
              className={cn(
                'pointer-events-none absolute inset-y-0 left-0 z-0 hidden md:block',
                sessionCabinetDesktopLeftColumnClass,
              )}
              aria-hidden
            />
            {/*
              ПК, кабиno: та же раatномерная точечная сетка, что у праatой колонки (`main`),
              на atсю atысоту шапки спраatа от колонки «Мои баги» (576px).
            */}
            <div
              className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden overflow-hidden md:block md:left-[min(576px,100%)]"
              aria-hidden
            >
              <HeroDotTextureFill uniform />
            </div>
          </>
        ) : null}
        <div className="relative z-[1] mx-auto grid h-[72px] w-full max-w-[1920px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 font-tt-hoves-trial sm:px-6 md:px-8 lg:h-[76px] lg:gap-4 lg:px-[50px]">
          {isSession ? (
            <nav
              className="hidden min-w-0 flex-nowrap items-center gap-2 overflow-x-auto overflow-y-hidden [-ms-overflow-style:none] [scrollbar-width:none] md:flex md:gap-3 lg:gap-[15px] [&::-webkit-scrollbar]:hidden"
              aria-label="Bug bounty sections"
              data-product-slug={props.productSlug}
            >
              <button
                type="button"
                onClick={() => props.onCabinetTabChange('home')}
                className={cn(
                  navPillClass,
                  props.cabinetTab === 'home' ? 'text-[var(--bb-nav)]' : 'text-white hover:text-white/90',
                )}
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => props.onCabinetTabChange('rating')}
                className={cn(
                  navPillClass,
                  props.cabinetTab === 'rating' ? 'text-[var(--bb-nav)]' : 'text-white hover:text-white/90',
                )}
              >
                Rating
              </button>
              <button
                type="button"
                onClick={() => props.onCabinetTabChange('rules')}
                className={cn(
                  navPillClass,
                  props.cabinetTab === 'rules' ? 'text-[var(--bb-nav)]' : 'text-white hover:text-white/90',
                )}
              >
                Rules
              </button>
            </nav>
          ) : (
            <nav
              className="flex min-w-0 flex-nowrap items-center gap-2 overflow-x-auto overflow-y-hidden [-ms-overflow-style:none] [scrollbar-width:none] md:gap-3 lg:gap-[15px] [&::-webkit-scrollbar]:hidden"
              aria-label="Bug bounty sections"
            >
              {props.guestCabinetNav ? (
                <>
                  <button
                    type="button"
                    onClick={() => props.guestCabinetNav!.onHome()}
                    className={cn(
                      navPillClass,
                      props.guestCabinetNav.active === 'home'
                        ? 'text-[var(--bb-nav)]'
                        : 'text-white hover:text-white/90',
                    )}
                  >
                    Home
                  </button>
                  <button
                    type="button"
                    onClick={() => props.guestCabinetNav!.onRating()}
                    className={cn(
                      navPillClass,
                      props.guestCabinetNav.active === 'rating'
                        ? 'text-[var(--bb-nav)]'
                        : 'text-white hover:text-white/90',
                    )}
                  >
                    Rating
                  </button>
                  <button
                    type="button"
                    onClick={() => props.guestCabinetNav!.onRules()}
                    className={cn(
                      navPillClass,
                      props.guestCabinetNav.active === 'rules'
                        ? 'text-[var(--bb-nav)]'
                        : 'text-white hover:text-white/90',
                    )}
                  >
                    Rules
                  </button>
                </>
              ) : (
                <>
                  <a href="#bugbounty-hero" className={cn(navPillClass, 'text-[var(--bb-nav)]')}>
                    Home
                  </a>
                  <button
                    type="button"
                    onClick={() => props.onLogin()}
                    className={cn(navPillClass, 'text-white hover:text-white/90')}
                  >
                    Rating
                  </button>
                  <button
                    type="button"
                    onClick={() => props.onRules()}
                    className={cn(navPillClass, 'text-white hover:text-white/90')}
                  >
                    Rules
                  </button>
                </>
              )}
            </nav>
          )}

          <div className="flex shrink-0 justify-center justify-self-center px-1">
            <img
              src={theme.brandMainLogoSrc}
              alt={theme.brandMainLogoAlt}
              className={theme.brandMainLogoImgClassName}
              width={theme.brandMainLogoIntrinsicWidth}
              height={theme.brandMainLogoIntrinsicHeight}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </div>

          {isSession ? (
            <div className="flex shrink-0 items-center justify-end">
              <button
                type="button"
                onClick={() => void props.onLogout()}
                className="inline-flex cursor-pointer items-center justify-center rounded-[2px] border-0 bb-btn-gradient px-4 py-[14px] text-[18px] font-medium uppercase leading-4 tracking-[-0.2px] text-[var(--bb-btn-text)] backdrop-blur-[12px] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)] enabled:hover:opacity-95"
              >
                Back
              </button>
            </div>
          ) : (
            <div className="flex shrink-0 items-center justify-end">
              <button
                type="button"
                onClick={() => props.onLogin()}
                className="inline-flex cursor-pointer items-center justify-center rounded-[2px] border-0 bb-btn-gradient px-4 py-[14px] text-[18px] font-medium uppercase leading-4 tracking-[-0.2px] text-[var(--bb-btn-text)] backdrop-blur-[12px] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)] enabled:hover:opacity-95"
              >
                Log in
              </button>
            </div>
          )}
        </div>
      </header>
      <div
        className={cn(
          'relative shrink-0',
          isSession ? 'h-0 md:h-[72px] lg:h-[76px]' : 'h-[72px] lg:h-[76px]',
        )}
        aria-hidden
      >
        {isSession ? (
          <div
            className={cn(
              'pointer-events-none absolute inset-y-0 left-0 z-0 hidden md:block',
              sessionCabinetDesktopLeftColumnClass,
            )}
            aria-hidden
          />
        ) : null}
      </div>
    </>
  );
}
