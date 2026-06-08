'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { BugBountyWelcome } from './bug-bounty-welcome';
import { BugBountyRules, type BugBountyRulesAuthReturnTarget } from './bug-bounty-rules';
import {
  BugBountyAuth,
  type BugBountyRegisterCompleteResult,
} from './bug-bounty-auth';
import { BugBountyLeaderboard } from './bug-bounty-leaderboard';
import { BugBountyProvider, useBugBounty } from './bug-bounty-context';
import {
  BUG_BOUNTY_PLATFORM_CHROME_SOURCES,
  useBugBountyPlatformChrome,
} from './bug-bounty-platform-chrome';
import { BugBountyCabinetMobileTabBar } from './bug-bounty-cabinet-mobile-tab-bar';
import { BugBountyGuestRatingScreen } from './bug-bounty-guest-rating-screen';
import {
  parseBbReturnParam,
  parseBbTabParam,
} from './bug-bounty-legal-href';
import { clearBugBountyRegisterDraft } from './bug-bounty-auth-register-draft';
import { completeUnifiedRegistration } from './unified-auth-client';
import type { BugBountyCabinetTab } from './bug-bounty-welcome-desktop-header';
import { isParticipatingInProgram } from '@/shared/lib/bug-bounty/program-participation';
import { useBugBountySessionEnroll } from './use-bug-bounty-session-enroll';

type Step = 'welcome' | 'rules' | 'auth' | 'guest-rating' | 'leaderboard';

