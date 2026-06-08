'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';

type SessionOk = {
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
 * Обязательная первичная привязка TOTP (Google Authenticator) после входа по токену or паролю,
 * пока для этой роли ещё не сохранён секрет в БД.
 */
export default function BugBountyAdminSetup2FaPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [beginLoading, setBeginLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [otpauthUrl, setOtpauthUrl] = useState<string | null>(null);
  const [code, setCode] = useState('');

  const redirectBySession = useCallback(
    (data: SessionOk) => {
      if (data.totpAccess === 'full') {
        if (data.scope.kind === 'root') {
          router.replace('/admin/bug-bounty');
        } else if (data.scope.kind === 'designer') {
          router.replace('/admin/bug-bounty/design');
        } else if (data.scope.kind === 'competition') {
          router.replace('/admin/bug-bounty/competition');
        } else if (data.scope.kind === 'product' && data.productSlug) {
          router.replace(`/admin/bug-bounty/${encodeURIComponent(data.productSlug)}`);
        } else if (data.scope.kind === 'season' && data.productSlug) {
          router.replace(`/admin/bug-bounty/${encodeURIComponent(data.productSlug)}`);
        } else {
          router.replace('/admin/bug-bounty');
        }
      }
    },
    [router],
  );

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch('/api/bug-bounty/admin/session', fetchOpts);
        const data = (await res.json()) as SessionOk | { ok: false; configured: boolean };
        if (cancelled) return;
        if (!data.configured || !('ok' in data) || !data.ok) {
          router.replace('/admin/bug-bounty/login');
          return;
        }
        if (data.totpAccess === 'full') {
          redirectBySession(data);
          return;
        }
      } catch {
        router.replace('/admin/bug-bounty/login');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router, redirectBySession]);

  const loadQr = useCallback(async () => {
    setBeginLoading(true);
    try {
      const res = await fetch('/api/bug-bounty/admin/totp/begin', {
        ...fetchOpts,
        method: 'POST',
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        qrDataUrl?: string;
        otpauthUrl?: string;
      };
      if (!res.ok) {
        toast.error(data.error ?? 'Не удалось получить QR-код');
        return;
      }
      if (data.qrDataUrl) setQrDataUrl(data.qrDataUrl);
      if (data.otpauthUrl) setOtpauthUrl(data.otpauthUrl);
    } finally {
      setBeginLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading) void loadQr();
  }, [loading, loadQr]);

  const handleComplete = async () => {
    const c = code.replace(/\s/g, '');
    if (!/^\d{6}$/.test(c)) {
      toast.error('Введите шестизначный код');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/bug-bounty/admin/totp/complete', {
        ...fetchOpts,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: c }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? 'Не удалось подтвердить');
        return;
      }
      toast.success('2FA включена');
      const s = await fetch('/api/bug-bounty/admin/session', fetchOpts);
      const sess = (await s.json()) as SessionOk | { ok: false };
      if ('ok' in sess && sess.ok) {
        redirectBySession(sess);
      } else {
        router.replace('/admin/bug-bounty/login');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-zinc-950 text-sm text-zinc-500">
        Checking session…
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-zinc-950 px-4 py-12 text-zinc-100 md:px-8">
      <div className="mx-auto max-w-md space-y-6 rounded-lg border border-zinc-800 bg-zinc-900/50 p-6">
        <div>
          <h1 className="text-lg font-semibold">Подключите Google Authenticator</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Отсканируйте QR-код в приложении (Google Authenticator, Яндекс Ключ и т.п.), затем
            введите одноразовый код для подтверждения. Без этого шага доступ к модерации не
            откроется.
          </p>
        </div>

        {beginLoading && !qrDataUrl ? (
          <p className="text-sm text-zinc-500">Генерация QR…</p>
        ) : qrDataUrl ? (
          <div className="mx-auto flex max-w-[240px] justify-center rounded-md bg-white p-2">
            <img src={qrDataUrl} alt="QR для Google Authenticator" className="h-auto w-full" />
          </div>
        ) : null}

        {otpauthUrl ? (
          <details className="text-xs text-zinc-500">
            <summary className="cursor-pointer text-zinc-400">Нет камеры — ввести вручную</summary>
            <p className="mt-2 break-all font-mono text-zinc-400">{otpauthUrl}</p>
          </details>
        ) : null}

        <div className="space-y-2">
          <label className="text-sm text-zinc-300">Код из приложения</label>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            disabled={submitting}
            className="h-11 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-center font-mono text-lg tracking-widest text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            className="flex-1"
            disabled={submitting || beginLoading}
            onClick={() => void loadQr()}
            variant="outline"
          >
            Новый QR
          </Button>
          <Button
            type="button"
            className="flex-1"
            disabled={submitting || code.length !== 6}
            onClick={() => void handleComplete()}
          >
            {submitting ? 'Проверка…' : 'Подтвердить'}
          </Button>
        </div>
      </div>
    </div>
  );
}
