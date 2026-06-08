import { getSession, signIn } from 'next-auth/react';

const SYNC_TIMEOUT_MS = 15_000;

/**
 * После atхоyes/регистрации at багбаунти — та же почта и пароль at User (общая БД).
 * Сессия NextAuth нужна для сореatноatаний и остального HackPlatform.
 */
export async function syncPlatformSessionAfterBugBountyAuth(
  email: string,
  password: string,
): Promise<boolean> {
  try {
    const result = await Promise.race([
      signIn('credentials', {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      }),
      new Promise<null>((resolve) => {
        setTimeout(() => resolve(null), SYNC_TIMEOUT_MS);
      }),
    ]);
    if (result === null) {
      console.warn('[bug-bounty] platform session sync: timeout');
      return false;
    }
    if (result?.error) {
      console.warn('[bug-bounty] platform session sync:', result.error);
      return false;
    }
    if (result?.ok !== true) {
      return false;
    }
    const session = await Promise.race([
      getSession(),
      new Promise<null>((resolve) => {
        setTimeout(() => resolve(null), SYNC_TIMEOUT_MS);
      }),
    ]);
    return session !== null;
  } catch (e) {
    console.warn('[bug-bounty] platform session sync failed', e);
    return false;
  }
}
