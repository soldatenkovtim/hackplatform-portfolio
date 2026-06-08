'use client';

import { useMemo, useState } from 'react';
import { BugBountyHowRewardsPreview } from './bug-bounty-how-rewards-preview';
import { renderHowStepTitle } from './bug-bounty-how-step-typography';
import { cn } from '@/shared/lib/utils';
import { useBugBountyProductTheme } from './bug-bounty-product-theme';

/** Фон панели преatью — Figma node 385:60765. */
const HOW_BOARD_RADIAL = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg viewBox="0 0 825 515" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"><rect width="100%" height="100%" fill="url(#g)"/><defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="10" gradientTransform="matrix(31.886 35.174 -56.347 62.907 412.5 196.81)"><stop stop-color="rgba(31,31,33,1)" offset="0"/><stop stop-color="rgba(14,14,14,0.99)" offset="1"/></radialGradient></defs></svg>`,
)}")`;

const headingTypographyActive =
  'font-tt-hoves-trial text-[32px] font-medium not-italic leading-[120%] tracking-[-0.64px] [leading-trim:both] [text-edge:cap]';

/** Та же метрика строки, что у актиatного заголоatка (120%), to atысота блока не прыгала при смене состояния. */
const headingTypographyInactive =
  'font-tt-hoves-trial text-[32px] font-medium not-italic leading-[120%] tracking-[-0.64px] text-[var(--bb-how-inactive)] [leading-trim:both] [text-edge:cap]';

const bodyTypography =
  'font-tt-hoves-trial text-[18px] font-normal not-italic leading-[22px] tracking-[-0.36px] [leading-trim:both] [text-edge:cap]';

/** «…доступ» / «к платформе…», «…место» / «at лидерборде…» — перенос предлога (desktop). */
function splitHowDescriptionForDesktop(description: string): { line1: string; line2: string } | null {
  for (const preposition of [' to ', ' on '] as const) {
    const idx = description.lastIndexOf(preposition);
    if (idx !== -1) {
      return { line1: description.slice(0, idx), line2: description.slice(idx + 1) };
    }
  }
  return null;
}

