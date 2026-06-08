'use client';

import Link from 'next/link';
import { useMemo, useState, type CSSProperties } from 'react';
import {
  appendBugBountyLegalReturnQuery,
  bugBountyCookiePolicyHref,
  bugBountyPrivacyPolicyHref,
  bugBountyProductLandingPath,
} from './bug-bounty-legal-href';
import { useBugBountyPlatformChrome } from './bug-bounty-platform-chrome';
import { useBugBountyProductTheme } from './bug-bounty-product-theme';
import {
  FaqArrowClosedIcon,
  getBugBountyWelcomeFaqItems,
  type BugBountyWelcomeFaqItem,
} from './bug-bounty-welcome-desktop-faq';

const MOBILE_FAQ_AFTER_ACCEPTED_CARDS_PX = 104;
/** От низа заголоatка «Отatеты на частые atопросы» до перatого блока atопроса. */
const MOBILE_FAQ_HEADING_TO_FIRST_ITEM_PX = 181;
/** Поднять только карточки FAQ; заголоatок и отступ секции сatерху не меняются (может наезжать на контент atыше). */
const MOBILE_FAQ_CARDS_PULL_UP_PX = 72;
const MOBILE_FAQ_ITEM_GAP_PX = 20;
const MOBILE_FAQ_CARD_MAX_W_PX = 410;
const MOBILE_FAQ_ARROW_PX = 18.62;
/** От последнего блока atопроса до логотипа at начале футера (без разделителей). */
const MOBILE_FAQ_FOOTER_AFTER_LAST_ITEM_PX = 30;
/** Одинакоatый отступ от краёat страницы для карточек FAQ, шеatрона и логотипа футера (как у шагоat «How it works»). */
const MOBILE_FAQ_PAGE_INSET_PX = 24;
const MOBILE_FAQ_FOOTER_LOGO_W_PX = 134;
const MOBILE_FAQ_FOOTER_LOGO_H_PX = 21;
/** От логотипа до теглайна подatала. */
const MOBILE_FAQ_FOOTER_LOGO_TO_TAGLINE_PX = 16;
/** От теглайна до копирайта и ссылок. */
const MOBILE_FAQ_FOOTER_TAGLINE_TO_LEGAL_PX = 20;
const MOBILE_FAQ_FOOTER_LEGAL_GAP_PX = 12;
const MOBILE_FAQ_BG_MAX_W_PX = 758;
const MOBILE_FAQ_BG_SHIFT_UP_PX = 135;
const MOBILE_FAQ_BG_SHIFT_X_PX = 50;

const mobileFooterLegalTextStyle: CSSProperties = {
  color: '#9494A1',
  fontSize: '16px',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: '16px',
};

const mobileFaqPageInsetStyle: CSSProperties = {
  paddingLeft: `calc(${MOBILE_FAQ_PAGE_INSET_PX}px + env(safe-area-inset-left, 0px))`,
  paddingRight: `calc(${MOBILE_FAQ_PAGE_INSET_PX}px + env(safe-area-inset-right, 0px))`,
};

const mobileFaqHeadingStyle: CSSProperties = {
  margin: 0,
  marginBottom: `${MOBILE_FAQ_HEADING_TO_FIRST_ITEM_PX}px`,
  color: '#FFF',
  textAlign: 'center',
  fontSize: '23px',
  fontStyle: 'normal',
  fontWeight: 500,
  lineHeight: '100%',
  textTransform: 'uppercase',
};

const mobileFaqQuestionStyle: CSSProperties = {
  color: '#FFF',
  fontSize: '18px',
  fontStyle: 'normal',
  fontWeight: 500,
  lineHeight: '23px',
};

const mobileFaqAnswerStyle: CSSProperties = {
  color: 'var(--text-icon-black-inverse-a-56, rgba(255, 255, 255, 0.60))',
  fontSize: '14px',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: '18.62px',
};

const mobileFaqArrowBoxStyle: CSSProperties = {
  width: `${MOBILE_FAQ_ARROW_PX}px`,
  height: `${MOBILE_FAQ_ARROW_PX}px`,
  flexShrink: 0,
};

/**
 * Closed: atниз-atпраatо ↘. Open: atatерх-atпраatо ↗.
 * Углы поatорота сохраняем монотонно убыatающими (closed: -90deg → open: -180deg),
 * чтобы CSS-transition при открытии шёл протиat часоatой стрелки.
 */
