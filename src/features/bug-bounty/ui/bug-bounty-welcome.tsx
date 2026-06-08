'use client';

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { BugBountyWelcomeDesktop } from './bug-bounty-welcome-desktop';
import { BUG_BOUNTY_ZIPLIME_SLUG } from './bug-bounty-brand-scope';
import { useBugBountyProductTheme, type BugBountyProductTheme } from './bug-bounty-product-theme';
import { BugBountyWelcomeMobileAcceptedRow } from './bug-bounty-welcome-mobile-accepted-row';
import { BugBountyMobilePlatformFooter } from './bug-bounty-mobile-platform-footer';
import { BugBountyWelcomeMobileFaq } from './bug-bounty-welcome-mobile-faq';
import { renderHowStepTitle } from './bug-bounty-how-step-typography';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/shared/ui/carousel';
import { HeroDotTexture } from '@/shared/ui/hero-dot-texture';
import { cn } from '@/shared/lib/utils';
import {
  bugBountyMobileGuestScrollTopClass,
  bugBountyMobileHeroCollabShiftPx,
  useBugBountyPlatformChrome,
} from './bug-bounty-platform-chrome';
import { Check } from 'lucide-react';

type Props = {
  onRegister: () => void;
  participateCtaLabel?: string;
  participateDisabled?: boolean;
  onRules: () => void;
  onLogin: () => void;
};

/** Под «Протестируйте»: отступ 11.62px после мокапа (HackPlatform X) или после заголовка (StrategyLab, без мокапа). */
const MOBILE_OPEN_APP_AFTER_MOCKUP_GAP_PX = 11.62;
const MOBILE_H2_TOP_PX = 502;
const MOBILE_H2_HEIGHT_PX = 34.913;
const MOBILE_MOCKUP_TOP_PX = 537;
/** HackPlatform X: зазор «от низа слота» в формуле margin (см. `LIFT` — подтягиваем к визуальному мокапу). */
const MOBILE_OPEN_APP_AFTER_PLANET_BLOCK_GAP_PX = 13;
/**
 * HackPlatform X: `margin-top: 13+13 − LIFT` (второй 13 — опускаем кнопку от визуального мокапа), блок ниже — тот же `−LIFT`.
 * Больше `LIFT` — ближе к мокапу; меньше — ниже, дальше от картинки.
 */
const MOBILE_OPEN_APP_BUTTON_LIFT_PX = 32;
/** У PNG мокапа широкие чёрные поля: лёгкий zoom после `contain`, края режет `overflow-hidden` (не `object-cover` по UI). */
const MOBILE_PRODUCT_MOCKUP_CONTAIN_ZOOM = 1.26;
/** Фон `planetbackgroundmobile.png` в макете Figma (за мокапом). */
const MOBILE_PLANET_BG_W_PX = 524;
const MOBILE_PLANET_BG_H_PX = 268;
/** Только планета: сдвиг вверх внутри слота, мокап с акциями не трогаем. */
const MOBILE_PLANET_BG_NUDGE_UP_PX = 44;
/** Только планета: сдвиг вправо (край обрезается `overflow-x-hidden` у слота). */
const MOBILE_PLANET_BG_SHIFT_RIGHT_PX = 20;
const MOBILE_OPEN_APP_BTN_HEIGHT_PX = 42;
const MOBILE_HOW_IT_WORKS_AFTER_OPEN_BTN_PX = 68.58;
/** HackPlatform X: от низа кнопки «Открыть …» до «Как это работает» (StrategyLab — см. `MOBILE_HOW_IT_WORKS_AFTER_OPEN_BTN_PX`). */
const MOBILE_HOW_IT_WORKS_AFTER_OPEN_BTN_CORE_PLATFORM_PX = 40;
const MOBILE_HOW_HEADING_HEIGHT_PX = 34.913;
const MOBILE_HOW_STEP_TILES_AFTER_HEADING_PX = 35;
const MOBILE_HOW_STEP_LEFT_INSET_PX = 24;
const MOBILE_HOW_STEP_GAP_PX = 14;
const MOBILE_REWARDS_AFTER_HEADING_PX = 40;
/** Фон секции «получайте награды» + карусель (макет 458×398). */
const MOBILE_REWARDS_RECEIVE_AWARDS_BG_SRC = '/images/bug-bounty/recieveawards.png';
const MOBILE_CORE_PLATFORM_SPACESHIP_SRC = '/images/bug-bounty/spaceshipnew.png';
const MOBILE_REWARDS_RECEIVE_AWARDS_BG_W_PX = 458;
const MOBILE_REWARDS_RECEIVE_AWARDS_BG_H_PX = 398;
const MOBILE_REWARDS_RECEIVE_AWARDS_BG_SHIFT_UP_PX = 72;
const MOBILE_REWARDS_CARD_GAP_PX = 12;
const MOBILE_REWARDS_CARD_W = 298;
const MOBILE_REWARDS_CARD_H = 454;
const MOBILE_REWARDS_IMAGE_AFTER_SUBTITLE_PX = 10;
/** Чтобы баннер и текст с галочками были на одном уровне между карточками при разной высоте заголовка. */
const MOBILE_REWARDS_CARD_HEADER_BLOCK_MIN_HEIGHT_PX = 88;
const MOBILE_REWARDS_IMAGE_W = 266;
const MOBILE_REWARDS_IMAGE_H = 93;
const MOBILE_REWARDS_INDICATORS_AFTER_CAROUSEL_PX = 20;
const MOBILE_REWARDS_INDICATORS_GAP_PX = 6;
const MOBILE_REWARDS_INDICATORS_TRAY_MIN_W_PX = 70;
const MOBILE_REWARDS_INDICATOR_ACTIVE_W = 22.9;
const MOBILE_REWARDS_INDICATOR_ACTIVE_H = 6;
const MOBILE_REWARDS_INDICATOR_INACTIVE_PX = 8;
const MOBILE_REWARDS_SLIDE_COUNT = 3;
/** После карусели наград сразу поднимаем CTA-блок (без секции «Преимущества участия»). */
const MOBILE_READY_TO_PARTICIPATE_AFTER_REWARDS_PX = 60;
/** От «Готовы участвовать?» до подстрочника с призывом зарегистрироваться. */
const MOBILE_BENEFITS_READY_TO_SUBLINE_PX = 16;
/** От подстрочника до кнопки «Начать». */
const MOBILE_BENEFITS_BLURB_TO_START_BTN_PX = 72;
/** От кнопки «Начать» до заголовка ленты «Отправленные баги…». */
const MOBILE_BENEFITS_START_BTN_TO_FEED_TITLE_PX = 40;
/** Моб. фон «Готовы участвовать?» — `readytoparticipatemob.png` (макет 758×754; высота блока — по контенту, иначе лента уезжает вниз). */
const MOBILE_READY_TO_PARTICIPATE_BG_W_PX = 758;
/** Масштаб фона относительно ширины слота (100 = как раньше; 200 = в 2 раза крупнее). */
const MOBILE_READY_TO_PARTICIPATE_BG_SIZE_PERCENT = 200;
/** Смещение фона по горизонтали: отрицательное — влево (px). */
const MOBILE_READY_TO_PARTICIPATE_BG_SHIFT_X_PX = 65;
const MOBILE_READY_TO_PARTICIPATE_BG_BLEED_TOP_PX = 240;
const MOBILE_READY_TO_PARTICIPATE_BG_BLEED_BOTTOM_PX = 200;
const MOBILE_READY_TO_PARTICIPATE_BG_POS_Y_PERCENT = 38;
const mobileBenefitsReadyLineStyle: CSSProperties = {
  margin: 0,
  color: '#FFF',
  textAlign: 'center',
  fontSize: '24px',
  fontStyle: 'normal',
  fontWeight: 500,
  lineHeight: '100%',
  textTransform: 'uppercase',
};
const mobileBenefitsRegisterBlurbStyle: CSSProperties = {
  margin: 0,
  width: '384px',
  maxWidth: '100%',
  color: 'var(--text-icon-black-inverse-a-56, rgba(255, 255, 255, 0.60))',
  textAlign: 'center',
  fontSize: '18px',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: '130%',
};
const mobileBenefitsSentBugsHeadingStyle: CSSProperties = {
  margin: 0,
  color: '#FFF',
  fontFamily: '"General Sans", var(--font-inter), sans-serif',
  fontSize: '18px',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: '18.62px',
  textAlign: 'center',
};
/**
 * Запас под фикс. таббар кабинета багбаунти (`BugBountyCabinetMobileTabBar` + класс `.bottom-navigation`):
 * `globals.css` — `bottom: 20px`; полоса табов — `h-[69px]`; плюс зазор от контента до верхнего края таббара и safe-area.
 */
