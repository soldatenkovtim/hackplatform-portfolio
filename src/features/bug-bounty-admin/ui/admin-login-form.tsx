'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import { getClientFingerprintHeaderValue } from '@/shared/lib/bug-bounty/client-fingerprint';
import { cn } from '@/shared/lib/utils';

type ScopeResp =
  | { kind: 'root' }
  | { kind: 'designer' }
  | { kind: 'product'; productId: string }
  | { kind: 'season'; productId: string; seasonId: string };

type LoginOk = {
  scope: ScopeResp;
  totpAccess: 'full' | 'totp_setup';
};

type Props = {
  onSuccess: (payload: LoginOk) => void;
};

const fetchOpts: RequestInit = { credentials: 'include' };

/**
 * Универсальная форма входа в багбаунти-админку.
 *
 * Две вкладки:
 * - «Корневой токен» — значение BUG_BOUNTY_EXPORT_TOKEN из переменных окружения сервера.
 *   Подходит для главного админа.
 * - «Логин и пароль» — для дочерних админов (продуктовых/сезонных), заведённых
 *   корневым админом из своей панели.
 *
 * После успешного входа сервер выставляет соответствующую cookie, а компонент
 * вызывает onSuccess со scope, чтобы хост-страница могла отредиректить в нужную панель.
 */
export function AdminLoginForm({ onSuccess }: Props) {
  const [tab, setTab] = useState<'token' | 'password'>('token');
  const [tokenInput, setTokenInput] = useState('');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleTokenLogin = async () => {
    const token = tokenInput.trim();
    if (!token) {
      toast.error('Enter token');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/bug-bounty/admin/login', {
        ...fetchOpts,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Client-Fingerprint': getClientFingerprintHeaderValue(),
        },
        body: JSON.stringify({
          token,
          totpCode: totpCode.trim() || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        scope?: ScopeResp;
        totpAccess?: 'full' | 'totp_setup';
        code?: string;
      };
      if (res.status === 429) {
        toast.error(data.error ?? 'Too many attempts. Please wait.');
        return;
      }
      if (!res.ok || !data.scope || !data.totpAccess) {
        if (res.status === 401 && data.code === 'TOTP_REQUIRED') {
          toast.error(data.error ?? 'Enter code from authenticator app');
        } else {
          toast.error(data.error ?? 'Login failed');
        }
        return;
      }
      setTokenInput('');
      setTotpCode('');
      toast.success(data.totpAccess === 'totp_setup' ? 'Set up 2FA to continue' : 'Session opened');
      onSuccess({ scope: data.scope, totpAccess: data.totpAccess });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordLogin = async () => {
    const l = login.trim().toLowerCase();
    if (!l || !password) {
      toast.error('Enter login and password');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/bug-bounty/admin/login', {
        ...fetchOpts,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Client-Fingerprint': getClientFingerprintHeaderValue(),
        },
        body: JSON.stringify({
          login: l,
          password,
          totpCode: totpCode.trim() || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        scope?: ScopeResp;
        totpAccess?: 'full' | 'totp_setup';
        code?: string;
      };
      if (res.status === 429) {
        toast.error(data.error ?? 'Too many attempts. Please wait.');
        return;
      }
      if (!res.ok || !data.scope || !data.totpAccess) {
        if (res.status === 401 && data.code === 'TOTP_REQUIRED') {
          toast.error(data.error ?? 'Enter code from authenticator app');
        } else {
          toast.error(data.error ?? 'Login failed');
        }
        return;
      }
      setLogin('');
      setPassword('');
      setTotpCode('');
      toast.success(data.totpAccess === 'totp_setup' ? 'Set up 2FA to continue' : 'Session opened');
      onSuccess({ scope: data.scope, totpAccess: data.totpAccess });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-5 rounded-lg border border-zinc-800 bg-zinc-900/50 p-6">
      <div>
        <h1 className="text-lg font-semibold text-zinc-100">Bug Bounty — moderation</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Root admin — via environment token and authenticator code (after enabling 2FA).
          Product and season admins — via login and password; same 2FA applies.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setTab('token');
            setTotpCode('');
          }}
          className={cn(
            'rounded-md px-3 py-1.5 text-sm transition-colors',
            tab === 'token'
              ? 'bg-zinc-100 text-zinc-900'
              : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-800',
          )}
        >
          Root token
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('password');
            setTotpCode('');
          }}
          className={cn(
            'rounded-md px-3 py-1.5 text-sm transition-colors',
            tab === 'password'
              ? 'bg-zinc-100 text-zinc-900'
              : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-800',
          )}
        >
          Login and password
        </button>
      </div>

      {tab === 'token' ? (
        <div className="space-y-3">
          <input
            type="password"
            autoComplete="off"
            placeholder="Administrator token"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            disabled={submitting}
            className="h-11 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
          />
          <div className="space-y-1">
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="2FA code (six digits), if already enabled"
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              disabled={submitting}
              className="h-11 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
            />
            <p className="text-xs text-zinc-500">
              After first login without 2FA, you will be redirected to link Google Authenticator.
            </p>
          </div>
          <Button
            type="button"
            className="w-full"
            disabled={submitting}
            onClick={() => void handleTokenLogin()}
          >
            {submitting ? 'Signing in…' : 'Log in'}
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <input
            type="text"
            autoComplete="username"
            placeholder="Login"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            disabled={submitting}
            className="h-11 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
          />
          <input
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            className="h-11 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
          />
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="2FA code (six digits), if already enabled"
            value={totpCode}
            onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            disabled={submitting}
            className="h-11 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
          />
          <Button
            type="button"
            className="w-full"
            disabled={submitting}
            onClick={() => void handlePasswordLogin()}
          >
            {submitting ? 'Signing in…' : 'Log in'}
          </Button>
        </div>
      )}
    </div>
  );
}
