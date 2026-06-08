'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type Props = {
  children: React.ReactNode;
  title?: string;
  backHref?: string;
};

/**
 * Оболочка для вложенных страниц админки (редактирование датасетов, курсов и т.д.).
 * Проверяет корневую сессию bug bounty.
 */
export function BugBountyAdminShell({
  children,
  title,
  backHref = '/admin/bug-bounty?section=tools',
}: Props) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch('/api/bug-bounty/admin/session', { credentials: 'include' });
        const data = (await res.json()) as { ok?: boolean; scope?: { kind?: string } };
        if (cancelled) return;
        if (!data.ok || data.scope?.kind !== 'root') {
          router.replace('/admin/bug-bounty/login');
          return;
        }
        setReady(true);
      } catch {
        if (!cancelled) router.replace('/admin/bug-bounty/login');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!ready) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center bg-zinc-950 text-sm text-zinc-500">
        Checking session…
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-zinc-950 px-4 py-8 text-zinc-100 md:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <Link href={backHref} className="text-sm text-zinc-500 hover:text-zinc-300">
          ← Back to admin
        </Link>
        {title ? <h1 className="text-2xl font-medium text-zinc-100">{title}</h1> : null}
        {children}
      </div>
    </div>
  );
}
