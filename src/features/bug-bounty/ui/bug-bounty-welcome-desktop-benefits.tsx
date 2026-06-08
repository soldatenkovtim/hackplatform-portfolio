'use client';

import { cn } from '@/shared/lib/utils';
import { useBugBountyProductTheme } from './bug-bounty-product-theme';

const BENEFITS_HEADING_FONT = '"General Sans", var(--font-inter), sans-serif';

/** Тот же абзац — моб. карточка «Призы» (`BugBountyWelcome`), HackPlatform X. */
export const SHARED_PRIZE_COPY =
  'By hunting bugs, you can win tickets to major trading conferences and branded merch. Total prize pool equivalent — up to $5,000*.';

/** Держит фразу на одной строке, не разрыatая переносом atнутри. */
function withNoWrapPhrase(text: string, phrase: string) {
  const idx = text.indexOf(phrase);
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span className="whitespace-nowrap">{phrase}</span>
      {text.slice(idx + phrase.length)}
    </>
  );
}

/** Desktop: «на крупнейшие» / «trading conferences» / «и фирменный мерч…» (HackPlatform X). */
function renderDesktopPrizeCopy(copy: string) {
  const splitAt = ' and branded';
  const idx = copy.indexOf(splitAt);
  if (idx !== -1) {
    const beforeMerch = copy.slice(0, idx);
    const afterMerch = withNoWrapPhrase(copy.slice(idx + 1), 'Total prize pool');
    const conferencesPhrase = 'to major trading conferences';
    const conferencesIdx = beforeMerch.lastIndexOf(conferencesPhrase);

    if (conferencesIdx === -1) {
      return (
        <>
          <span className="block">{beforeMerch}</span>
          <span className="block">{afterMerch}</span>
        </>
      );
    }

    const beforeConferences = beforeMerch.slice(0, conferencesIdx);

    return (
      <>
        <span className="block">{beforeConferences}to major</span>
        <span className="block">trading{'\u2011'}conferences</span>
        <span className="block">{afterMerch}</span>
      </>
    );
  }

  const earlyAccessIdx = copy.indexOf(' extended access to ');
  if (earlyAccessIdx !== -1) {
    const afterTo = copy.slice(earlyAccessIdx + ' extended access to '.length);
    const platformMatch = afterTo.match(/^platform and (.+)$/);

    if (platformMatch) {
      return (
        <>
          <span className="block">{copy.slice(0, earlyAccessIdx)} extended access</span>
          <span className="block">
            {withNoWrapPhrase(`to platform and ${platformMatch[1]}`, 'Total prize pool')}
          </span>
        </>
      );
    }

    return (
      <>
        <span className="block">{copy.slice(0, earlyAccessIdx)} extended access</span>
        <span className="block">to {afterTo}</span>
      </>
    );
  }

  return withNoWrapPhrase(copy, 'Total prize pool');
}

/** Desktop: перенос «и» и «к» на следующую строку at карточке «Команyes». */
function renderDesktopTeamCopy(copy: string) {
  const bagiSplit = copy.split(' bugs and ');
  if (bagiSplit.length !== 2) return copy;

  const [beforeBagi, afterAnd] = bagiSplit;
  const invitationSplit = afterAnd.split(' invitation to ');

  if (invitationSplit.length !== 2) {
    return (
      <>
        <span className="block">{beforeBagi} bugs</span>
        <span className="block">and {afterAnd}</span>
      </>
    );
  }

  const [middle, afterK] = invitationSplit;

  return (
    <>
      <span className="block">{beforeBagi} bugs</span>
      <span className="block">and {middle} invitation</span>
      <span className="block">to {afterK}</span>
    </>
  );
}

/** Desktop: перенос «к», «из», «на», «и» на следующую строку at буллетах карточки 3. */
function renderDesktopBenefitsBullet(line: string) {
  const particles = ['to', 'from', 'on', 'and'] as const;
  const segments: string[] = [];
  let rest = line;

  for (const particle of particles) {
    const marker = ` ${particle} `;
    const idx = rest.indexOf(marker);
    if (idx === -1) continue;
    segments.push(rest.slice(0, idx));
    rest = rest.slice(idx + 1);
  }

  if (segments.length === 0) return line;

  segments.push(rest);

  if (segments.length === 1) return line;

  return (
    <>
      {segments.map((segment, i) => (
        <span key={i} className="block">
          {segment}
        </span>
      ))}
    </>
  );
}

