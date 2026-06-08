import type { BugBountyProgramEnrollment } from '@/shared/lib/bug-bounty/participant-status';
import { getClientFingerprintHeaderValue } from '@/shared/lib/bug-bounty/client-fingerprint';
import { syncPlatformSessionAfterBugBountyAuth } from './sync-platform-session';

export type UnifiedAuthProfile = {
  email: string;
  displayName: string;
  phone: string;
  participantKey: string;
  programEnrollment: BugBountyProgramEnrollment;
};

type AuthPayload = {
  email: string;
  password: string;
  displayName?: string;
  birthDate?: string;
  phone?: string;
  participantKey: string;
  productSlug?: string;
};

async function parseAuthResponse(res: Response): Promise<{
  ok: boolean;
  status: number;
  body: Record<string, unknown>;
}> {
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: res.ok, status: res.status, body };
}

/** Регистрация через /api/auth/sign-up + сессия NextAuth. */
export async function completeUnifiedRegistration(
  data: AuthPayload,
): Promise<
  | { success: true; profile: UnifiedAuthProfile }
  | {
      success: false;
      status?: number;
      error?: string;
      email?: string;
      displayName?: string;
      birthDate?: string;
    }
> {
  let res: Response;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);
    res = await fetch('/api/auth/sign-up', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: data.email,
        password: data.password,
        displayName: data.displayName,
        birthDate: data.birthDate,
        phone: data.phone,
        participantKey: data.participantKey,
        productSlug: data.productSlug,
      }),
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout));
  } catch {
    return { success: false, error: 'Request timed out. Check your connection.' };
  }

  const { ok, status, body } = await parseAuthResponse(res);
  if (!ok) {
    if (status === 409) {
      return {
        success: false,
        status,
        email: String(body.error ?? 'This email is already in use. Sign in with this email.'),
      };
    }
    if (body.code === 'INVALID_BIRTH_DATE' || body.code === 'UNDERAGE_REGISTRATION') {
      return {
        success: false,
        status,
        birthDate: String(body.error ?? 'Enter a valid date of birth'),
      };
    }
    if (body.code === 'PROFANITY_DISPLAY_NAME') {
      return {
        success: false,
        status,
        displayName: String(body.error ?? 'Inappropriate language in display name'),
      };
    }
    return { success: false, status, error: String(body.error ?? 'Failed to register') };
  }

  const profile = body as unknown as UnifiedAuthProfile;
  if (!profile.email || !profile.participantKey) {
    return { success: false, error: 'Incomplete server response' };
  }

  const synced = await syncPlatformSessionAfterBugBountyAuth(data.email, data.password);
  if (!synced) {
    return {
      success: false,
      error: 'Account created, but sign-in failed. Please sign in manually.',
    };
  }

  return {
    success: true,
    profile: {
      email: profile.email,
      displayName: String(profile.displayName ?? data.displayName ?? ''),
      phone: String(profile.phone ?? data.phone ?? ''),
      participantKey: profile.participantKey,
      programEnrollment: (profile.programEnrollment as BugBountyProgramEnrollment) ?? 'not_enrolled',
    },
  };
}

/** Вход через /api/auth/sign-in + сессия NextAuth. */
export async function completeUnifiedLogin(
  data: Pick<AuthPayload, 'email' | 'password' | 'participantKey' | 'productSlug'>,
): Promise<
  | { success: true; profile: UnifiedAuthProfile }
  | {
      success: false;
      status?: number;
      error?: string;
      code?: string;
    }
> {
  let res: Response;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);
    res = await fetch('/api/auth/sign-in', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client-Fingerprint': getClientFingerprintHeaderValue(),
      },
      body: JSON.stringify({
        email: data.email,
        password: data.password,
        participantKey: data.participantKey,
        productSlug: data.productSlug,
      }),
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout));
  } catch {
    return { success: false, error: 'Request timed out. Check your connection.' };
  }

  const { ok, status, body } = await parseAuthResponse(res);
  if (!ok) {
    return {
      success: false,
      status,
      error: body.error != null ? String(body.error) : 'Failed to sign in',
      code: body.code != null ? String(body.code) : undefined,
    };
  }

  const profile = body as unknown as UnifiedAuthProfile;
  if (!profile.participantKey) {
    return { success: false, error: 'Incomplete server response' };
  }

  const synced = await syncPlatformSessionAfterBugBountyAuth(data.email, data.password);
  if (!synced) {
    return {
      success: false,
      error: 'Credentials are correct, but the platform session was not created. Refresh and sign in again.',
    };
  }

  return {
    success: true,
    profile: {
      email: String(profile.email ?? data.email),
      displayName: String(profile.displayName ?? ''),
      phone: String(profile.phone ?? ''),
      participantKey: profile.participantKey,
      programEnrollment: (profile.programEnrollment as BugBountyProgramEnrollment) ?? 'not_enrolled',
    },
  };
}
