'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

/** Ждёт корневую сессию bug bounty; иначе редирект на логин. */
export function useBbRootAdmin(): boolean {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch('/api/bug-bounty/admin/session', { credentials: 'include' });
        const data = (await res.json()) as { ok?: boolean; scope?: { kind?: string } };
        if (cancelled) return;
        if (data.ok && data.scope?.kind === 'root') {
          setReady(true);
        } else {
          router.replace('/admin/bug-bounty/login');
        }
      } catch {
        if (!cancelled) router.replace('/admin/bug-bounty/login');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return ready;
}
