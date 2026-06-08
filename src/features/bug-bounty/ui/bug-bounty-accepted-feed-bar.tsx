'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { BUG_BOUNTY_ZIPLIME_SLUG } from './bug-bounty-brand-scope';
import { useBugBounty } from './bug-bounty-context';
import { useBugBountyProductTheme } from './bug-bounty-product-theme';

type Item = { id: string; displayName: string; acceptedAt: string; title: string };

type Payload = { items: Item[]; total: number };

const POLL_MS = 12_000;

const CORE_PLATFORM_FEED_BARS = [
  'bg-sky-400',
  'bg-indigo-400',
  'bg-violet-400',
  'bg-fuchsia-400',
  'bg-rose-400',
] as const;

function barClassFor(id: string, productSlug: string): string {
  if (productSlug.trim().toLowerCase() === BUG_BOUNTY_ZIPLIME_SLUG) {
    return 'bg-[#ADFF2F]';
  }
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h + id.charCodeAt(i) * (i + 1)) % 997;
  return CORE_PLATFORM_FEED_BARS[h % CORE_PLATFORM_FEED_BARS.length];
}

function formatAcceptedLine(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Accepted';
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
}

export function BugBountyAcceptedFeedBar() {
  const { productSlug } = useBugBounty();
  const theme = useBugBountyProductTheme();
  const [items, setItems] = useState<Item[]>([]);
  const [total, setTotal] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/bug-bounty/accepted-public?limit=5&productSlug=${encodeURIComponent(productSlug)}`,
        { cache: 'no-store' },
      );
      if (!res.ok) return;
      const data = (await res.json()) as Payload;
      setItems(Array.isArray(data.items) ? data.items : []);
      setTotal(typeof data.total === 'number' ? data.total : 0);
    } catch {
      /* ignore */
    } finally {
      setLoaded(true);
    }
  }, [productSlug]);

  useEffect(() => {
    void load();
    const t = window.setInterval(() => void load(), POLL_MS);
    return () => window.clearInterval(t);
  }, [load]);

  useEffect(() => {
    const onFocus = () => void load();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [load]);

  if (!loaded) {
    return (
      <div
        className="border-b border-white/[0.08] bg-[#0d0d0d] px-4 py-3 md:px-6 lg:px-10"
        aria-hidden
      >
        <div className="mx-auto h-14 max-w-[1600px] animate-pulse rounded-lg bg-white/[0.06]" />
      </div>
    );
  }

  if (items.length === 0 && total === 0) {
    return (
      <div className="border-b border-white/[0.08] bg-[#0d0d0d] px-4 py-3 md:px-6 lg:px-10">
        <p className="text-center font-[family-name:var(--font-inter)] text-[13px] text-white/45">
          No accepted reports yet — be the first
        </p>
      </div>
    );
  }

  const showSeeAll = total > 5;

  return (
    <div className="border-b border-white/[0.08] bg-[#0d0d0d] px-2 py-2.5 md:px-4 lg:px-8">
      <div className="mx-auto flex max-w-[1600px] items-stretch gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
        {items.map((it) => (
          <div
            key={it.id}
            className="relative flex min-w-[148px] max-w-[200px] flex-1 shrink-0 overflow-hidden rounded-lg bg-[#161616] pl-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
          >
            <div
              className={`w-1 shrink-0 self-stretch rounded-l-md ${barClassFor(it.id, productSlug)}`}
              aria-hidden
            />
            <div className="relative min-w-0 flex-1 px-2.5 py-2 pr-10">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                  backgroundImage: `url(${theme.assets.finamDiaryLogo})`,
                  backgroundSize: theme.acceptedFeedMarkBgSize,
                  backgroundPosition: '85% 50%',
                  backgroundRepeat: 'no-repeat',
                }}
                aria-hidden
              />
              <p className="relative truncate font-[family-name:var(--font-inter)] text-[10px] font-medium uppercase leading-tight tracking-wide text-white/45">
                {it.displayName}
                <span className="text-white/25"> · </span>
                {formatAcceptedLine(it.acceptedAt)}
              </p>
              <p className="relative mt-0.5 truncate font-[family-name:var(--font-inter)] text-[13px] font-semibold leading-tight tracking-[-0.02em] text-white">
                {it.title.length > 28 ? `${it.title.slice(0, 28)}…` : it.title}
              </p>
            </div>
          </div>
        ))}
        {showSeeAll ? (
          <Link
            href={`/bugbounty/${encodeURIComponent(productSlug)}/accepted`}
            className="flex min-w-[120px] shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] px-3 text-center font-[family-name:var(--font-inter)] text-[13px] font-medium leading-snug text-white transition hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
          >
            All accepted
          </Link>
        ) : null}
      </div>
    </div>
  );
}