const MOBILE_BUG_BOUNTY_TAB_BAR_VIEWPORT_GAP_PX = 20;
const MOBILE_BUG_BOUNTY_TAB_BAR_STRIP_HEIGHT_PX = 69;
const MOBILE_BUG_BOUNTY_TAB_BAR_CONTENT_COMFORT_PX = 40;
const MOBILE_WELCOME_TAB_BAR_RESERVE = `calc(${MOBILE_BUG_BOUNTY_TAB_BAR_VIEWPORT_GAP_PX}px + ${MOBILE_BUG_BOUNTY_TAB_BAR_STRIP_HEIGHT_PX}px + ${MOBILE_BUG_BOUNTY_TAB_BAR_CONTENT_COMFORT_PX}px + env(safe-area-inset-bottom, 0px))`;
/** После удаления моб. блока «Преимущества участия» прежний 3400px даёт лишний «хвост» внизу. */
const MOBILE_WELCOME_MIN_HEIGHT_PX = 2900;
/** StrategyLab не имеет мокапа телефона, поэтому степ-тайлы начинаются ~729px vs ~951px у CorePlatform. */
const MOBILE_WELCOME_MIN_HEIGHT_ZIPLIME_PX = 2100;
const mobileRewardsIndicatorsTrayStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'row',
  minWidth: `${MOBILE_REWARDS_INDICATORS_TRAY_MIN_W_PX}px`,
  width: 'max-content',
  maxWidth: '100%',
  padding: '10px',
  justifyContent: 'center',
  alignItems: 'center',
  gap: `${MOBILE_REWARDS_INDICATORS_GAP_PX}px`,
  borderRadius: '2px',
  background: 'rgba(255, 255, 255, 0.12)',
  boxSizing: 'border-box',
};

const mobileRewardsReceiveAwardsWrapStyle: CSSProperties = {
  position: 'relative',
  width: '100%',
  maxWidth: MOBILE_REWARDS_RECEIVE_AWARDS_BG_W_PX,
  minHeight: MOBILE_REWARDS_RECEIVE_AWARDS_BG_H_PX,
  marginLeft: 'auto',
  marginRight: 'auto',
  backgroundImage: `url(${MOBILE_REWARDS_RECEIVE_AWARDS_BG_SRC})`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: `center -${MOBILE_REWARDS_RECEIVE_AWARDS_BG_SHIFT_UP_PX}px`,
  backgroundSize: '100% auto',
  boxSizing: 'border-box',
};

const mobileReadyToParticipateOuterStyle: CSSProperties = {
  position: 'relative',
  width: '100%',
  maxWidth: MOBILE_READY_TO_PARTICIPATE_BG_W_PX,
  marginLeft: 'auto',
  marginRight: 'auto',
  boxSizing: 'border-box',
  overflow: 'visible',
};

function mobileReadyToParticipateBgLayerStyle(bgSrc: string): CSSProperties {
  const bleedT = MOBILE_READY_TO_PARTICIPATE_BG_BLEED_TOP_PX;
  const bleedB = MOBILE_READY_TO_PARTICIPATE_BG_BLEED_BOTTOM_PX;
  return {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -bleedT,
    bottom: -bleedB,
    zIndex: 0,
    pointerEvents: 'none',
    backgroundImage: `url(${bgSrc})`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: `calc(50% + ${MOBILE_READY_TO_PARTICIPATE_BG_SHIFT_X_PX}px) ${MOBILE_READY_TO_PARTICIPATE_BG_POS_Y_PERCENT}%`,
    backgroundSize: `${MOBILE_READY_TO_PARTICIPATE_BG_SIZE_PERCENT}% auto`,
    boxSizing: 'border-box',
  };
}