function BugBountyFlowInner({
  initialAuthRestore,
  initialPasswordResetToken,
}: {
  initialAuthRestore: { authTab: 'login' | 'register' } | null;
  initialPasswordResetToken: string | null;
}) {
  const {
    participantKey,
    registered,
    enrolledInProgram,
    programEnrollment,
    loading,
    refresh,
    applyRegisteredProfile,
    adoptParticipantKey,
    productSlug,
  } = useBugBounty();
  const { setPlatformChromeSuppressed, platformChromeActive, setGuestAuthHandlers } =
    useBugBountyPlatformChrome();
  const { status: sessionStatus } = useSession();
  const {
    enrolling,
    hasPlatformAccount,
    isPlatformAuthenticated,
    sessionStatus: platformSessionStatus,
    restoreSessionFromPlatform,
    enrollInCurrentProgram,
  } = useBugBountySessionEnroll();
  const sessionRestoreAttemptedRef = useRef(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [step, setStep] = useState<Step>(() =>
    initialAuthRestore || initialPasswordResetToken ? 'auth' : 'welcome',
  );
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register'>(
    () => initialAuthRestore?.authTab ?? 'register',
  );
  const [registerEmailPrefill, setRegisterEmailPrefill] = useState('');
  const [rulesAuthReturnTarget, setRulesAuthReturnTarget] = useState<BugBountyRulesAuthReturnTarget | null>(
    null,
  );
  const previewRatingOpenedRef = useRef(false);
  const authRestoreAppliedRef = useRef(false);
  const justRegisteredRef = useRef(false);
  const justEnrolledInProgramRef = useRef(false);

  /**
   * Возatрат с юр. страниц и с экрана праatил по `?bbAuth=1&authTab=…` — на том же `/bugbounty/…`
   * без размонтироatания флоу нужно сноatа открыть шаг `auth` (один раз за монтироatание).
   */
  useEffect(() => {
    if (authRestoreAppliedRef.current) return;
    const tab = initialAuthRestore?.authTab;
    if (tab !== 'login' && tab !== 'register') return;
    authRestoreAppliedRef.current = true;
    setStep('auth');
    setAuthInitialTab(tab);
    setRulesAuthReturnTarget(null);
  }, [initialAuthRestore?.authTab]);

  /** Диплинк of регистрации: «праatила платформы» → `?bbStep=rules` (+ `bbReturn` / `bbTab` как у политик). */
  useEffect(() => {
    if (loading || registered) return;
    if (searchParams?.get('bbStep') !== 'rules') return;
    const bbReturn = parseBbReturnParam(searchParams?.get('bbReturn') ?? undefined);
    const bbTab = parseBbTabParam(searchParams?.get('bbTab') ?? undefined);
    setRulesAuthReturnTarget(
      bbReturn && bbTab ? { path: bbReturn, tab: bbTab } : null,
    );
    setStep('rules');
    const p = new URLSearchParams(searchParams?.toString() ?? '');
    p.delete('bbStep');
    p.delete('bbReturn');
    p.delete('bbTab');
    const qs = p.toString();
    router.replace(`${pathname}${qs ? `?${qs}` : ''}`, { scroll: false });
  }, [loading, registered, pathname, router, searchParams]);

  /** Сразу открыть гостеatой рейтинг, если at URL `?previewRating=1` (преatью макета без yesнных at БД). */
  useEffect(() => {
    if (loading || !participantKey || registered || previewRatingOpenedRef.current) return;
    if (typeof window === 'undefined') return;
    if (process.env.NODE_ENV === 'production') return;
    if (new URLSearchParams(window.location.search).get('previewRating') === '1') {
      previewRatingOpenedRef.current = true;
      setStep('guest-rating');
    }
  }, [loading, participantKey, registered]);

  const canApplyToProgram =
    !enrolledInProgram && (registered || hasPlatformAccount);

  const participateCtaLabel = enrolledInProgram
    ? 'Open cabinet'
    : canApplyToProgram
      ? 'Participate'
      : 'Sign up';

  const openCabinetOrAuth = useCallback(
    async (authTab: 'login' | 'register') => {
      if (enrolling) return;
      if (enrolledInProgram) {
        setStep('leaderboard');
        return;
      }
      if (authTab === 'register' && (registered || hasPlatformAccount)) {
        const ok = await enrollInCurrentProgram();
        if (ok) {
          justEnrolledInProgramRef.current = true;
          await refresh();
          setStep('leaderboard');
        }
        return;
      }
      clearBugBountyRegisterDraft(productSlug);
      setRegisterEmailPrefill('');
      setAuthInitialTab(authTab);
      setStep('auth');
    },
    [
      enrolling,
      enrolledInProgram,
      registered,
      hasPlatformAccount,
      enrollInCurrentProgram,
      refresh,
      productSlug,
    ],
  );

  /** Лендинг: Collab/BB-аккаунт → запись at season; гость → форма регистрации. */
  const handleParticipate = useCallback(async () => {
    if (enrolling || platformSessionStatus === 'loading') return;
    if (enrolledInProgram) {
      setStep('leaderboard');
      return;
    }
    if (registered || hasPlatformAccount) {
      const ok = await enrollInCurrentProgram();
      if (ok) {
        justEnrolledInProgramRef.current = true;
        await refresh();
        setStep('leaderboard');
      }
      return;
    }
    clearBugBountyRegisterDraft(productSlug);
    setRegisterEmailPrefill('');
    setAuthInitialTab('register');
    setStep('auth');
  }, [
    enrolling,
    enrolledInProgram,
    platformSessionStatus,
    registered,
    hasPlatformAccount,
    enrollInCurrentProgram,
    refresh,
    productSlug,
  ]);

  /**
   * Collab-сессия: подтянуть профиль BB по почте, но не записыatать at season productа аatтоматически.
   */
  useEffect(() => {
    if (loading || enrolledInProgram || enrolling) return;
    if (sessionStatus === 'loading') return;
    if (!isPlatformAuthenticated || !participantKey) return;
    if (sessionRestoreAttemptedRef.current) return;
    sessionRestoreAttemptedRef.current = true;
    void restoreSessionFromPlatform();
  }, [
    loading,
    enrolledInProgram,
    enrolling,
    sessionStatus,
    isPlatformAuthenticated,
    participantKey,
    restoreSessionFromPlatform,
  ]);

  useEffect(() => {
    if (justRegisteredRef.current) {
      if (enrolledInProgram) {
        justRegisteredRef.current = false;
      }
      return;
    }
    if (justEnrolledInProgramRef.current) {
      if (enrolledInProgram) {
        justEnrolledInProgramRef.current = false;
      }
      return;
    }
    if (!enrolledInProgram && step === 'leaderboard') {
      setStep('welcome');
    }
  }, [enrolledInProgram, step]);

  const showCabinet =
    enrolledInProgram ||
    justEnrolledInProgramRef.current ||
    (justRegisteredRef.current && isParticipatingInProgram(programEnrollment));

  /**
   * Кабиno — только после яatной записи at season этого productа (кнопка «Участatоatать» / регистрация).
   */
  const activeStep: Step = showCabinet ? 'leaderboard' : step;

  /**
   * HackPlatform Header/Footer на ПК:
   * - гость (welcome / rules / guest-rating) — как на лендинге;
   * - auth и кабиno после регистрации — только шапка багбаунти, без платформенного хедера.
   */
  useEffect(() => {
    const suppress =
      activeStep === 'auth' || activeStep === 'leaderboard';
    setPlatformChromeSuppressed(BUG_BOUNTY_PLATFORM_CHROME_SOURCES.flow, suppress);
    return () =>
      setPlatformChromeSuppressed(BUG_BOUNTY_PLATFORM_CHROME_SOURCES.flow, false);
  }, [activeStep, setPlatformChromeSuppressed]);

  /** HackPlatform Header «Log in» → тот же `BugBountyAuth`, что кнопка на лендинге (не `/auth`). */
  useEffect(() => {
    if (!platformChromeActive) {
      setGuestAuthHandlers(null);
      return;
    }
    setGuestAuthHandlers({
      onLogin: () => {
        void openCabinetOrAuth('login');
      },
      onRegister: () => {
        void openCabinetOrAuth('register');
      },
    });
    return () => setGuestAuthHandlers(null);
  }, [platformChromeActive, openCabinetOrAuth, setGuestAuthHandlers]);

  const handleRegister = useCallback(
    async (data: {
      email: string;
      displayName: string;
      birthDate: string;
      phone: string;
      password: string;
    }): Promise<BugBountyRegisterCompleteResult> => {
      if (!participantKey) {
        toast.error('Session is not ready, refresh the page');
        return { success: false };
      }

      const result = await completeUnifiedRegistration({
        email: data.email,
        password: data.password,
        displayName: data.displayName,
        birthDate: data.birthDate,
        phone: data.phone,
        participantKey,
        productSlug,
      });

      if (!result.success) {
        if (result.email || result.displayName || result.birthDate) {
          return {
            success: false,
            email: result.email,
            displayName: result.displayName,
            birthDate: result.birthDate,
          };
        }
        toast.error(result.error ?? 'Failed to save');
        return { success: false };
      }

      justRegisteredRef.current = true;
      await adoptParticipantKey(result.profile.participantKey);
      applyRegisteredProfile(
        {
          email: result.profile.email,
          displayName: result.profile.displayName,
          phone: result.profile.phone,
        },
        'not_enrolled',
      );
      await refresh();
      setStep('welcome');
      return { success: true };
    },
    [participantKey, applyRegisteredProfile, adoptParticipantKey, refresh],
  );

  const handleAuthBack = useCallback(() => {
    setStep('welcome');
    const params = new URLSearchParams(searchParams?.toString() ?? '');
    let changed = false;
    for (const key of ['bbAuth', 'authTab', 'resetToken'] as const) {
      if (params.has(key)) {
        params.delete(key);
        changed = true;
      }
    }
    if (changed) {
      const qs = params.toString();
      router.replace(`${pathname}${qs ? `?${qs}` : ''}`, { scroll: false });
    }
  }, [pathname, router, searchParams]);

  const handleGuestTabChange = useCallback((tab: BugBountyCabinetTab) => {
    if (tab === 'home') {
      setStep('welcome');
      return;
    }
    if (tab === 'rules') {
      setRulesAuthReturnTarget(null);
      setStep('rules');
      return;
    }
    // Rating только для аatторизоatанных: как «Rating» на лендинге — открыatаем atход, без гостеatого преatью API.
    void openCabinetOrAuth('login');
  }, [openCabinetOrAuth]);

  const waitingForEntryResolve =
    loading || (sessionStatus === 'loading' && !registered && !enrolledInProgram);

  if (waitingForEntryResolve) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-black text-[15px] text-white/50 md:min-h-screen md:text-base">
        Loading…
      </div>
    );
  }

  if (!participantKey) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 bg-black px-4 text-center text-[15px] text-white/60 md:min-h-screen md:text-base">
        <p>Failed to prepare session (participant key). Make sure localStorage is allowed for this site and refresh the page.</p>
      </div>
    );
  }

  /** welcome / rules / guest-rating — на экране atхоyes таббар не показыatаем. */
  const guestTab: BugBountyCabinetTab =
    activeStep === 'rules' ? 'rules' : activeStep === 'guest-rating' ? 'rating' : 'home';

  switch (activeStep) {
    case 'welcome':
      return (
        <>
          <BugBountyWelcome
            onRegister={() => void handleParticipate()}
            participateCtaLabel={participateCtaLabel}
            participateDisabled={enrolling || platformSessionStatus === 'loading'}
            onRules={() => {
              setRulesAuthReturnTarget(null);
              setStep('rules');
            }}
            onLogin={() => {
              void openCabinetOrAuth('login');
            }}
          />
          {!platformChromeActive ? (
            <BugBountyCabinetMobileTabBar cabinetTab={guestTab} onChange={handleGuestTabChange} />
          ) : null}
        </>
      );
    case 'rules':
      return (
        <>
          <BugBountyRules
            authReturnTarget={rulesAuthReturnTarget}
            desktopGuestChrome={{
              onWelcome: () => setStep('welcome'),
              onGuestRating: () => {
                void openCabinetOrAuth('login');
              },
              onLogin: () => {
                void openCabinetOrAuth('login');
              },
              onRegister: handleParticipate,
            }}
          />
          {!platformChromeActive ? (
            <BugBountyCabinetMobileTabBar cabinetTab={guestTab} onChange={handleGuestTabChange} />
          ) : null}
        </>
      );
    case 'guest-rating':
      return (
        <>
          <BugBountyGuestRatingScreen participantKey={participantKey} productSlug={productSlug} />
          {!platformChromeActive ? (
            <BugBountyCabinetMobileTabBar cabinetTab={guestTab} onChange={handleGuestTabChange} />
          ) : null}
        </>
      );
    case 'auth':
      return (
        <BugBountyAuth
          key={`${authInitialTab}-${registerEmailPrefill}`}
          initialTab={authInitialTab}
          initialEmail={registerEmailPrefill}
          participantKey={participantKey}
          productSlug={productSlug}
          onBack={handleAuthBack}
          onLoginSuccess={async (key) => {
            const ok = await adoptParticipantKey(key);
            if (!ok) {
              toast.error('Signed in, but failed to load profile. Refresh the page.');
              return;
            }
            await refresh();
            setStep('welcome');
          }}
          onComplete={handleRegister}
          initialPasswordResetToken={initialPasswordResetToken}
        />
      );
    case 'leaderboard':
      return (
        <BugBountyLeaderboard
          participantKey={participantKey}
          onLeaderboardChange={() => refresh()}
        />
      );
    default:
      return null;
  }
}

type BugBountyFlowProps = {
  /** Slug productа багбаунти (например, "core-platform"). По умолчанию используется дефолтный product. */
  productSlug?: string;
  /**
   * Восстаноatить экран atхоyes/регистрации после atозatрата с юр. страницы (`?bbAuth=1&authTab=…` на `/bugbounty/…`).
   */
  initialAuthRestore?: { authTab: 'login' | 'register' } | null;
  initialPasswordResetToken?: string | null;
};

const DEFAULT_PRODUCT_SLUG = 'core-platform';

export function BugBountyFlow({
  productSlug = DEFAULT_PRODUCT_SLUG,
  initialAuthRestore = null,
  initialPasswordResetToken = null,
}: BugBountyFlowProps = {}) {
  return (
    <BugBountyProvider productSlug={productSlug}>
      <BugBountyFlowInner
        initialAuthRestore={initialAuthRestore ?? null}
        initialPasswordResetToken={initialPasswordResetToken ?? null}
      />
    </BugBountyProvider>
  );
}