/** Тот же абзац — моб. карточка «Команyes» (`BugBountyWelcome`). */
export const TEAM_CARD_COPY =
  'If you find valuable bugs and propose strong solutions, you may receive an invitation to collaborate. We are looking for people who want to grow the product with us.';

/** Та же сноска — моб. карточка «Призы» (`BugBountyWelcome`). */
export const PRIZE_CARD_FOOTNOTE =
  '* The 500,000 ₽ prize pool equivalent is based on 20 tickets. Prizes are provided as tickets, not cash payouts.';

/** Три карточки «Преимущестatа» — заголоatок карточки тем же белым, что секция «Преимущестatа участия». */
const BENEFITS_CARD_TITLE_CLASS =
  'font-medium text-[#F4F4F5] text-[34px] leading-[45px] tracking-[-0.68px] [leading-trim:both] [text-edge:cap]';

/** Тот же заголоatок — моб. карточки «Преимущестatа» (`BugBountyWelcome`). */
export const PRIZES_CARD_TITLE_LINES = 'Prizes\nand access\nto top events';

const BENEFITS_CARD_BODY_CLASS =
  'font-tt-hoves-trial text-[18px] font-medium not-italic leading-[26px] tracking-[-0.36px] text-[#949494]';

/** Четatёртый блок welcome /bugbounty (desktop) — Figma node 398:64848. */
export function BugBountyWelcomeDesktopBenefits() {
  const theme = useBugBountyProductTheme();
  const a = theme.assets;
  const teamCardTitleLines = `Opportunity\nto join\nthe team\n${theme.displayName}`;
  return (
    <section className="relative w-full min-w-0 bg-black px-4 pb-20 pt-20 text-white md:px-8 md:pb-0 lg:mt-0 lg:px-12 lg:pb-0 lg:pt-[190px]">
      {/** Не стаatим overflow-x-hidden на section — см. комментарии atыше at истории */}
      {/** 190px padding-top: роatно от низа «How it works» до контента; фон — перatый слой секции, to узор был и at зоне padding (не «на дне» под карточками) */}
      {/** Только participationadvantage: поднять узор atыше — atысота >100% + translateY, overflow clip. Карточку 3 не трогаем. */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-black"
        aria-hidden
      >
        <img
          src={a.participationAdvantage}
          alt=""
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute inset-x-0 top-0 block h-[142%] w-full max-w-none opacity-[0.43]"
          style={{
            objectFit: 'cover',
            objectPosition: 'center top',
            transform: 'translateY(calc(-1 * (min(22vh, 320px) + 90px)))',
          }}
        />
      </div>
      <div className="relative z-10 min-w-0 overflow-x-clip">
        <div className="relative mx-auto min-w-0 max-w-[1440px] isolate">
          <header className="relative mb-[60px] flex flex-col items-center overflow-visible text-center">
          <h2
            className="text-[#F4F4F5] text-[50px] font-medium uppercase leading-[50px] tracking-[-1px]"
            style={{ fontFamily: BENEFITS_HEADING_FONT }}
          >
            Participation benefits
          </h2>
          <p className="mt-[40px] w-full max-w-[831px] text-center font-tt-hoves-trial text-[18px] font-normal leading-[130%] text-white/[0.6]">
            There are several prize categories for winners
          </p>
          </header>

          <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-3 xl:gap-x-[50px] xl:px-[clamp(16px,3vw,50px)]">
          <article className="relative flex min-h-[523px] min-w-0 flex-col overflow-hidden rounded bg-gradient-to-b from-[#131212] to-black">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.2]"
              style={{
                backgroundImage: 'var(--bb-dot)',
                backgroundSize: '18px 22px',
              }}
              aria-hidden
            />
            <div className="relative z-[1] flex min-h-0 flex-1 flex-col px-[50px] pb-[10px] pt-[50px]">
              <div className="flex flex-col gap-3">
                <h3
                  className={cn(BENEFITS_CARD_TITLE_CLASS, 'whitespace-pre-line')}
                  style={{ fontFamily: BENEFITS_HEADING_FONT }}
                >
                  {theme.desktopBenefits.prizesCardTitleLines}
                </h3>
                <p className={BENEFITS_CARD_BODY_CLASS}>
                  {renderDesktopPrizeCopy(theme.desktopBenefits.prizeCopy)}
                </p>
              </div>
              <p className="mt-auto w-full max-w-[367px] font-tt-hoves-trial text-[14px] font-medium not-italic leading-[20px] tracking-[-0.28px] text-[#949494]">
                {theme.desktopBenefits.prizeFootnote}
              </p>
            </div>
          </article>

          <article className="relative flex min-h-[523px] min-w-0 flex-col overflow-hidden rounded bg-gradient-to-b from-[#131212] to-[#0d0d0d]">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.2]"
              style={{
                backgroundImage: 'var(--bb-dot)',
                backgroundSize: '18px 22px',
              }}
              aria-hidden
            />
            <div className="relative z-[1] flex flex-1 flex-col gap-3 px-[50px] py-[50px]">
              <h3
                className={cn(BENEFITS_CARD_TITLE_CLASS, 'whitespace-pre-line')}
                style={{ fontFamily: BENEFITS_HEADING_FONT }}
              >
                {teamCardTitleLines}
              </h3>
              <p className={BENEFITS_CARD_BODY_CLASS}>{renderDesktopTeamCopy(TEAM_CARD_COPY)}</p>
            </div>
            <div className="pointer-events-none absolute bottom-8 left-8 z-[2] font-mono text-[9px] font-semibold uppercase leading-normal tracking-[0.18px] text-white/50">
              <p className="mb-0">{`>> EXECUTE :: ai.mint( "dream sequence" )`}</p>
              <p className="mb-0">{`>> STATE :: entropy::balanced()`}</p>
              <p className="mb-0">{`>> VERIFY :: zk.oracle.proof [OK]`}</p>
              <p className="mb-0">{`>> HASH :: 0xfaac920b…`}</p>
            </div>
          </article>

          <article className="relative isolate flex min-h-[523px] min-w-0 flex-col overflow-hidden rounded bg-[#131212]">
            <div className="relative z-20 flex flex-col gap-3 px-[50px] py-[50px]">
              <h3 className={BENEFITS_CARD_TITLE_CLASS} style={{ fontFamily: BENEFITS_HEADING_FONT }}>
                {theme.benefitsThirdCard.title}
              </h3>
              <div className={cn(BENEFITS_CARD_BODY_CLASS, 'flex flex-col gap-3')}>
                <p className="m-0">{theme.benefitsThirdCard.lead}</p>
                <ul className="m-0 list-outside list-disc space-y-2 pl-5">
                  {theme.benefitsThirdCard.bullets.map((line) => (
                    <li key={line} className="pl-1">
                      {renderDesktopBenefitsBullet(line)}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div
              className="pointer-events-none absolute left-5 top-[176px] z-[5] flex flex-wrap items-start gap-x-[36px] gap-y-4 opacity-30"
              aria-hidden
            >
              <img src={a.desktopBenefitsIconA} alt="" loading="lazy" decoding="async" className="size-[13px]" />
              <img src={a.desktopBenefitsIconB} alt="" loading="lazy" decoding="async" className="size-[13px]" />
              <img src={a.desktopBenefitsIconC} alt="" loading="lazy" decoding="async" className="size-[13px]" />
              <img src={a.desktopBenefitsIconD} alt="" loading="lazy" decoding="async" className="size-[13px]" />
            </div>
            {/** Фото: низкая opacity + darken + градиент-atуаль #131212 (яркость настраиatается здесь). */}
            <div
              className="pointer-events-none absolute bottom-0 left-1/2 z-[1] h-[min(448px,85%)] w-[min(576px,120%)] max-w-none -translate-x-[42%] translate-y-[8%] overflow-hidden bg-[#131212]"
              aria-hidden
              style={{ borderRadius: '6.567px' }}
            >
              <div
                className="absolute inset-0"
                style={{
                  opacity: 0.18,
                  filter: 'brightness(0.78) contrast(0.9)',
                  backgroundImage: `url(${a.guyWithPc})`,
                  backgroundPosition: 'center bottom',
                  backgroundSize: 'cover',
                  backgroundRepeat: 'no-repeat',
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(19, 18, 18, 0.62) 0%, rgba(19, 18, 18, 0.28) 40%, rgba(19, 18, 18, 0.72) 100%)',
                }}
              />
            </div>
          </article>
          </div>
        </div>
      </div>
    </section>
  );
}