function MobileRewardsCarouselSelectedIndicator() {
  const w = MOBILE_REWARDS_INDICATOR_ACTIVE_W;
  const h = MOBILE_REWARDS_INDICATOR_ACTIVE_H;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      fill="none"
      className="shrink-0"
      aria-hidden
    >
      <rect width={w} height={h} rx={3} fill="var(--Logo)" />
    </svg>
  );
}

function MobileRewardsCarouselUnselectedIndicator() {
  const s = MOBILE_REWARDS_INDICATOR_INACTIVE_PX;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={s}
      height={s}
      viewBox={`0 0 ${s} ${s}`}
      fill="none"
      className="shrink-0"
      aria-hidden
    >
      <rect width={s} height={s} rx={2} fill="#C0C0CC" fillOpacity={0.56} />
    </svg>
  );
}
const MOBILE_REWARDS_CARD_SECOND_FOOTNOTE_AFTER_BULLETS_PX = 26;
const MOBILE_REWARDS_CARD_BULLETS_AFTER_IMAGE_PX = 14;
const mobileRewardsCardTitleStyle: CSSProperties = {
  color: 'var(--text-icon-black-inverse-a-100, #FFF)',
  fontFamily:
    'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
  fontSize: '18px',
  fontStyle: 'normal',
  fontWeight: 600,
  lineHeight: '27.93px',
  letterSpacing: '-0.466px',
};
const mobileRewardsCardSubtitleStyle: CSSProperties = {
  color: 'var(--text-icon-black-inverse-a-56, rgba(255, 255, 255, 0.60))',
  textAlign: 'left',
  fontFamily:
    'var(--Font-Family-Body, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
  fontSize: '12px',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: '13.965px',
  letterSpacing: '-0.233px',
};
const mobileRewardsCardBulletLineStyle: CSSProperties = {
  color: 'var(--text-icon-black-inverse-a-100, #FFF)',
  fontFamily:
    'var(--Font-Family-Body, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
  fontSize: '13px',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: '17px',
  letterSpacing: '-0.233px',
};
/** Сноска под пунктами (второй слайд): как подзаголовок, чуть мельче. */
const mobileRewardsCardFootnoteStyle: CSSProperties = {
  color: 'var(--text-icon-black-inverse-a-56, rgba(255, 255, 255, 0.60))',
  textAlign: 'left',
  fontFamily:
    'var(--Font-Family-Body, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
  fontSize: '11px',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: '15px',
  letterSpacing: '-0.233px',
};

const howTitleLinkClass =
  'cursor-pointer text-inherit no-underline [text-decoration:none] hover:no-underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F0F]';

/** Mobile: line breaks in rewards carousel card titles. */
function renderMobileRewardsCardTitle(title: string) {
  const expertsIdx = title.indexOf(' with experts');
  if (expertsIdx !== -1) {
    return (
      <>
        <span className="block">{title.slice(0, expertsIdx)}</span>
        <span className="block">{title.slice(expertsIdx + 1)}</span>
      </>
    );
  }

  const toIdx = title.indexOf(' to ');
  if (toIdx === -1) return title;

  return (
    <>
      <span className="block">{title.slice(0, toIdx)}</span>
      <span className="block">{title.slice(toIdx + 1)}</span>
    </>
  );
}

/** Mobile: line breaks in rewards carousel bullet lines. */
function renderMobileRewardsBulletLine(line: string) {
  const productForIdx = line.indexOf(' product for ');
  if (productForIdx !== -1) {
    return (
      <>
        <span className="block">{line.slice(0, productForIdx)} product</span>
        <span className="block">for {line.slice(productForIdx + ' product for '.length)}</span>
      </>
    );
  }

  const beforeElseIdx = line.indexOf(' before everyone ');
  if (beforeElseIdx !== -1) {
    return (
      <>
        <span className="block">{line.slice(0, beforeElseIdx)} before</span>
        <span className="block">everyone {line.slice(beforeElseIdx + ' before everyone '.length)}</span>
      </>
    );
  }

  const withExpertsIdx = line.indexOf(' with ');
  if (withExpertsIdx !== -1 && line.includes(' experts')) {
    const afterWith = line.slice(withExpertsIdx + ' with '.length);
    const expertsIdx = afterWith.indexOf(' experts');

    if (expertsIdx !== -1) {
      const middle = afterWith.slice(0, expertsIdx);
      const afterExperts = afterWith.slice(expertsIdx + ' experts'.length);

      return (
        <>
          <span className="block">{line.slice(0, withExpertsIdx)} with</span>
          <span className="block">{middle} experts</span>
          <span className="block">{afterExperts.trimStart()}</span>
        </>
      );
    }
  }

  const accessIdx = line.indexOf(' access to ');
  if (accessIdx !== -1) {
    const afterTo = line.slice(accessIdx + ' access to '.length);
    const supportIdx = afterTo.indexOf(' Support and ');

    if (supportIdx !== -1) {
      const middle = afterTo.slice(0, supportIdx);
      const afterAnd = afterTo.slice(supportIdx + ' Support and '.length);

      return (
        <>
          <span className="block">{line.slice(0, accessIdx)} access</span>
          <span className="block">to {middle} Support</span>
          <span className="block">and {afterAnd}</span>
        </>
      );
    }

    return (
      <>
        <span className="block">{line.slice(0, accessIdx)} access</span>
        <span className="block">to {afterTo}</span>
      </>
    );
  }

  return line;
}

