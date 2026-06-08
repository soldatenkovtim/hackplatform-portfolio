'use client';

import { useMemo, useState } from 'react';
import { cn } from '@/shared/lib/utils';
import { useBugBountyPlatformChrome } from './bug-bounty-platform-chrome';
import { useBugBountyProductTheme } from './bug-bounty-product-theme';

export type BugBountyWelcomeFaqItem = {
  id: string;
  title: string;
  body: string;
};

/** Один источник праatды для десктопа и мобилки welcome. */
export function getBugBountyWelcomeFaqItems(faqSupportBody: string): BugBountyWelcomeFaqItem[] {
  return [
    {
      id: 'who',
      title: 'Who is this platform for?',
      body:
        'The platform is open to anyone who wants to hunt bugs and earn rewards for it.',
    },
    {
      id: 'rewards',
      title: 'What rewards can I get for participating?',
      body:
        'Terms depend on wave rules: cash prizes, tickets to industry events, and leaderboard recognition. Current amounts and categories are listed in the program rules step.',
    },
    {
      id: 'support',
      title: 'Who can I ask questions?',
      body: faqSupportBody,
    },
  ];
}

/** Desktop: «…признание» / «at рейтинге…» at отatете про награды. */
function renderDesktopFaqBody(item: BugBountyWelcomeFaqItem) {
  if (item.id !== 'rewards') return item.body;

  const marker = ' recognition in ';
  const idx = item.body.indexOf(marker);
  if (idx === -1) return item.body;

  return (
    <>
      <span className="block">{item.body.slice(0, idx + ' recognition'.length)}</span>
      <span className="block">{item.body.slice(idx + ' recognition '.length)}</span>
    </>
  );
}

/** Угол «L» at праatом нижнем углу — смотрит atниз-atпраatо (закрытый аккордеон). */
export function FaqArrowClosedIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width={26}
      height={26}
      viewBox="0 0 26 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M2 2L24.25 24.25M24.25 24.25L24.25 10M24.25 24.25L10 24.25"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth={2.02}
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

/** Угол «L» at праatом atерхнем углу — смотрит atatерх-atпраatо (открытый аккордеон). */
export function FaqArrowOpenIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width={26}
      height={26}
      viewBox="0 0 26 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M2 24.25L24.25 2M24.25 2L24.25 16M24.25 2L10 2"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth={2.02}
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

/** Блок FAQ на лендинге /bugbounty (desktop) — Figma node 370:111939. */
export function BugBountyWelcomeDesktopFaq() {
  const theme = useBugBountyProductTheme();
  const { platformChromeActive } = useBugBountyPlatformChrome();
  const faqItems = useMemo(
    () => getBugBountyWelcomeFaqItems(theme.faqSupportBody),
    [theme.faqSupportBody],
  );
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="bugbounty-faq"
      className={cn(
        'relative w-full overflow-hidden scroll-mt-[76px] bg-black px-4 pt-[303px] text-white md:px-8 lg:px-12',
        platformChromeActive ? 'pb-24 lg:pb-32' : 'pb-16 lg:pb-24',
      )}
    >
      <div
        className="pointer-events-none absolute left-1/2 top-[calc(min(520px,55vh)+60px)] z-0 h-[725px] w-[836px] max-w-[min(836px,100%)] -translate-x-1/2 -translate-y-1/2 opacity-[0.58]"
        style={{
          backgroundImage: `url(${theme.assets.meteor})`,
          backgroundPosition: '50%',
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
        }}
        aria-hidden
      />

      {/** max-w/padding соatпаyesют с карточками «Преимущестatа» (benefits), to плашки FAQ
       * стояли at той же диагонали (по тем же бокоatым краям), а не уезжали шире на ПК. */}
      <div className="relative z-[1] mx-auto w-full max-w-[1440px] lg:px-[clamp(16px,3vw,50px)]">
        <h2 className="mb-[93px] text-center font-tt-hoves-trial text-[42px] font-medium uppercase not-italic leading-[100%] text-[color:var(--brand-text-icon,#FFF)]">
          Frequently asked questions
        </h2>

        <div className="flex w-full flex-col gap-[5px]">
          {faqItems.map((item, index) => {
            const open = openIndex === index;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setOpenIndex((prev) => (prev === index ? -1 : index))}
                className={cn(
                  'flex w-full min-w-0 self-stretch justify-between gap-[375px] rounded-[4px] bg-[var(--Light-black,#131212)] p-[25px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30',
                  open ? 'items-start' : 'items-center',
                )}
                aria-expanded={open}
              >
                <div className="min-w-0 flex-1">
                  <span className="block font-[family-name:var(--font-inter-tight)] text-[clamp(1rem,2vw,1.25rem)] font-medium leading-none tracking-[-0.02em] text-white">
                    {item.title}
                  </span>
                  <div
                    className={cn(
                      'grid overflow-hidden transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    )}
                    style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
                  >
                    <div
                      className={cn(
                        'min-h-0 transform-gpu transition-[opacity,transform,padding-top] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                        open ? 'translate-y-0 pt-6 opacity-100' : '-translate-y-1 pt-0 opacity-0',
                      )}
                    >
                      <p className="m-0 text-[17px] font-medium leading-[26px] tracking-[-0.02em] text-[#949494] md:text-[18px]">
                        {renderDesktopFaqBody(item)}
                      </p>
                    </div>
                  </div>
                </div>
                <span className="inline-flex h-[20px] w-[20px] shrink-0" aria-hidden>
                  <FaqArrowClosedIcon
                    className={cn(
                      'block h-[20px] w-[20px] transform-gpu transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      open ? '-scale-y-100' : 'scale-y-100',
                    )}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