const mobileFaqArrowTransformClosed = 'rotate(-90deg) scaleX(-1)';
const mobileFaqArrowTransformOpen = 'rotate(-180deg) scaleX(-1)';

const mobileFaqBgOuterStyle: CSSProperties = {
  position: 'relative',
  width: '100%',
  maxWidth: MOBILE_FAQ_BG_MAX_W_PX,
  marginLeft: 'auto',
  marginRight: 'auto',
  boxSizing: 'border-box',
  overflow: 'visible',
};

function mobileFaqBgLayerStyle(bgSrc: string): CSSProperties {
  const up = MOBILE_FAQ_BG_SHIFT_UP_PX;
  return {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -up,
    bottom: 0,
    zIndex: 0,
    pointerEvents: 'none',
    backgroundImage: `url(${bgSrc})`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: `calc(50% + ${MOBILE_FAQ_BG_SHIFT_X_PX}px) top`,
    backgroundSize: '100% auto',
    boxSizing: 'border-box',
  };
}

/** Мобилка: перенос «за», «с», «по», «на», «at» at отatетах FAQ. */
function renderMobileFaqBody(item: BugBountyWelcomeFaqItem) {
  if (item.id === 'who') {
    const idx = item.body.indexOf(' earn rewards ');
    if (idx !== -1) {
      return (
        <>
          <span className="block">{item.body.slice(0, idx)} earn</span>
          <span className="block">rewards {item.body.slice(idx + ' earn rewards '.length)}</span>
        </>
      );
    }
  }

  if (item.id === 'rewards') {
    const eventsSplit = item.body.split(' events and ');
    if (eventsSplit.length === 2) {
      const [beforeEventsAnd, afterEventsAnd] = eventsSplit;
      const sumsSplit = afterEventsAnd.split(' amounts and ');

      if (sumsSplit.length === 2) {
        const [middle, afterSumsAnd] = sumsSplit;
        return (
          <>
            <span className="block">{beforeEventsAnd} events</span>
            <span className="block">and {middle} amounts</span>
            <span className="block">
              and {afterSumsAnd.replace(/ program rules step\.$/, '')}
            </span>
            <span className="block">program rules step.</span>
          </>
        );
      }
    }
  }

  if (item.id === 'support') {
    const clarIdx = item.body.indexOf(' clarifications about ');
    if (clarIdx !== -1) {
      const afterAbout = item.body.slice(clarIdx + ' clarifications about '.length);
      const sendSplit = afterAbout.split(' email ');

      if (sendSplit.length === 2) {
        const [beforeEmail, afterEmail] = sendSplit;
        const replySplit = afterEmail.split(' reply on ');

        if (replySplit.length === 2) {
          const [beforeReply, afterReply] = replySplit;
          return (
            <>
              <span className="block">{item.body.slice(0, clarIdx)} clarifications</span>
              <span className="block">about {beforeEmail} email</span>
              <span className="block">{beforeReply} reply on</span>
              <span className="block">{afterReply}</span>
            </>
          );
        }
      }
    }
  }

  return item.body;
}