/** Mobile: line break in second card footnote. */
function renderMobileRewardsCardFootnote(footnote: string) {
  const idx = footnote.indexOf(' indicative and ');
  if (idx === -1) return footnote;

  return (
    <>
      <span className="block">{footnote.slice(0, idx)} indicative</span>
      <span className="block">and {footnote.slice(idx + ' indicative and '.length)}</span>
    </>
  );
}

type HowStep = BugBountyProductTheme['howSteps'][number];

/** Mobile: line breaks in "How it works" step descriptions. */
function renderMobileHowDescription(description: string) {
  const accountSplit = description.split(', to ');
  if (accountSplit.length === 2) {
    const [beforeAccount, afterTo] = accountSplit;
    const accessSplit = afterTo.split(' to the platform and ');

    if (accessSplit.length !== 2) {
      return (
        <>
          <span className="block">{beforeAccount},</span>
          <span className="block">to {afterTo}</span>
        </>
      );
    }

    const [beforePlatform, afterAnd] = accessSplit;

    return (
      <>
        <span className="block">{beforeAccount},</span>
        <span className="block">to {beforePlatform}</span>
        <span className="block">to the platform and {afterAnd}</span>
      </>
    );
  }

  const issuesSplit = description.split(' issues in ');
  if (issuesSplit.length === 2) {
    const [beforeIssues, afterIn] = issuesSplit;
    const orSplit = afterIn.split(' logic or ');

    if (orSplit.length === 2) {
      const [middle, afterOr] = orSplit;
      return (
        <>
          <span className="block">{beforeIssues} issues</span>
          <span className="block">in {middle} logic</span>
          <span className="block">or {afterOr}</span>
        </>
      );
    }
  }

  const getAccessIdx = description.indexOf(' get access to ');
  if (getAccessIdx !== -1) {
    const afterTo = description.slice(getAccessIdx + ' get access to '.length);
    const platformSplit = afterTo.split(' platform and ');

    if (platformSplit.length === 2) {
      const [middle, afterAnd] = platformSplit;
      return (
        <>
          <span className="block">{description.slice(0, getAccessIdx)} get access</span>
          <span className="block">to {middle} platform</span>
          <span className="block">and {afterAnd}</span>
        </>
      );
    }

    return (
      <>
        <span className="block">{description.slice(0, getAccessIdx)} get access</span>
        <span className="block">to {afterTo}</span>
      </>
    );
  }

  return description;
}

function MobileHowStepTile({
  step,
  isActive,
  onSelect,
  /** На мобилке шаги — табы: клик только меняет превью, без перехода по `titleHref`. */
  titleAsTabOnly = false,
}: {
  step: HowStep;
  isActive: boolean;
  onSelect: () => void;
  titleAsTabOnly?: boolean;
}) {
  const titleHref = titleAsTabOnly ? undefined : step.titleHref;
  const cardFocusable = !titleHref;
  const mobileHowTitleActive = renderHowStepTitle(step);
  const mobileHowTitleInactive = renderHowStepTitle(step, { accentClassName: 'text-inherit' });

  return (
    <div
      role={cardFocusable ? 'button' : undefined}
      tabIndex={cardFocusable ? 0 : undefined}
      onClick={onSelect}
      onKeyDown={
        cardFocusable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect();
              }
            }
          : undefined
      }
      className={cn(
        'flex min-h-[83px] min-w-0 flex-1 cursor-pointer flex-col items-stretch gap-[12px] p-2 transition-colors duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]',
        isActive ? 'rounded-[2px] bg-[#1D1C1D]' : 'rounded-[0.613px_0.613px_0_0] bg-[#0F0F0F]',
      )}
      aria-pressed={cardFocusable ? isActive : undefined}
    >
      {isActive ? (
        <p
          className={cn(
            'min-w-0 max-w-full break-words font-tt-hoves-trial text-[13.965px] font-medium not-italic leading-[120%] tracking-[-0.279px] [leading-trim:both] [text-edge:cap]',
            'text-[color:var(--brand-text-icon,#FFF)]',
          )}
        >
          {titleHref ? (
            <a
              href={titleHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className={cn(howTitleLinkClass, 'block min-w-0 max-w-full break-words')}
            >
              {mobileHowTitleActive}
            </a>
          ) : (
            mobileHowTitleActive
          )}
        </p>
      ) : (
        <p
          className={cn(
            'min-w-0 max-w-full break-words font-tt-hoves-trial text-[13.965px] font-medium not-italic leading-[120%] tracking-[-0.279px] [leading-trim:both] [text-edge:cap]',
            'text-[var(--bb-how-inactive)]',
          )}
        >
          {titleHref ? (
            <a
              href={titleHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className={cn(howTitleLinkClass, 'block min-w-0 max-w-full break-words')}
            >
              {mobileHowTitleInactive}
            </a>
          ) : (
            mobileHowTitleInactive
          )}
        </p>
      )}
      <p
        className={cn(
          'min-w-0 max-w-full break-words font-tt-hoves-trial text-[9.31px] font-normal not-italic leading-[11.638px] tracking-[-0.186px] text-[#FFF] [leading-trim:both] [text-edge:cap]',
          !isActive && 'opacity-10',
        )}
      >
        {renderMobileHowDescription(step.description)}
      </p>
    </div>
  );
}

