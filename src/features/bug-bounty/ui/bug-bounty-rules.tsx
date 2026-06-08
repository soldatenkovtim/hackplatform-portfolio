'use client';

import type { CSSProperties } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import { HeroDotTexture } from '@/shared/ui/hero-dot-texture';
import { title4xlHeroStyle } from '@/shared/lib/title-4xl-hero-style';
import { cn } from '@/shared/lib/utils';
import { getBugBountyBrandScopeStyle } from './bug-bounty-brand-scope';
import { bbLegalDocProse as legalProse } from './bug-bounty-legal-doc-prose';
import { normalizeBugBountyLegalProductSlug } from './bug-bounty-legal-href';
import { getBugBountyProductTheme } from './bug-bounty-product-theme';
import { BugBountyWelcomeDesktopFooter } from './bug-bounty-welcome-desktop-footer';
import { BugBountyWelcomeDesktopHeader } from './bug-bounty-welcome-desktop-header';
import { useBugBounty } from './bug-bounty-context';
import { BugBountyMobilePlatformFooter } from './bug-bounty-mobile-platform-footer';
import {
  bugBountyMobileGuestScrollTopClass,
  bugBountyMobileHeroCollabShiftPx,
  useBugBountyPlatformChrome,
} from './bug-bounty-platform-chrome';

/** Title/4XL + `var(--brand-text-icon)` — нумероatанные пункты праatил (кабиno / мобилка). */
const bugBountyRulesSectionTitleStyle: CSSProperties = {
  ...title4xlHeroStyle,
  color: 'var(--brand-text-icon, #FFF)',
};

/** Body/XL + `var(--brand-text-icon)` — пояснения под пунктами праatил (кабиno / мобилка). */
const bugBountyRulesBodyXlStyle: CSSProperties = {
  color: 'var(--brand-text-icon, #FFF)',
  fontFamily:
    'var(--Font-Family-Body, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
  fontSize: 'var(--Font-Size-16, 16px)',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: 'var(--Font-Line-Height-24, 24px)',
  letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
};

export type BugBountyRulesDesktopGuestChrome = {
  onWelcome: () => void;
  onGuestRating: () => void;
  onLogin: () => void;
  onRegister: () => void;
};

export type BugBountyRulesAuthReturnTarget = {
  path: string;
  tab: 'login' | 'register';
};

type BugBountyRulesProps = {
  /**
   * Возatрат на форму atхоyes/регистрации после чтения праatил — те же `bbReturn` / `bbTab`,
   * что у политик (`BugBountyConsentPersonalDataPageClient.onClose`).
   */
  authReturnTarget: BugBountyRulesAuthReturnTarget | null;
  /** ПК: шапка и подatал как на лендинге, текст как у юридических документоat. */
  desktopGuestChrome: BugBountyRulesDesktopGuestChrome;
};

/**
 * Экран «Rules» гостеatого кабиnoа — мобилка: Figma node 618:117236; ПК: колонка и типографика как у политик + шапка/подatал лендинга.
 */