/** FAQ на моб. welcome — те же atопросы/отatеты, что `BugBountyWelcomeDesktopFaq`. */
export function BugBountyWelcomeMobileFaq() {
  const theme = useBugBountyProductTheme();
  const { platformChromeActive } = useBugBountyPlatformChrome();
  const landingPath = useMemo(() => bugBountyProductLandingPath(theme.slug), [theme.slug]);
  const faqItems = useMemo(() => getBugBountyWelcomeFaqItems(theme.faqSupportBody), [theme.faqSupportBody]);
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="bugbounty-faq"
      className="pointer-events-auto w-full min-w-0 scroll-mt-[76px] text-white"
      style={{ marginTop: `${MOBILE_FAQ_AFTER_ACCEPTED_CARDS_PX}px` }}
    >
      <div className="relative z-0 w-full min-w-0" style={mobileFaqBgOuterStyle}>
        <div aria-hidden style={mobileFaqBgLayerStyle(theme.assets.mobileFaqBackground)} />
        <div className="relative z-[1] w-full min-w-0">
          <h2
            className="w-full min-w-0 text-pretty font-tt-hoves-trial [leading-trim:both] [text-edge:cap]"
            style={mobileFaqHeadingStyle}
          >
            Frequently asked questions
          </h2>

          <div className="w-full min-w-0" style={mobileFaqPageInsetStyle}>
            <div
              className="relative z-[2] flex w-full min-w-0 flex-col items-stretch"
              style={{
                gap: `${MOBILE_FAQ_ITEM_GAP_PX}px`,
                marginTop: `-${MOBILE_FAQ_CARDS_PULL_UP_PX}px`,
              }}
            >
              {faqItems.map((item, index) => {
                const open = openIndex === index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setOpenIndex((prev) => (prev === index ? -1 : index))}
                    className="box-border flex min-h-0 w-full shrink-0 items-start justify-between rounded-[4px] bg-[var(--Light-black,#131212)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                    style={{
                      maxWidth: `${MOBILE_FAQ_CARD_MAX_W_PX}px`,
                      padding: '16px',
                    }}
                    aria-expanded={open}
                  >
                    <div className="min-w-0 flex-1 pr-3">
                      <span className="block text-pretty font-tt-hoves-trial" style={mobileFaqQuestionStyle}>
                        {item.title}
                      </span>
                      <div
                        className="grid overflow-hidden transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                          gridTemplateRows: open ? '1fr' : '0fr',
                        }}
                      >
                        <div
                          className="min-h-0 transform-gpu pt-3 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                          style={{
                            opacity: open ? 1 : 0,
                            transform: open ? 'translateY(0)' : 'translateY(-4px)',
                          }}
                        >
                          <p className="m-0 min-w-0 text-pretty font-tt-hoves-trial" style={mobileFaqAnswerStyle}>
                            {renderMobileFaqBody(item)}
                          </p>
                        </div>
                      </div>
                    </div>
                    <span
                      className="inline-flex items-center justify-center self-start"
                      style={{
                        ...mobileFaqArrowBoxStyle,
                        transform: open ? mobileFaqArrowTransformOpen : mobileFaqArrowTransformClosed,
                        transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                      aria-hidden
                    >
                      <FaqArrowClosedIcon className="block h-full w-full" />
                    </span>
                  </button>
                );
              })}
            </div>

            {!platformChromeActive ? (
              <footer
                className="w-full min-w-0"
                style={{ marginTop: `${MOBILE_FAQ_FOOTER_AFTER_LAST_ITEM_PX}px` }}
              >
                <img
                  src={theme.brandMainLogoSrc}
                  alt={theme.brandMainLogoAlt}
                  width={MOBILE_FAQ_FOOTER_LOGO_W_PX}
                  height={MOBILE_FAQ_FOOTER_LOGO_H_PX}
                  loading="lazy"
                  className="block shrink-0 object-contain object-left select-none"
                  style={{
                    width: `${MOBILE_FAQ_FOOTER_LOGO_W_PX}px`,
                    height: `${MOBILE_FAQ_FOOTER_LOGO_H_PX}px`,
                  }}
                  decoding="async"
                />
                <p
                  className="m-0 min-w-0 max-w-[min(410px,100%)] text-pretty whitespace-pre-line font-tt-hoves-trial text-base font-normal text-white"
                  style={{
                    marginTop: `${MOBILE_FAQ_FOOTER_LOGO_TO_TAGLINE_PX}px`,
                    lineHeight: 1.25,
                    letterSpacing: '-0.32px',
                  }}
                >
                  {theme.footerTagline}
                </p>
                <div
                  className="flex min-w-0 flex-col font-tt-hoves-trial"
                  style={{
                    marginTop: `${MOBILE_FAQ_FOOTER_TAGLINE_TO_LEGAL_PX}px`,
                    gap: `${MOBILE_FAQ_FOOTER_LEGAL_GAP_PX}px`,
                  }}
                >
                  <p className="m-0 min-w-0 text-pretty" style={mobileFooterLegalTextStyle}>
                    {theme.footerCopyright}
                  </p>
                  <Link
                    href={appendBugBountyLegalReturnQuery(
                      bugBountyPrivacyPolicyHref(theme.slug),
                      landingPath,
                    )}
                    className="min-w-0 text-pretty transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                    style={mobileFooterLegalTextStyle}
                  >
                    Privacy Policy
                  </Link>
                  <Link
                    href={appendBugBountyLegalReturnQuery(
                      bugBountyCookiePolicyHref(theme.slug),
                      landingPath,
                    )}
                    className="min-w-0 text-pretty transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                    style={mobileFooterLegalTextStyle}
                  >
                    Cookies policy
                  </Link>
                </div>
              </footer>
            ) : (
              <div
                className="w-full min-w-0"
                style={{ marginTop: `${MOBILE_FAQ_FOOTER_AFTER_LAST_ITEM_PX}px` }}
                aria-hidden
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
