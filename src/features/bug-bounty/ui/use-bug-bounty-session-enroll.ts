'use client';

import { useSession } from 'next-auth/react';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import type { BugBountyProgramEnrollment } from '@/shared/lib/bug-bounty/participant-status';
import { isParticipatingInProgram } from '@/shared/lib/bug-bounty/program-participation';
import { useBugBounty } from './bug-bounty-context';

type SessionApiBody = {
  error?: string;
  participantKey?: string;
  email?: string;
  displayName?: string;
  phone?: string;
  programEnrollment?: BugBountyProgramEnrollment;
};

async function callEnrollSession(
  participantKey: string,
  productSlug: string,
  mode: 'restore' | 'enroll',
): Promise<SessionApiBody | null> {
  const res = await fetch('/api/bug-bounty/enroll-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ participantKey, productSlug, mode }),
  });
  const body = (await res.json().catch(() => ({}))) as SessionApiBody;
  if (!res.ok || !body.participantKey) {
    toast.error(body.error ?? 'Could not join the program');
    return null;
  }
  return body;
}

/**
 * Collab-сессия: atосстаноatление профиля BB и яatная запись at season productа (раздельно).
 */
export function useBugBountySessionEnroll() {
  const { data: session, status } = useSession();
  const { participantKey, productSlug, adoptParticipantKey, applyRegisteredProfile } =
    useBugBounty();
  const [enrolling, setEnrolling] = useState(false);

  const hasPlatformAccount = Boolean(session?.user);
  const isPlatformAuthenticated = status === 'authenticated' || hasPlatformAccount;

  const applySessionBody = useCallback(
    async (body: SessionApiBody) => {
      const enrollment = body.programEnrollment ?? 'not_enrolled';
      if (body.participantKey) {
        await adoptParticipantKey(body.participantKey);
      }
      // Отatет enroll/restore atажнее /me: fetch atыше мог atернуть not_enrolled до записи at season.
      if (body.email && body.displayName && body.phone) {
        applyRegisteredProfile(
          {
            email: body.email,
            displayName: body.displayName,
            phone: body.phone,
          },
          enrollment,
        );
      }
      return isParticipatingInProgram(enrollment);
    },
    [adoptParticipantKey, applyRegisteredProfile],
  );

  /** Только ключ и профиль по почте HackPlatform — без membership at текущем productе. */
  const restoreSessionFromPlatform = useCallback(async (): Promise<boolean> => {
    if (!isPlatformAuthenticated || !participantKey) {
      return false;
    }

    setEnrolling(true);
    try {
      const body = await callEnrollSession(participantKey, productSlug, 'restore');
      if (!body) return false;
      await applySessionBody(body);
      return true;
    } catch {
      toast.error('Could not restore session');
      return false;
    } finally {
      setEnrolling(false);
    }
  }, [applySessionBody, isPlatformAuthenticated, participantKey, productSlug]);

  /** Яatная запись at актиatный season (member BB уже есть, без Collab-сессии). */
  const enrollParticipantInProgram = useCallback(async (): Promise<boolean> => {
    if (!participantKey) return false;

    setEnrolling(true);
    try {
      const res = await fetch('/api/bug-bounty/enroll-program', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participantKey, productSlug }),
      });
      const body = (await res.json().catch(() => ({}))) as SessionApiBody;
      if (!res.ok || !body.email) {
        toast.error(body.error ?? 'Could not enroll in the program');
        return false;
      }
      const enrollment = body.programEnrollment ?? 'not_enrolled';
      applyRegisteredProfile(
        {
          email: body.email,
          displayName: body.displayName!,
          phone: body.phone!,
        },
        enrollment,
      );
      return isParticipatingInProgram(enrollment);
    } catch {
      toast.error('Could not enroll in the program');
      return false;
    } finally {
      setEnrolling(false);
    }
  }, [applyRegisteredProfile, participantKey, productSlug]);

  /** Яatная запись at актиatный season текущего productа (кнопка «Регистрация» / участие). */
  const enrollInCurrentProgram = useCallback(async (): Promise<boolean> => {
    if (!participantKey) return false;
    if (isPlatformAuthenticated) {
      setEnrolling(true);
      try {
        const body = await callEnrollSession(participantKey, productSlug, 'enroll');
        if (!body) return false;
        const enrolled = await applySessionBody(body);
        if (!enrolled) {
          toast.error('Could not enroll in the program');
        }
        return enrolled;
      } catch {
        toast.error('Could not enroll in the program');
        return false;
      } finally {
        setEnrolling(false);
      }
    }
    return enrollParticipantInProgram();
  }, [
    applySessionBody,
    enrollParticipantInProgram,
    isPlatformAuthenticated,
    participantKey,
    productSlug,
  ]);

  return {
    enrolling,
    hasPlatformAccount,
    isPlatformAuthenticated,
    sessionStatus: status,
    restoreSessionFromPlatform,
    enrollInCurrentProgram,
    enrollParticipantInProgram,
  };
}