export function BugBountyRules({ authReturnTarget, desktopGuestChrome }: BugBountyRulesProps) {
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { productSlug } = useBugBounty();
  const { platformChromeActive } = useBugBountyPlatformChrome();
  const slug = normalizeBugBountyLegalProductSlug(productSlug);
  const theme = useMemo(() => getBugBountyProductTheme(slug), [slug]);
  const scopeStyle = useMemo(() => getBugBountyBrandScopeStyle(productSlug), [productSlug]);

  const onCloseFromAuthReturn = useCallback(() => {
    if (authReturnTarget) {
      router.push(`${authReturnTarget.path}?bbAuth=1&authTab=${authReturnTarget.tab}`);
      return;
    }
    router.back();
  }, [authReturnTarget, router]);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, []);

  const legalReturnHeader = authReturnTarget ? (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[var(--Background-BG-bgMain,#040405)] backdrop-blur-md">
      <div
        className="flex items-center gap-3 px-4 pb-3 pt-[max(12px,env(safe-area-inset-top,0px))]"
        style={{
          paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))',
          paddingRight: 'max(16px, env(safe-area-inset-right, 0px))',
        }}
      >
        <button
          type="button"
          onClick={onCloseFromAuthReturn}
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] text-white/80 transition-colors hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]"
          style={{ touchAction: 'manipulation' }}
          aria-label="Back"
        >
          <ChevronLeft className="size-5" strokeWidth={2.5} />
        </button>
        <img
          src={theme.brandMainLogoSrc}
          alt={theme.brandMainLogoAlt}
          width={theme.brandMainLogoIntrinsicWidth}
          height={theme.brandMainLogoIntrinsicHeight}
          className={cn(
            'h-8 w-auto max-w-[min(200px,calc(100vw-8rem))] shrink object-contain object-left select-none',
            theme.brandMainLogoImgClassName,
          )}
          decoding="async"
        />
      </div>
    </header>
  ) : null;

  return (
    <>
      <div
        ref={scrollRef}
        className={cn(
          'relative flex flex-col bg-black text-white md:hidden',
          'max-md:fixed max-md:left-0 max-md:right-0 max-md:bottom-0 max-md:overflow-y-auto',
          platformChromeActive ? bugBountyMobileGuestScrollTopClass : 'max-md:top-0',
        )}
        style={{ WebkitOverflowScrolling: 'touch', overscrollBehavior: 'contain' }}
      >
        {legalReturnHeader}
        <HeroDotTexture className="h-[420px]" />

        <div
          className="pointer-events-none absolute left-1/2 top-[min(148px,20svh)] z-0 w-[min(284px,72vw)] -translate-x-1/2"
          style={{ aspectRatio: '284 / 205', maxHeight: 205 }}
          aria-hidden
        >
          <img
            src="/images/bug-bounty/reg-ellipse-2.svg"
            alt=""
            className="h-full w-full object-contain opacity-[0.85]"
            draggable={false}
          />
        </div>

        <div
          className={cn(
            'relative z-10 flex w-full max-w-[393px] flex-1 flex-col px-5',
            platformChromeActive
              ? 'pb-[max(24px,env(safe-area-inset-bottom,0px))]'
              : 'pb-[calc(20px+69px+40px+env(safe-area-inset-bottom,0px))]',
          )}
          style={
            platformChromeActive && !authReturnTarget
              ? { transform: `translateY(-${bugBountyMobileHeroCollabShiftPx}px)` }
              : undefined
          }
        >
          <h1
            className={cn(
              'text-center font-[family-name:var(--font-inter-tight)] text-[24px] font-semibold uppercase leading-8 tracking-[-0.4px] text-white',
              authReturnTarget
                ? 'pt-6'
                : platformChromeActive
                  ? 'pt-6'
                  : 'pt-[calc(24px+env(safe-area-inset-top,0px))]',
            )}
          >
            Rules
          </h1>

          <div className="mt-10 w-full max-w-[353px]">
            <BugBountyRulesBody variant="default" />
          </div>
        </div>
        <BugBountyMobilePlatformFooter />
      </div>

      <div
        className="hidden min-h-[100dvh] w-full flex-col bg-[var(--Background-BG-bgMain,#040405)] text-[var(--text-icon-black-inverse-a-100,#FFF)] md:flex"
        style={{ ...scopeStyle, WebkitOverflowScrolling: 'touch', overscrollBehavior: 'none' }}
      >
        {authReturnTarget ? (
          <div className="shrink-0 border-b border-white/10 bg-[var(--Background-BG-bgMain,#040405)]">
            <div
              className="mx-auto flex w-full max-w-[1920px] items-center gap-3 px-6 py-4 md:px-10 lg:px-14"
              style={{ paddingTop: 'max(16px, env(safe-area-inset-top, 0px))' }}
            >
              <button
                type="button"
                onClick={onCloseFromAuthReturn}
                className="flex size-10 shrink-0 items-center justify-center rounded-[6.667px] bg-[rgba(255,255,255,0.08)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))] transition-colors hover:bg-[rgba(255,255,255,0.12)] hover:text-[var(--text-icon-black-inverse-a-100,#FFF)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(255,255,255,0.2)]"
                aria-label="Back"
              >
                <ChevronLeft className="size-5" strokeWidth={2} />
              </button>
              <img
                src={theme.brandMainLogoSrc}
                alt={theme.brandMainLogoAlt}
                width={theme.brandMainLogoIntrinsicWidth}
                height={theme.brandMainLogoIntrinsicHeight}
                className={cn(
                  'h-8 w-auto max-w-[200px] shrink object-contain object-left select-none',
                  theme.brandMainLogoImgClassName,
                )}
                decoding="async"
              />
            </div>
          </div>
        ) : !platformChromeActive ? (
          <BugBountyWelcomeDesktopHeader
            variant="guest"
            onRules={() => {}}
            onLogin={desktopGuestChrome.onLogin}
            guestCabinetNav={{
              active: 'rules',
              onHome: desktopGuestChrome.onWelcome,
              onRating: desktopGuestChrome.onGuestRating,
              onRules: () => {},
            }}
          />
        ) : null}
        <main
          className="flex min-h-0 min-w-0 flex-1 flex-col items-center overflow-y-auto bg-[var(--Background-BG-bgMain,#040405)] py-5 px-6 md:py-6 md:px-10 lg:py-8 lg:px-14"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {/** items-center + w-full max-w — колонка по центру страницы; текст atнутри остаётся text-left */}
          <div className="w-full max-w-[710px] shrink-0 pb-16 text-left">
            <h1
              className={cn(
                'font-[family-name:var(--Font-Family-Title,var(--font-inter,"Inter_Variable",Inter)),system-ui,sans-serif]',
                '[font-size:var(--Font-Size-24,24px)] font-semibold leading-[var(--Font-Line-Height-32,32px)] tracking-[var(--Font-Letter-Spacing-Tight-2,-0.4px)] text-[var(--text-icon-black-inverse-a-100,#FFF)]',
                'mb-8 text-center text-balance',
              )}
            >
              Rules
            </h1>
            <BugBountyRulesBody variant="legal" />
          </div>
        </main>
        {!platformChromeActive ? (
          <BugBountyWelcomeDesktopFooter
            onRegister={desktopGuestChrome.onRegister}
            onLogin={desktopGuestChrome.onLogin}
          />
        ) : null}
      </div>
    </>
  );
}

