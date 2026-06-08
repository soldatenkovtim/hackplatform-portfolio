'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import {
  BugBountyAuth,
  type BugBountyRegisterCompleteResult,
} from '@/features/bug-bounty/ui/bug-bounty-auth';
import { BugBountyProvider, useBugBounty } from '@/features/bug-bounty/ui/bug-bounty-context';
import { completeUnifiedRegistration } from '@/features/bug-bounty/ui/unified-auth-client';
import { DEFAULT_BUG_BOUNTY_PRODUCT_SLUG } from '@/shared/lib/bug-bounty/products';

function AuthPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useSession();
  const { participantKey, loading, applyRegisteredProfile, adoptParticipantKey, productSlug } =
    useBugBounty();
  const [sessionReady, setSessionReady] = useState(false);

  const callbackUrlRaw = searchParams?.get('callbackUrl')?.trim();
  const callbackUrl =
    callbackUrlRaw && callbackUrlRaw.startsWith('/') && !callbackUrlRaw.startsWith('//')
      ? callbackUrlRaw
      : '/profile';
  const authTab = searchParams?.get('mode') === 'register' ? 'register' : 'login';
  const resetToken = searchParams?.get('resetToken')?.trim() || null;

  useEffect(() => {
    if (status !== 'loading') {
      setSessionReady(true);
    }
  }, [status]);

  useEffect(() => {
    if (status === 'authenticated') {
      router.replace(callbackUrl);
    }
  }, [status, callbackUrl, router]);

  const handleRegister = useCallback(
    async (data: {
      email: string;
      displayName: string;
      birthDate: string;
      phone: string;
      password: string;
    }): Promise<BugBountyRegisterCompleteResult> => {
      if (!participantKey) {
        toast.error('Session not ready — refresh the page');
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
        toast.error(result.error ?? 'Registration failed');
        return { success: false };
      }

      applyRegisteredProfile(
        {
          email: result.profile.email,
          displayName: result.profile.displayName,
          phone: result.profile.phone,
        },
        'not_enrolled',
      );
      await adoptParticipantKey(result.profile.participantKey);
      router.replace(callbackUrl);
      return { success: true };
    },
    [
      participantKey,
      productSlug,
      applyRegisteredProfile,
      adoptParticipantKey,
      router,
      callbackUrl,
    ],
  );

  const handleBack = useCallback(() => {
    if (callbackUrl !== '/profile') {
      router.push(callbackUrl);
      return;
    }
    router.replace('/');
  }, [router, callbackUrl]);

  if (loading || (!sessionReady && status === 'loading')) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-black text-[15px] text-white/50 md:min-h-screen md:text-base">
        Loading…
      </div>
    );
  }

  if (!participantKey) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 bg-black px-4 text-center text-[15px] text-white/60 md:min-h-screen md:text-base">
        <p>
          Could not prepare the session. Make sure localStorage is allowed for this site and refresh
          the page.
        </p>
      </div>
    );
  }

  return (
    <BugBountyAuth
      key={`${authTab}-${resetToken ?? ''}`}
      initialTab={authTab}
      initialPasswordResetToken={resetToken}
      participantKey={participantKey}
      productSlug={productSlug}
      hideMobileDotTexture
      collabMobileHeader
      onBack={handleBack}
      onLoginSuccess={async (key) => {
        const ok = await adoptParticipantKey(key);
        if (!ok) {
          toast.error('Signed in, but profile failed to load. Refresh the page.');
          return;
        }
        router.replace(callbackUrl);
      }}
      onComplete={handleRegister}
    />
  );
}

function AuthPageFallback() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-black text-white/50">
      Loading…
    </div>
  );
}

export function AuthPageClient() {
  return (
    <Suspense fallback={<AuthPageFallback />}>
      <BugBountyProvider productSlug={DEFAULT_BUG_BOUNTY_PRODUCT_SLUG}>
        <AuthPageInner />
      </BugBountyProvider>
    </Suspense>
  );
}
