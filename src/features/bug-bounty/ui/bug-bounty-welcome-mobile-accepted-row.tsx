'use client';

import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { useBugBounty } from './bug-bounty-context';

type FeedItem = {
  id: string;
  title: string;
  description: string | null;
  acceptedAt: string;
};

type Payload = { items: FeedItem[]; total: number };

const POLL_MS = 12_000;
const MOBILE_ACCEPTED_ROW_TOP_PX = 20;
const MOBILE_ACCEPTED_CARD_GAP_PX = 16;
const MOBILE_ACCEPTED_CARD_W_PX = 150;

const FONT_TITLE =
  'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif';
const FONT_BODY =
  'var(--Font-Family-Body, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif';

const mobileAcceptedCardStyle: CSSProperties = {
  display: 'flex',
  width: `${MOBILE_ACCEPTED_CARD_W_PX}px`,
  height: '48px',
  boxSizing: 'border-box',
  padding: '4px 6px',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '6px',
  borderRadius: '2px',
  background: 'var(--Wrapper-A8, rgba(255, 255, 255, 0.12))',
  flexShrink: 0,
  overflow: 'hidden',
};

const mobileAcceptedTitleStyle: CSSProperties = {
  margin: 0,
  width: '100%',
  minWidth: 0,
  color: '#FFF',
  fontFamily: FONT_TITLE,
  fontSize: '10.474px',
  fontStyle: 'normal',
  fontWeight: 600,
  lineHeight: '13.965px',
  letterSpacing: '-0.233px',
};

const mobileAcceptedDescStyle: CSSProperties = {
  margin: 0,
  width: '100%',
  minWidth: 0,
  color: 'var(--text-icon-black-inverse-a-56, rgba(255, 255, 255, 0.60))',
  fontFamily: FONT_BODY,
  fontSize: '6.983px',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: '9.31px',
  letterSpacing: '-0.116px',
};

const mobileAcceptedDateStyle: CSSProperties = {
  margin: 0,
  width: '100%',
  minWidth: 0,
  color: 'var(--text-icon-black-inverse-a-32, rgba(255, 255, 255, 0.40))',
  fontFamily: FONT_BODY,
  fontSize: '5.819px',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: '6.983px',
  letterSpacing: '-0.116px',
};

function formatBugDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Дatе компактные карточки принятых багоat под «Submitted bugs right now» (моб. welcome).
 * Данные — как у `BugBountyWelcomeDesktopCta` (`/api/bug-bounty/accepted-public`).
 */
export function BugBountyWelcomeMobileAcceptedRow() {
  const { productSlug } = useBugBounty();
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/bug-bounty/accepted-public?limit=2&productSlug=${encodeURIComponent(productSlug)}`,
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

  const cards = items.slice(0, 2);

  /** Центр зазора между дatумя карточками (150 + gap + 150) соatпаyesет с центром экрана: `justify-center` на ряду фиксироatанной ширины. */
  const rowShellStyle: CSSProperties = {
    marginTop: `${MOBILE_ACCEPTED_ROW_TOP_PX}px`,
    width: '100%',
    boxSizing: 'border-box',
  };

  return (
    <div
      className="pointer-events-none box-border flex min-w-0 shrink-0 justify-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      style={rowShellStyle}
    >
      {!loaded ? (
        <div
          className="flex w-max min-w-0 shrink-0 flex-row"
          style={{ gap: `${MOBILE_ACCEPTED_CARD_GAP_PX}px` }}
        >
          {[0, 1].map((i) => (
            <div
              key={i}
              className="shrink-0 animate-pulse rounded-[2px] bg-white/[0.08]"
              style={{ width: `${MOBILE_ACCEPTED_CARD_W_PX}px`, height: '48px' }}
              aria-hidden
            />
          ))}
        </div>
      ) : cards.length === 0 ? (
        <p className="m-0 max-w-[min(320px,calc(100%-32px))] px-4 text-center text-pretty font-[family-name:var(--font-inter)] text-[11px] font-normal leading-snug text-white/45">
          No accepted reports yet — be the first.
        </p>
      ) : (
        <div
          className="flex w-max min-w-0 shrink-0 flex-row"
          style={{ gap: `${MOBILE_ACCEPTED_CARD_GAP_PX}px` }}
        >
          {cards.map((it) => (
            <article key={it.id} className="min-h-0 overflow-hidden" style={mobileAcceptedCardStyle}>
              <p className="line-clamp-1 min-h-0" style={mobileAcceptedTitleStyle}>
                {it.title || '—'}
              </p>
              <p
                className="line-clamp-1 min-h-0"
                style={mobileAcceptedDescStyle}
              >
                {it.description?.trim() ? it.description.trim() : '—'}
              </p>
              <time
                className="line-clamp-1 min-h-0"
                style={mobileAcceptedDateStyle}
                dateTime={it.acceptedAt || undefined}
              >
                {formatBugDate(it.acceptedAt)}
              </time>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
