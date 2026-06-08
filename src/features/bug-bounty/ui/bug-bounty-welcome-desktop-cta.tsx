'use client';

import { useCallback, useEffect, useState } from 'react';
import { useBugBounty } from './bug-bounty-context';
import { useBugBountyProductTheme } from './bug-bounty-product-theme';

type Props = {
  onRegister: () => void;
  participateCtaLabel?: string;
  participateDisabled?: boolean;
};

type FeedItem = {
  id: string;
  title: string;
  description: string | null;
  acceptedAt: string;
};

type Payload = { items: FeedItem[]; total: number };

const POLL_MS = 12_000;

const SUBLINE_FONT = '"General Sans", var(--font-inter), sans-serif';

function formatBugDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function truncateDescription(text: string, maxLen: number): string {
  const t = text.trim();
  if (t.length <= maxLen) return t;
  return `${t.slice(0, maxLen).trim()}…`;
}

/**
 * Финальный CTA на лендинге багбаунти (desktop).
 * В макете Homepage WEB long (370:110904) это узел 439:61488.
 */
export function BugBountyWelcomeDesktopCta({
  onRegister,
  participateCtaLabel = 'Get started',
  participateDisabled = false,
}: Props) {
  const { productSlug } = useBugBounty();
  const theme = useBugBountyProductTheme();
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/bug-bounty/accepted-public?limit=4&productSlug=${encodeURIComponent(productSlug)}`,
        { cache: 'no-store' },
      );
      if (!res.ok) return;
      const data = (await res.json()) as Payload;
      const list = Array.isArray(data.items) ? data.items : [];
      setItems(
        list.map((it) => ({
          id: it.id,
          title: typeof it.title === 'string' ? it.title : '',
          description: typeof it.description === 'string' ? it.description : null,
          acceptedAt: typeof it.acceptedAt === 'string' ? it.acceptedAt : '',
        })),
      );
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

  const cards = items.slice(0, 4);

  return (
    <section className="relative w-full min-w-0 overflow-x-clip bg-black pb-0 md:px-0 md:pb-0 md:pt-[212px] lg:pb-0">
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 opacity-[0.35]"
        style={{
          width: 1112,
          height: 967,
          backgroundImage: `url(${theme.assets.readyToParticipate})`,
          backgroundRepeat: 'no-repeat',
          backgroundSize: '1112px 967px',
          backgroundPosition: 'center',
        }}
        aria-hidden
      />

      <div className="relative z-[1] mx-auto flex w-full max-w-[1920px] flex-col">
        <div className="flex flex-col items-center px-4 text-center text-white md:px-8 lg:px-12">
          <div className="flex flex-col items-center gap-[30px]">
            <h2 className="font-tt-hoves-trial text-[42px] font-medium uppercase leading-[100%] text-[#FFF] [leading-trim:both] [text-edge:cap]">
              Ready to participate?
            </h2>
            <p className="max-w-[428px] text-balance text-[18px] font-normal leading-[1.3]">
              Sign up and submit your first report for {theme.shortLabel}.
            </p>
            <button
              type="button"
              onClick={onRegister}
              disabled={participateDisabled}
              className="rounded-[2px] bb-btn-gradient px-4 py-3.5 text-[18px] font-medium uppercase leading-4 tracking-[-0.2px] text-[var(--bb-btn-text)] backdrop-blur-md transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {participateCtaLabel}
            </button>
          </div>
          <p
            className="mt-[80px] text-[16px] font-normal leading-[16px] text-[#FFF]"
            style={{ fontFamily: SUBLINE_FONT }}
          >
            Submitted bugs right now
          </p>
        </div>

        <div className="relative z-[1] mt-[30px] w-full min-w-0 overflow-x-auto pb-0 [scrollbar-width:thin]">
          {!loaded ? (
            <div
              className="mx-auto flex w-max max-w-full flex-nowrap gap-[48px] px-4 md:px-8 lg:px-12"
              aria-busy
              aria-label="Loading accepted bugs feed"
            >
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="min-h-[82px] w-[258px] shrink-0 animate-pulse rounded-[2px] bg-white/[0.08]"
                />
              ))}
            </div>
          ) : cards.length === 0 ? (
            <p
              className="mx-auto max-w-[600px] px-4 text-center font-[family-name:var(--font-inter)] text-[14px] text-white/50 md:px-8 lg:px-12"
            >
              No accepted reports yet — be the first.
            </p>
          ) : (
            <div className="mx-auto flex w-max max-w-full flex-nowrap gap-[48px] px-4 md:px-8 lg:px-12">
              {cards.map((it) => (
                <article
                  key={it.id}
                  className="box-border flex min-h-[82px] w-[258px] shrink-0 flex-col items-start gap-[10px] overflow-hidden rounded-[2px] bg-[rgba(255,255,255,0.12)] px-[10px] py-2"
                >
                  <h3 className="line-clamp-2 w-full min-w-0 text-left text-[18px] font-semibold leading-6 tracking-[-0.4px] text-[#FFF] [font-family:var(--font-inter),Inter,sans-serif]">
                    {it.title || '—'}
                  </h3>
                  <p className="line-clamp-2 w-full min-w-0 text-left text-[12px] font-normal leading-4 tracking-[-0.2px] text-[rgba(255,255,255,0.60)] [font-family:var(--font-inter),Inter,sans-serif]">
                    {it.description
                      ? truncateDescription(it.description, 160)
                      : '—'}
                  </p>
                  <time
                    className="text-left text-[10px] font-normal leading-3 tracking-[-0.2px] text-[rgba(255,255,255,0.40)] [font-family:var(--font-inter),Inter,sans-serif]"
                    dateTime={it.acceptedAt || undefined}
                  >
                    {formatBugDate(it.acceptedAt)}
                  </time>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
