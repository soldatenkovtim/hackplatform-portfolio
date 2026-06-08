'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminLoginForm } from '@/features/bug-bounty-admin/ui/admin-login-form';

type SessionResp =
  | { ok: false; configured: boolean }
  | {
      ok: true;
      configured: true;
      totpAccess: 'full' | 'totp_setup';
      scope:
        | { kind: 'root' }
        | { kind: 'designer' }
        | { kind: 'competition' }
        | { kind: 'product'; productId: string }
        | { kind: 'season'; productId: string; seasonId: string };
      productSlug: string | null;
      seasonSlug: string | null;
    };

const fetchOpts: RequestInit = { credentials: 'include' };

/**
 * Универсальная страница входа в админку. Сюда уводят все защищённые роуты,
 * если у пользователя нет валидной сессии.
 *
 * После входа сервер возвращает scope, и компонент сам решает, в какую панель
 * перенаправить: root → /admin/bug-bounty, продуктовый → /admin/bug-bounty/<slug>,
 * сезонный → /admin/bug-bounty/<productSlug>/<seasonSlug>.
 */
export default function BugBountyAdminLoginPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [configured, setConfigured] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch('/api/bug-bounty/admin/session', fetchOpts);
        const data = (await res.json()) as SessionResp;
        if (cancelled) return;
        if (!data.configured) {
          setConfigured(false);
          return;
        }
        if (data.ok) {
          if (data.totpAccess === 'totp_setup') {
            router.replace('/admin/bug-bounty/setup-2fa');
            return;
          }
          redirectByScope(data);
          return;
        }
      } catch {
        /* ignore — покажем форму */
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const redirectByScope = (data: Extract<SessionResp, { ok: true }>) => {
    if (data.scope.kind === 'root') {
      router.replace('/admin/bug-bounty');
    } else if (data.scope.kind === 'designer') {
      router.replace('/admin/bug-bounty/design');
    } else if (data.scope.kind === 'competition') {
      router.replace('/admin/bug-bounty/competition');
    } else if (data.scope.kind === 'product' && data.productSlug) {
      router.replace(`/admin/bug-bounty/${encodeURIComponent(data.productSlug)}`);
    } else if (
      data.scope.kind === 'season' &&
      data.productSlug
    ) {
      router.replace(`/admin/bug-bounty/${encodeURIComponent(data.productSlug)}`);
    } else {
      router.replace('/admin/bug-bounty');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-zinc-950 px-4 py-12 text-zinc-100 md:px-8">
      {checking ? (
        <div className="flex min-h-[40vh] items-center justify-center text-sm text-zinc-500">
          Checking session…
        </div>
      ) : !configured ? (
        <div className="mx-auto max-w-md rounded-lg border border-zinc-800 bg-zinc-900/50 p-6 text-sm text-zinc-300">
          <p className="font-medium text-zinc-100">Модерация недоступна</p>
          <p className="mt-2 text-zinc-400">
            На сервере не задан BUG_BOUNTY_EXPORT_TOKEN (переменная окружения для модерации и экспорта).
          </p>
        </div>
      ) : (
        <AdminLoginForm
          onSuccess={async (payload) => {
            if (payload.totpAccess === 'totp_setup') {
              router.replace('/admin/bug-bounty/setup-2fa');
              return;
            }
            const res = await fetch('/api/bug-bounty/admin/session', fetchOpts);
            const data = (await res.json()) as SessionResp;
            if (data.ok) {
              if (data.totpAccess === 'totp_setup') {
                router.replace('/admin/bug-bounty/setup-2fa');
                return;
              }
              redirectByScope(data);
            }
          }}
        />
      )}
    </div>
  );
}
