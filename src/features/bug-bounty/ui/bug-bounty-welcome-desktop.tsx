'use client';

import { cn } from '@/shared/lib/utils';
import { BugBountyWelcomeDesktopHeader } from './bug-bounty-welcome-desktop-header';
import { BugBountyWelcomeDesktopProduct } from './bug-bounty-welcome-desktop-product';
import { BugBountyWelcomeDesktopHow } from './bug-bounty-welcome-desktop-how';
import { BugBountyWelcomeDesktopBenefits } from './bug-bounty-welcome-desktop-benefits';
import { BugBountyWelcomeDesktopCta } from './bug-bounty-welcome-desktop-cta';
import { BugBountyWelcomeDesktopFaq } from './bug-bounty-welcome-desktop-faq';
import { BugBountyWelcomeDesktopFooter } from './bug-bounty-welcome-desktop-footer';
import { useBugBountyProductTheme } from './bug-bounty-product-theme';
import { useBugBountyPlatformChrome } from './bug-bounty-platform-chrome';
import { BugBountyDesktopSideDots } from './bug-bounty-desktop-side-dots';

type Props = {
  onRegister: () => void;
  participateCtaLabel?: string;
  participateDisabled?: boolean;
  onRules: () => void;
  onLogin: () => void;
};

export function BugBountyWelcomeDesktop({
  onRegister,
  participateCtaLabel = 'Sign up',
  participateDisabled = false,
  onRules,
  onLogin,
}: Props) {
  const theme = useBugBountyProductTheme();
  const { platformChromeActive } = useBugBountyPlatformChrome();
  const a = theme.assets;
  return (
    <div className="hidden w-full min-w-0 bg-black text-white md:block">
    {!platformChromeActive ? (
      <BugBountyWelcomeDesktopHeader onRules={onRules} onLogin={onLogin} />
    ) : null}
    <div className="relative w-full overflow-hidden">
      <div className="pointer-events-none absolute inset-0 z-0 bg-black" aria-hidden />
      <div
        className="pointer-events-none absolute left-1/2 top-0 z-[1] h-[min(657px,85vh)] w-[min(1574px,125vw)] max-w-none -translate-x-1/2"
        aria-hidden
      >
        <img
          src={a.desktopHeroGrid}
          alt=""
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className={theme.desktopHeroGridImgClassName}
        />
      </div>
      <div
        className={cn(
          'pointer-events-none absolute left-1/2 -translate-x-1/2 top-[calc(443px-72px)] z-[1] h-[306px] w-[756px] max-w-[100vw] opacity-[0.36] lg:top-[calc(443px-76px)]',
          theme.desktopHeroSpaceshipClassName,
        )}
        style={{
          backgroundImage: `url(${a.spaceship})`,
          backgroundPosition: '-6.892px -61.779px',
          backgroundSize: '100.002% 139.117%',
          backgroundRepeat: 'no-repeat',
        }}
        aria-hidden
      />

      <div
        className="pointer-events-none absolute right-[157.46px] top-[calc(136.93px-72px)] z-[10] text-left text-[9px] font-semibold uppercase leading-normal tracking-[0.18px] text-[#FFF] lg:top-[calc(136.93px-76px)] min-[1920px]:left-[1170.79px] [font-family:var(--font-doto),monospace] [leading-trim:both] [text-edge:cap]"
      >
        <p className="mb-0">smart contract hash:</p>
        <p>0xa25b3…</p>
      </div>
      <div
        className="pointer-events-none absolute left-[67.25px] top-[calc(631.79px-72px)] z-[10] max-w-[calc(100%-67.25px-24px)] text-left text-[9px] font-semibold uppercase leading-normal tracking-[0.18px] text-[#FFF] opacity-50 lg:top-[calc(631.79px-76px)] min-[1920px]:max-w-none min-[1920px]:right-[1144px] [font-family:var(--font-doto),monospace] [leading-trim:both] [text-edge:cap]"
      >
        <p className="mb-0">{`>> EXECUTE :: ai.mint( "dream sequence" )`}</p>
        <p className="mb-0">{`>> STATE :: entropy::balanced()`}</p>
        <p className="mb-0">{`>> VERIFY :: zk.oracle.proof [OK]`}</p>
        <p className="mb-0">{`>> HASH :: 0xfaac920b…`}</p>
      </div>

      <div
        id="bugbounty-hero"
        className="relative z-[3] flex scroll-mt-[76px] flex-col"
      >
        <div className="flex flex-col items-center justify-start px-8 pb-10 pt-[93px] lg:px-12">
          <div className="flex w-full max-w-[min(1345px,100%)] items-start justify-center gap-4 lg:justify-between">
            <div
              className="hidden h-[min(369px,52vh)] shrink-0 gap-[158px] self-start lg:flex lg:mt-[calc(177px-76px-93px)]"
              aria-hidden
            >
              <BugBountyDesktopSideDots variant="a" />
              <BugBountyDesktopSideDots variant="b" />
            </div>

            <div className="flex min-w-0 max-w-[694px] flex-col items-center text-center">
              <h1 className="w-full max-w-[694px] text-center font-tt-hoves-trial text-[40px] font-medium uppercase leading-[100%]">
                <span className="text-[#FFF]">{theme.heroTitleLine.before}</span>
                <span className="text-[var(--bb-hero-accent)]">{theme.heroTitleLine.accent}</span>
              </h1>
              <div className="mt-[57.8px] w-[min(590.4px,100%)] shrink-0">
                <img
                  src={a.desktopPixelRow}
                  alt=""
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="block h-auto w-full max-w-full"
                  width={640}
                  height={128}
                />
              </div>
              <button
                type="button"
                onClick={onRegister}
                disabled={participateDisabled}
                className="mt-[284px] flex items-center justify-center gap-0 rounded-[2px] bb-btn-gradient px-4 py-[14px] text-[18px] font-medium uppercase leading-4 tracking-[-0.2px] text-[var(--bb-btn-text)] backdrop-blur-[12px] transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {participateCtaLabel}
              </button>
            </div>

            <div
              className="hidden h-[min(369px,52vh)] shrink-0 gap-[158px] self-start lg:flex lg:mt-[calc(177px-76px-93px)]"
              aria-hidden
            >
              <BugBountyDesktopSideDots variant="a" />
              <BugBountyDesktopSideDots variant="b" />
            </div>
          </div>
        </div>
      </div>
    </div>
    <div className="relative -mt-8 w-full min-w-0 overflow-x-clip bg-black lg:-mt-10">
      {/* Плаnoа: Figma 455:60353 (1511×1311, 53%, x −59, y 1045) → top 275px от блока productа (y 770).
          У StrategyLab no мокапа, из‑за чего фикс. top уезжает на «How it works» — поэтому центрируем тот же арт по atысоте контейнера (Test + How it works). */}
      {theme.slug.trim().toLowerCase() === 'strategy-lab' ? (
        <div
          className="pointer-events-none absolute left-[calc(50%-779px)] top-1/2 z-0 max-w-none -translate-y-1/2 opacity-[0.53]"
          style={{
            width: 1511,
            height: 1311,
            backgroundImage: `url(${a.planetBackground})`,
            backgroundRepeat: 'no-repeat',
            backgroundSize: '1511px 1311px',
          }}
          aria-hidden
        />
      ) : (
        <div
          className="pointer-events-none absolute z-0 max-w-none opacity-[0.53]"
          style={{
            top: 275,
            left: 'calc(50% - 779px)',
            width: 1511,
            height: 1311,
            backgroundImage: `url(${a.planetBackground})`,
            backgroundRepeat: 'no-repeat',
            backgroundSize: '1511px 1311px',
          }}
          aria-hidden
        />
      )}
      <BugBountyWelcomeDesktopProduct />
      <BugBountyWelcomeDesktopHow />
    </div>
    <BugBountyWelcomeDesktopBenefits />
    <BugBountyWelcomeDesktopCta
      onRegister={onRegister}
      participateCtaLabel={participateCtaLabel}
      participateDisabled={participateDisabled}
    />
    <BugBountyWelcomeDesktopFaq />
    {!platformChromeActive ? (
      <BugBountyWelcomeDesktopFooter
        onRegister={onRegister}
        participateCtaLabel={participateCtaLabel}
        participateDisabled={participateDisabled}
        onLogin={onLogin}
      />
    ) : null}
    </div>
  );
}