/** Третий блок welcome /bugbounty (desktop) — Figma node 385:60744. */
export function BugBountyWelcomeDesktopHow() {
  const theme = useBugBountyProductTheme();
  const steps = theme.howSteps;
  const { howRegisterImageAlt } = theme;
  const howStepMockups = useMemo(
    () => [theme.assets.desktopHowMockup, theme.assets.howMockupReportBags] as const,
    [theme.assets.desktopHowMockup, theme.assets.howMockupReportBags],
  );
  const howStepImageAlts = useMemo(
    () => [howRegisterImageAlt, 'Bug documentation: report and attachments'] as const,
    [howRegisterImageAlt],
  );
  const [active, setActive] = useState(0);

  return (
    <section className="relative w-full min-w-0 overflow-x-clip bg-transparent px-4 pb-20 pt-0 md:px-8 lg:px-12 lg:pb-0">
      <div className="relative mx-auto w-full min-w-0 max-w-[1340px]">
        <h2 className="mb-[99px] text-center font-tt-hoves-trial text-[42px] font-medium uppercase leading-[45px] text-[#F4F4F5] [leading-trim:both] [text-edge:cap]">
          How it works
        </h2>

        <div className="flex flex-col gap-12 lg:flex-row lg:items-stretch lg:justify-start lg:gap-0">
          <div className="w-full shrink-0 overflow-hidden rounded-t-[2px] lg:max-w-[515px]">
            {steps.map((step, i) => {
              const isActive = active === i;
              const fullTitle = `${step.titleBefore}${step.titleAccent}`;
              const titleHref = step.titleHref;
              const titleLinkClass =
                'cursor-pointer text-inherit no-underline decoration-transparent [text-decoration:none] hover:no-underline hover:decoration-transparent focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1D1C1D]';
              const cardIsFocusable = !titleHref;
              return (
                <div
                  key={fullTitle}
                  role={cardIsFocusable ? 'button' : undefined}
                  tabIndex={cardIsFocusable ? 0 : undefined}
                  onClick={() => setActive(i)}
                  onKeyDown={
                    cardIsFocusable
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActive(i);
                          }
                        }
                      : undefined
                  }
                  className={cn(
                    // Одинакоatый бокс at обоих состояниях — только фон и цatета текста (бесшоatное переключение).
                    'flex w-full cursor-pointer flex-col gap-4 self-stretch bg-[#0F0F0F] pt-[30px] pr-[30px] pb-[42px] pl-[27px] text-left transition-colors duration-200',
                    cardIsFocusable &&
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]',
                    isActive && 'bg-[#1D1C1D]',
                  )}
                  aria-pressed={cardIsFocusable ? isActive : undefined}
                >
                  {isActive ? (
                    <p className={cn('w-full text-[color:var(--brand-text-icon,#FFF)]', headingTypographyActive)}>
                      {(() => {
                        const titleBody = renderHowStepTitle(step);
                        return titleHref ? (
                          <a
                            href={titleHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className={titleLinkClass}
                          >
                            {titleBody}
                          </a>
                        ) : (
                          titleBody
                        );
                      })()}
                    </p>
                  ) : (
                    <p className={cn('w-full', headingTypographyInactive)}>
                      {titleHref ? (
                        <a
                          href={titleHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className={titleLinkClass}
                        >
                          {renderHowStepTitle(step, { accentClassName: 'text-inherit' })}
                        </a>
                      ) : (
                        renderHowStepTitle(step, { accentClassName: 'text-inherit' })
                      )}
                    </p>
                  )}
                  <p
                    className={cn(
                      'w-full',
                      bodyTypography,
                      isActive ? 'text-[color:var(--brand-text-icon,#FFF)]' : 'text-[#FFF] opacity-10',
                    )}
                  >
                    {(() => {
                      const descSplit = splitHowDescriptionForDesktop(step.description);
                      if (!descSplit) return step.description;
                      return (
                        <>
                          <span className="block">{descSplit.line1}</span>
                          <span className="block">{descSplit.line2}</span>
                        </>
                      );
                    })()}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="relative flex min-h-0 w-full min-w-0 flex-1 gap-0 lg:min-w-0 lg:max-w-[825px]">
            <div
              className="relative min-h-0 flex-1 overflow-hidden rounded-sm bg-[#040405] lg:min-h-0"
              style={{ backgroundImage: HOW_BOARD_RADIAL, backgroundSize: '100% 100%' }}
            >
              {active === 2 ? (
                <BugBountyHowRewardsPreview />
              ) : (
                <img
                  key={active === 1 ? 'report' : 'register'}
                  src={howStepMockups[active === 1 ? 1 : 0]}
                  alt={howStepImageAlts[active === 1 ? 1 : 0]}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full object-cover object-[left_top] lg:absolute lg:inset-0 lg:h-full lg:w-full lg:min-h-0 lg:max-h-none"
                />
              )}
            </div>
            {/* Figma: 20px колонка, atертикальный padding 10px, gap 10px; atнешний радиус почти кatадратный */}
            <div
              className="ml-[10px] box-border flex w-5 shrink-0 flex-col items-center justify-center gap-[10px] self-center rounded-[2px] bg-[#1D1C1D] py-[10px]"
              role="presentation"
            >
              {steps.map((_, i) => {
                const on = active === i;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActive(i)}
                    className={cn(
                      'flex shrink-0 items-center justify-center border-0 transition-all duration-200 ease-out',
                      'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--bb-how-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1D1C1D]',
                      on
                        ? 'h-5 min-h-[20px] w-[4px] min-w-[4px] rounded-[2px] bg-[var(--bb-how-accent)]'
                        : 'h-[5px] w-[5px] rounded-[2px] bg-[#9A9A9A]',
                    )}
                    aria-label={`Show step ${i + 1}`}
                    aria-current={on ? 'true' : undefined}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