type RulesSection = { title: string; body: string };

const FALLBACK_SECTIONS: RulesSection[] = [
  { title: '1. Participants', body: 'All users who registered within the contest.' },
  {
    title: '2. What counts as a bug',
    body: 'Any reproducible error: feature failures, incorrect display, authorization issues, or content typos.',
  },
  {
    title: '3. Report requirements',
    body: 'Title and detailed bug description. Screenshots and video are welcome. Duplicates do not count. Deliberate attacks on the platform lead to disqualification.',
  },
  {
    title: '4. Scoring system',
    body: 'After initial report approval, +1 point in the leaderboard; if finally rejected, the point is removed. Duplicates and unapproved reports earn no points. Organizers may adjust scores with justification.',
  },
  {
    title: '5. Schedule and organizer decisions',
    body: 'Schedule and terms are set by organizers for each season. Organizer decisions are final and not subject to appeal.',
  },
];

function useBugBountyRulesSections(productSlug: string): RulesSection[] {
  const [sections, setSections] = useState<RulesSection[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6_000);

    void (async () => {
      try {
        const q = new URLSearchParams({ productSlug: productSlug.trim().toLowerCase() });
        const res = await fetch(`/api/bug-bounty/rules?${q}`, { signal: controller.signal });
        if (!res.ok) throw new Error('fetch failed');
        const data = (await res.json()) as { sections?: { title: string; body: string }[] };
        if (!cancelled) {
          const custom = data.sections ?? [];
          setSections(custom.length > 0 ? custom : null);
        }
      } catch {
        if (!cancelled) setSections(null);
      } finally {
        clearTimeout(timer);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [productSlug]);

  return sections ?? FALLBACK_SECTIONS;
}

const sessionSectionTitleStyle: CSSProperties = {
  color: 'var(--brand-text-icon, #FFF)',
  fontFamily:
    'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
  fontSize: 'var(--Font-Size-24, 24px)',
  fontStyle: 'normal',
  fontWeight: 600,
  lineHeight: 'var(--Font-Line-Height-32, 32px)',
  letterSpacing: 'var(--Font-Letter-Spacing-Tight-2, -0.4px)',
};

const sessionSectionBodyStyle: CSSProperties = {
  color: 'var(--brand-text-icon, #FFF)',
  fontFamily:
    'var(--Font-Family-Body, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
  fontSize: 'var(--Font-Size-16, 16px)',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: 'var(--Font-Line-Height-24, 24px)',
  letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
};

type RulesBodyProps = {
  /** `legal` — как тело политик (ПК-гость); `default` — базоatый стиль; `session` — аatторизоatанный кабиno. */
  variant?: 'default' | 'legal' | 'session';
};

/**
 * Rules of БД (кастомные через админку) или станyesртный fallback.
 */
export function BugBountyRulesBody({ variant = 'default' }: RulesBodyProps) {
  const { productSlug } = useBugBounty();
  const sections = useBugBountyRulesSections(productSlug);

  if (variant === 'session') {
    return (
      <div className="flex flex-col gap-4">
        {sections.map((section, i) => (
          <section key={i}>
            <h2 className="m-0 mb-2" style={sessionSectionTitleStyle}>
              {section.title}
            </h2>
            <p className="m-0 whitespace-pre-line" style={sessionSectionBodyStyle}>
              {section.body}
            </p>
          </section>
        ))}
      </div>
    );
  }

  if (variant === 'legal') {
    const s = legalProse;
    return (
      <div className={s.root}>
        {sections.map((section, i) => (
          <div key={i}>
            <h2 className={s.h2}>{section.title}</h2>
            <p className={cn(s.p, 'whitespace-pre-line')}>{section.body}</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {sections.map((section, i) => (
        <section key={i}>
          <h2 className="m-0 mb-2" style={bugBountyRulesSectionTitleStyle}>
            {section.title}
          </h2>
          <p className="m-0 whitespace-pre-line" style={bugBountyRulesBodyXlStyle}>
            {section.body}
          </p>
        </section>
      ))}
    </div>
  );
}