export function BugBountyWelcome({
  onRegister,
  participateCtaLabel = 'Sign up',
  participateDisabled = false,
  onRules,
  onLogin,
}: Props) {
  const theme = useBugBountyProductTheme();
  const { platformChromeActive } = useBugBountyPlatformChrome();
  const [mobileHowStep, setMobileHowStep] = useState(0);
  const [rewardsCarouselApi, setRewardsCarouselApi] = useState<CarouselApi | undefined>();
  const [rewardsSlideIndex, setRewardsSlideIndex] = useState(0);
  const mobileHowPreview = useMemo(
    () =>
      [
        { src: theme.assets.desktopHowMockup, alt: theme.howRegisterImageAlt },
        { src: theme.assets.howMockupReportBags, alt: 'Bug documentation: report and attachments' },
      ] as const,
    [theme.assets.desktopHowMockup, theme.assets.howMockupReportBags, theme.howRegisterImageAlt],
  );
  const isZiplime = theme.slug.trim().toLowerCase() === BUG_BOUNTY_ZIPLIME_SLUG;
  /** Высота слота планета+мокап (тот же `aspect-ratio`, что у блока). */
  const mobilePlanetSlotHeightCalc = `(min(${MOBILE_PLANET_BG_W_PX}px, calc(100% - 24px)) * ${MOBILE_PLANET_BG_H_PX} / ${MOBILE_PLANET_BG_W_PX})`;

  const mobileOpenAppTopPx = isZiplime
    ? MOBILE_H2_TOP_PX + MOBILE_H2_HEIGHT_PX + MOBILE_OPEN_APP_AFTER_MOCKUP_GAP_PX
    : 0;

  const mobileOpenAppTop = `calc(${mobileOpenAppTopPx}px + env(safe-area-inset-top, 0px))`;

  const mobileHowItWorksTopPx = isZiplime
    ? mobileOpenAppTopPx + MOBILE_OPEN_APP_BTN_HEIGHT_PX + MOBILE_HOW_IT_WORKS_AFTER_OPEN_BTN_PX
    : 0;

  const mobileHowItWorksTop = isZiplime
    ? `calc(${mobileHowItWorksTopPx}px + env(safe-area-inset-top, 0px))`
    : `calc(${MOBILE_MOCKUP_TOP_PX}px + ${mobilePlanetSlotHeightCalc} + ${
        MOBILE_OPEN_APP_AFTER_PLANET_BLOCK_GAP_PX * 2 +
        MOBILE_OPEN_APP_BTN_HEIGHT_PX +
        MOBILE_HOW_IT_WORKS_AFTER_OPEN_BTN_CORE_PLATFORM_PX -
        MOBILE_OPEN_APP_BUTTON_LIFT_PX
      }px + env(safe-area-inset-top, 0px))`;

  const mobileHowStepTilesTopPx = isZiplime
    ? mobileHowItWorksTopPx + MOBILE_HOW_HEADING_HEIGHT_PX + MOBILE_HOW_STEP_TILES_AFTER_HEADING_PX
    : 0;

  const mobileHowStepTilesTop = isZiplime
    ? `calc(${mobileHowStepTilesTopPx}px + env(safe-area-inset-top, 0px))`
    : `calc(${MOBILE_MOCKUP_TOP_PX}px + ${mobilePlanetSlotHeightCalc} + ${
        MOBILE_OPEN_APP_AFTER_PLANET_BLOCK_GAP_PX * 2 +
        MOBILE_OPEN_APP_BTN_HEIGHT_PX +
        MOBILE_HOW_IT_WORKS_AFTER_OPEN_BTN_CORE_PLATFORM_PX +
        MOBILE_HOW_HEADING_HEIGHT_PX +
        MOBILE_HOW_STEP_TILES_AFTER_HEADING_PX -
        MOBILE_OPEN_APP_BUTTON_LIFT_PX
      }px + env(safe-area-inset-top, 0px))`;
  const mobileHowStepsPair = [theme.howSteps[0], theme.howSteps[1]] as const;
  const mobileWelcomeMinHeight = `max(100dvh, ${isZiplime ? MOBILE_WELCOME_MIN_HEIGHT_ZIPLIME_PX : MOBILE_WELCOME_MIN_HEIGHT_PX}px)`;
  const mobileWelcomeBottomReserve = platformChromeActive
    ? 'max(24px, env(safe-area-inset-bottom, 0px))'
    : MOBILE_WELCOME_TAB_BAR_RESERVE;
  const mobileRewardsCarousel = theme.mobileRewardsCarousel;
  const mobileRewardsCardImages = useMemo(
    () =>
      [
        theme.assets.mobileRewardsTokens,
        theme.assets.mobileRewardsTradeIdBb,
        theme.assets.mobileRewardsWorkFinamx,
      ] as const,
    [
      theme.assets.mobileRewardsTokens,
      theme.assets.mobileRewardsTradeIdBb,
      theme.assets.mobileRewardsWorkFinamx,
    ],
  );
  useEffect(() => {
    if (!rewardsCarouselApi) {
      return;
    }
    const onSelect = () => {
      setRewardsSlideIndex(rewardsCarouselApi.selectedScrollSnap());
    };
    rewardsCarouselApi.on('select', onSelect);
    onSelect();
    return () => {
      rewardsCarouselApi.off('select', onSelect);
    };
  }, [rewardsCarouselApi]);

  return (
    <div
      /**
       * Мобилка: `fixed inset-0` + внутренний `overflow-y-auto` с `WebkitOverflowScrolling: touch`
       * и `overscrollBehavior: contain` — те же приёмы, что у `BugBountyLeaderboard`. Без этого
       * скролл идёт по body, у которого в `globals.css` `overscroll-behavior: none`, и iOS-«резинка»
       * на низу экрана выключена. На md+ оставляем обычный поток (`md:static md:min-h-screen`).
       */
      className={cn(
        'relative flex w-full min-w-0 flex-col bg-black text-white md:static md:min-h-screen',
        'max-md:fixed max-md:left-0 max-md:right-0 max-md:bottom-0 max-md:overflow-y-auto',
        platformChromeActive ? bugBountyMobileGuestScrollTopClass : 'max-md:top-0',
      )}
      style={{ WebkitOverflowScrolling: 'touch', overscrollBehavior: 'contain' }}
    >
      <BugBountyWelcomeDesktop
        onRegister={onRegister}
        participateCtaLabel={participateCtaLabel}
        participateDisabled={participateDisabled}
        onRules={onRules}
        onLogin={onLogin}
      />
      <div className="relative bg-black pb-0 md:hidden" style={{ minHeight: mobileWelcomeMinHeight }}>
        <HeroDotTexture className="h-[420px] md:h-[560px]" />
        <div
          className="pointer-events-none absolute inset-0 z-[10]"
          style={{
            minHeight: mobileWelcomeMinHeight,
            transform: platformChromeActive
              ? `translateY(-${bugBountyMobileHeroCollabShiftPx}px)`
              : undefined,
          }}
        >
          {!platformChromeActive ? (
            <img
              src={theme.brandMainLogoSrc}
              alt={theme.brandMainLogoAlt}
              width={134.115}
              height={18.68}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="pointer-events-none absolute object-contain"
              style={{
                top: 'calc(26.6px + env(safe-area-inset-top, 0px))',
                left: 'calc(26px + env(safe-area-inset-left, 0px))',
                width: 134.115,
                height: 18.68,
              }}
            />
          ) : null}

          {!platformChromeActive ? (
            <button
              type="button"
              onClick={onLogin}
              className="pointer-events-auto absolute inline-flex h-[42px] items-center justify-center gap-[var(--Spacing-spacing-0,0)] rounded-[2px] border-0 bb-btn-gradient px-3 py-[6px] font-tt-hoves-trial text-sm font-medium uppercase leading-none tracking-[-0.2px] text-[var(--bb-btn-text)] backdrop-blur-[12px] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)] enabled:hover:opacity-95"
              style={{
                top: 'calc(16px + env(safe-area-inset-top, 0px))',
                right: 'calc(26px + env(safe-area-inset-right, 0px))',
              }}
            >
              Log in
            </button>
          ) : null}

          <h1
            className="pointer-events-none absolute inset-x-0 mx-auto w-full min-w-0 max-w-[min(336px,100%-52px)] text-balance px-4 text-center font-tt-hoves-trial text-[27.93px] font-medium uppercase not-italic leading-[100%]"
            style={{ top: 'calc(152px + env(safe-area-inset-top, 0px))' }}
          >
            <span className="text-[#FFF]">{theme.heroTitleLine.before}</span>
            <span className="text-[var(--bb-hero-accent)]">{theme.heroTitleLine.accent}</span>
          </h1>

          <div
            className="pointer-events-none absolute left-1/2 w-[336.027px] max-w-[calc(100%-32px)] -translate-x-1/2"
            style={{ top: 'calc(260px + env(safe-area-inset-top, 0px))' }}
          >
            <img
              src={theme.assets.desktopPixelRow}
              alt=""
              width={336.027}
              height={53.728}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="block h-[53.728px] w-full max-w-[336.027px] object-contain"
            />
          </div>

          <div
            className="pointer-events-none absolute left-1/2 w-[362.165px] max-w-[calc(100%-24px)] -translate-x-1/2"
            style={{ top: 'calc(306px + env(safe-area-inset-top, 0px))' }}
          >
            <img
              src={MOBILE_CORE_PLATFORM_SPACESHIP_SRC}
              alt=""
              width={362.165}
              height={146.591}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="block h-[146.591px] w-full max-w-[362.165px] object-contain"
            />
          </div>

          <div
            className="pointer-events-none absolute left-1/2 -translate-x-1/2"
            style={{ top: 'calc(409px + env(safe-area-inset-top, 0px))' }}
          >
            <button
              type="button"
              onClick={onRegister}
              disabled={participateDisabled}
              className="pointer-events-auto flex h-[42px] min-w-[126px] items-center justify-center gap-[var(--Spacing-spacing-0,0)] rounded-[2px] border-0 bb-btn-gradient px-[13.965px] py-[6.983px] text-center font-tt-hoves-trial text-[13.965px] font-medium uppercase not-italic leading-[18.62px] tracking-[-0.233px] text-[var(--bb-btn-text)] backdrop-blur-[12px] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)] enabled:hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {participateCtaLabel}
            </button>
          </div>

          <h2
            className="pointer-events-none absolute left-1/2 mx-0 h-[34.913px] w-[457.358px] max-w-[min(457.358px,calc(100%-32px))] -translate-x-1/2 text-center font-tt-hoves-trial text-[23.275px] font-medium uppercase not-italic leading-[100%]"
            style={{ top: 'calc(502px + env(safe-area-inset-top, 0px))' }}
          >
            <span className="text-[#FFF]">Test </span>
            <span className="text-[var(--Logo)]">{theme.shortLabel}</span>
          </h2>

          {!isZiplime ? (
            <div
              className="pointer-events-none absolute left-1/2 isolate z-0 flex w-[min(524px,calc(100%-24px))] max-w-[524px] -translate-x-1/2 flex-col items-center"
              style={{ top: 'calc(537px + env(safe-area-inset-top, 0px))' }}
            >
              <div className="relative z-0 w-full overflow-visible [aspect-ratio:524/268]">
                {/** Гориз. обрез только здесь: у родителя `overflow-x-hidden` ломает верх планеты (y→auto). */}
                <div
                  className="pointer-events-none absolute left-0 right-0 z-0 overflow-x-hidden"
                  style={{
                    top: `-${MOBILE_PLANET_BG_NUDGE_UP_PX}px`,
                    height: `calc(100% + ${MOBILE_PLANET_BG_NUDGE_UP_PX}px)`,
                  }}
                >
                  <img
                    src={theme.assets.mobilePlanetBackground}
                    alt=""
                    width={MOBILE_PLANET_BG_W_PX}
                    height={MOBILE_PLANET_BG_H_PX}
                    decoding="async"
                    className="pointer-events-none absolute inset-0 z-0 h-full w-full object-contain object-top"
                    style={{ transform: `translateX(${MOBILE_PLANET_BG_SHIFT_RIGHT_PX}px)` }}
                  />
                </div>
                {/** Мокап по центру слота (`contain` + zoom). `z-0` — кнопка с `z-50` рисуется поверх при отрицательном margin. */}
                <div className="pointer-events-none absolute inset-0 z-0 flex h-full w-full items-center justify-center">
                  <div className="relative mx-auto flex h-full w-full max-w-full shrink-0 items-center justify-center overflow-hidden">
                    {/** Тот же ассет, что `BugBountyWelcomeDesktopProduct` (`desktopProductMockup`), кадр как на ПК. */}
                    <img
                      src={theme.assets.desktopProductMockup}
                      alt=""
                      width={414.299}
                      height={162.926}
                      decoding="async"
                      className="pointer-events-none block h-full w-full max-h-full max-w-full origin-center object-contain object-center"
                      style={{ transform: `scale(${MOBILE_PRODUCT_MOCKUP_CONTAIN_ZOOM})` }}
                    />
                  </div>
                </div>
              </div>
              <a
                href={theme.testProduct.ctaHref ?? theme.appUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pointer-events-auto relative z-50 flex h-[42px] min-w-[148px] shrink-0 items-center justify-center gap-[var(--Spacing-spacing-0,0)] rounded-[2px] border-0 bb-btn-gradient px-[13.965px] py-[6px] text-center font-tt-hoves-trial text-[13.965px] font-medium uppercase not-italic leading-[18.62px] tracking-[-0.233px] text-[var(--bb-btn-text)] backdrop-blur-[12px] transition-opacity whitespace-nowrap hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]"
                style={{
                  marginTop: `${
                    MOBILE_OPEN_APP_AFTER_PLANET_BLOCK_GAP_PX * 2 -
                    MOBILE_OPEN_APP_BUTTON_LIFT_PX
                  }px`,
                }}
              >
                {theme.testProduct.ctaLabel}
              </a>
            </div>
          ) : null}

          {isZiplime ? (
            <a
              href={theme.appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-events-auto absolute left-1/2 flex h-[42px] min-w-[148px] -translate-x-1/2 items-center justify-center gap-[var(--Spacing-spacing-0,0)] rounded-[2px] border-0 bb-btn-gradient px-[13.965px] py-[6px] text-center font-tt-hoves-trial text-[13.965px] font-medium uppercase not-italic leading-[18.62px] tracking-[-0.233px] text-[var(--bb-btn-text)] backdrop-blur-[12px] transition-opacity whitespace-nowrap hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]"
              style={{ top: mobileOpenAppTop }}
            >
              {theme.testProduct.ctaLabel}
            </a>
          ) : null}

          <h2
            className="pointer-events-none absolute left-1/2 h-[34.913px] w-[457.358px] max-w-[min(457.358px,calc(100%-32px))] -translate-x-1/2 text-center font-tt-hoves-trial text-[23.275px] font-medium uppercase not-italic leading-[100%] text-[#FFF]"
            style={{ top: mobileHowItWorksTop }}
          >
            How it works
          </h2>

          <div
            className="pointer-events-auto absolute z-[11] flex flex-col"
            style={{
              top: mobileHowStepTilesTop,
              left: `calc(${MOBILE_HOW_STEP_LEFT_INSET_PX}px + env(safe-area-inset-left, 0px))`,
              right: `calc(${MOBILE_HOW_STEP_LEFT_INSET_PX}px + env(safe-area-inset-right, 0px))`,
              paddingBottom: mobileWelcomeBottomReserve,
            }}
          >
            <div
              className="flex min-w-0 flex-row items-stretch"
              style={{ gap: `${MOBILE_HOW_STEP_GAP_PX}px` }}
            >
              <MobileHowStepTile
                step={mobileHowStepsPair[0]}
                isActive={mobileHowStep === 0}
                onSelect={() => setMobileHowStep(0)}
                titleAsTabOnly
              />
              <MobileHowStepTile
                step={mobileHowStepsPair[1]}
                isActive={mobileHowStep === 1}
                onSelect={() => setMobileHowStep(1)}
                titleAsTabOnly
              />
            </div>
            <div className="pointer-events-none mt-[10px] flex w-full min-w-0 justify-center">
              <img
                key={mobileHowStep}
                src={mobileHowPreview[mobileHowStep].src}
                alt={mobileHowPreview[mobileHowStep].alt}
                width={410}
                height={256}
                loading="lazy"
                decoding="async"
                className="block h-auto w-[410px] max-w-full shrink-0 object-cover [aspect-ratio:205/128]"
              />
            </div>
            <div className="relative w-full min-w-0" style={mobileRewardsReceiveAwardsWrapStyle}>
              <p className="pointer-events-none relative z-[1] mt-[109px] w-full min-w-0 text-center font-tt-hoves-trial text-[23.275px] font-medium uppercase not-italic leading-[100%] text-[#FFF] [text-edge:cap] [leading-trim:both]">
                earn rewards
              </p>
              {/** Карусель наград (моб.): Embla + точки как в выборе роли онбординга. */}
              <div
                className="relative z-[1] mt-0 w-full min-w-0"
                style={{ marginTop: `${MOBILE_REWARDS_AFTER_HEADING_PX}px` }}
              >
                <Carousel
                  setApi={setRewardsCarouselApi}
                  opts={{ align: 'start', loop: false, dragFree: false }}
                  className="w-full min-w-0"
                >
                  <CarouselContent
                    viewportClassName="pr-6 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    className="-ml-0"
                    style={{ gap: `${MOBILE_REWARDS_CARD_GAP_PX}px` }}
                  >
                    {[0, 1, 2].map((index) => (
                      <CarouselItem
                        key={index}
                        className="min-w-0 shrink-0 grow-0 basis-[298px] !pl-0"
                      >
                        <div
                          className="flex shrink-0 flex-col items-stretch rounded-[2px] bg-[#1D1C1D] pt-5 px-4 pb-5"
                          style={{
                            width: MOBILE_REWARDS_CARD_W,
                            minHeight: MOBILE_REWARDS_CARD_H,
                            height: 'auto',
                          }}
                        >
                          <div
                            className="flex min-w-0 shrink-0 flex-col justify-start gap-1"
                            style={{ minHeight: `${MOBILE_REWARDS_CARD_HEADER_BLOCK_MIN_HEIGHT_PX}px` }}
                          >
                            <p
                              className="m-0 min-w-0 text-pretty"
                              style={mobileRewardsCardTitleStyle}
                            >
                              {renderMobileRewardsCardTitle(mobileRewardsCarousel.cardTitles[index])}
                            </p>
                            <p
                              className="m-0 min-w-0 text-pretty"
                              style={mobileRewardsCardSubtitleStyle}
                            >
                              {mobileRewardsCarousel.cardSubtitles[index]}
                            </p>
                          </div>
                          <div
                            className="shrink-0"
                            style={{ marginTop: `${MOBILE_REWARDS_IMAGE_AFTER_SUBTITLE_PX}px` }}
                          >
                            <img
                              src={mobileRewardsCardImages[index]}
                              alt=""
                              decoding="async"
                              loading="lazy"
                              width={MOBILE_REWARDS_IMAGE_W}
                              height={MOBILE_REWARDS_IMAGE_H}
                              className="block shrink-0 rounded-[2px] object-cover"
                              style={{
                                width: MOBILE_REWARDS_IMAGE_W,
                                height: MOBILE_REWARDS_IMAGE_H,
                                flexShrink: 0,
                              }}
                            />
                          </div>
                          <ul
                            className="m-0 flex list-none flex-col gap-3 p-0"
                            style={{
                              marginTop: `${MOBILE_REWARDS_CARD_BULLETS_AFTER_IMAGE_PX}px`,
                            }}
                          >
                            {mobileRewardsCarousel.cardBullets[index].map((line) => (
                              <li key={line} className="flex gap-2">
                                <Check
                                  className="mt-[4px] size-[15px] shrink-0 text-white"
                                  strokeWidth={2}
                                  aria-hidden
                                />
                                <span
                                  className="min-w-0 flex-1 text-pretty"
                                  style={mobileRewardsCardBulletLineStyle}
                                >
                                  {renderMobileRewardsBulletLine(line)}
                                </span>
                              </li>
                            ))}
                          </ul>
                          {index === 1 ? (
                            <p
                              className="m-0 min-w-0 text-pretty"
                              style={{
                                ...mobileRewardsCardFootnoteStyle,
                                marginTop: `${MOBILE_REWARDS_CARD_SECOND_FOOTNOTE_AFTER_BULLETS_PX}px`,
                              }}
                            >
                              {renderMobileRewardsCardFootnote(mobileRewardsCarousel.secondCardFootnote)}
                            </p>
                          ) : null}
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                </Carousel>
              <div
                className="flex w-full min-w-0 shrink-0 justify-center px-1"
                style={{ marginTop: `${MOBILE_REWARDS_INDICATORS_AFTER_CAROUSEL_PX}px` }}
              >
                <div style={mobileRewardsIndicatorsTrayStyle}>
                  {Array.from({ length: MOBILE_REWARDS_SLIDE_COUNT }, (_, index) => (
                    <button
                      key={index}
                      type="button"
                      aria-label={`Reward card ${index + 1}`}
                      className="inline-flex shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]"
                      onClick={() => rewardsCarouselApi?.scrollTo(index)}
                    >
                      {index === rewardsSlideIndex ? (
                        <MobileRewardsCarouselSelectedIndicator />
                      ) : (
                        <MobileRewardsCarouselUnselectedIndicator />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            </div>
            <div
              className="relative z-0 w-full min-w-0"
              style={{ marginTop: `${MOBILE_READY_TO_PARTICIPATE_AFTER_REWARDS_PX}px` }}
            >
              <div className="relative w-full min-w-0" style={mobileReadyToParticipateOuterStyle}>
                <div
                  aria-hidden
                  style={mobileReadyToParticipateBgLayerStyle(theme.assets.mobileReadyToParticipate)}
                />
                <div className="relative z-[1] w-full min-w-0">
                  <p className="pointer-events-none mx-auto min-w-0 max-w-[458px] font-tt-hoves-trial text-pretty" style={mobileBenefitsReadyLineStyle}>
                    Ready to participate?
                  </p>
                  <p
                    className="pointer-events-none mx-auto min-w-0 font-tt-hoves-trial text-pretty"
                    style={{
                      ...mobileBenefitsRegisterBlurbStyle,
                      marginTop: `${MOBILE_BENEFITS_READY_TO_SUBLINE_PX}px`,
                    }}
                  >
                    Sign up and submit your first report for {theme.shortLabel}.
                  </p>
                  <div
                    className="pointer-events-auto mx-auto flex w-full justify-center"
                    style={{ marginTop: `${MOBILE_BENEFITS_BLURB_TO_START_BTN_PX}px` }}
                  >
                    <button
                      type="button"
                      onClick={onRegister}
                      disabled={participateDisabled}
                      className="flex h-[42px] min-w-[126px] items-center justify-center gap-[var(--Spacing-spacing-0,0)] rounded-[2px] border-0 bb-btn-gradient px-[13.965px] py-[6.983px] text-center font-tt-hoves-trial text-[13.965px] font-medium uppercase not-italic leading-[18.62px] tracking-[-0.233px] text-[var(--bb-btn-text)] backdrop-blur-[12px] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)] enabled:hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {participateCtaLabel}
                    </button>
                  </div>
                </div>
              </div>
              {/** Ленту принятых отчётов и FAQ оставляем, но поднимаем сразу после CTA-блока. */}
                <div
                  className="pointer-events-none box-border min-w-0 shrink-0"
                  style={{
                    marginLeft: `calc(-1 * (${MOBILE_HOW_STEP_LEFT_INSET_PX}px + env(safe-area-inset-left, 0px)))`,
                    width: `calc(100% + 2 * ${MOBILE_HOW_STEP_LEFT_INSET_PX}px + env(safe-area-inset-left, 0px) + env(safe-area-inset-right, 0px))`,
                  }}
                >
                  <p
                    className="pointer-events-none mx-auto w-full min-w-0 max-w-[458px] text-pretty text-center"
                    style={{
                      ...mobileBenefitsSentBugsHeadingStyle,
                      marginTop: `${MOBILE_BENEFITS_START_BTN_TO_FEED_TITLE_PX}px`,
                    }}
                  >
                    Bugs submitted right now
                  </p>
                  <BugBountyWelcomeMobileAcceptedRow />
                  <BugBountyWelcomeMobileFaq />
                  <BugBountyMobilePlatformFooter />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}
