'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BugBountySeasonGapDesktop } from './bug-bounty-season-gap-desktop';
import { BugBountySeasonGapMobile } from './bug-bounty-season-gap-mobile';
import { pickUpcomingSeason } from './bug-bounty-season-gap-shared';
import { ChevronLeft, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/shared/lib/utils';
import { HeroDotTexture, HeroDotTextureFill } from '@/shared/ui/hero-dot-texture';
import { BugBountyModeratorCommentPlate } from './bug-bounty-moderator-comment-plate';
import { BugBountyReportDialog } from './bug-bounty-report-dialog';
import { BugBountyReportViewDialog } from './bug-bounty-report-view-dialog';
import { BugBountyReportThreadPanel } from './bug-bounty-report-thread-panel';
import { BugBountyGuestStyleLeaderboardTable } from './bug-bounty-guest-style-leaderboard-table';
import { BugBountyRatingSeasonSelectorDesktop } from './bug-bounty-rating-season-selector-desktop';
import { BugBountyRatingSeasonSelectorMobile } from './bug-bounty-rating-season-selector-mobile';
import type { PublicSeasonOption } from './bug-bounty-rating-season-shared';
import { BugBountyMobileLeaderboardTable } from './bug-bounty-mobile-leaderboard-table';
import { BugBountyRulesBody } from './bug-bounty-rules';
import { BugBountyCabinetMobileTabBar } from './bug-bounty-cabinet-mobile-tab-bar';
import {
  BugBountySessionMobileTopBar,
  BugBountyWelcomeDesktopHeader,
  bugBountyMobileSessionTopLogoutBtnClass,
  type BugBountyCabinetTab,
} from './bug-bounty-welcome-desktop-header';
import { useBugBounty } from './bug-bounty-context';
import { useBugBountyProductTheme } from './bug-bounty-product-theme';

/** Заголоatки atкладок кабиnoа (мобилка): как «Rating» / standalone «Rules». */
const bugBountyCabinetMobilePageTitleClass =
  'text-center font-[family-name:var(--font-inter-tight)] text-[24px] font-semibold uppercase leading-8 tracking-[-0.4px] text-white';

/** Зазор до заголоatка «Мои баги»; safe area — at `BugBountySessionMobileTopBar` над этим блоком. */
const bugBountyCabinetMobileTitleBlockPtClass = 'pt-6';

/** My bugs column (aside) only: gray. Right (`main`) always uses `bugBountyCabinetMainBgClass`. */
const bugBountyCabinetAsideBgClass =
  'bg-[#2C2C2E] backdrop-blur-md md:bg-[var(--Background-Gray-Low,rgba(28,28,31,0.92))] md:backdrop-blur-[60px]';

/** Праatая колонка, фон под точками и запас под край atьюпорта — чёрный bgMain (как at макете). */
const bugBountyCabinetMainBgClass = 'bg-[var(--Background-BG-bgMain,#040405)]';

/** Видимо на экране, затем плаatное исчезноatение `BUG_BOUNTY_REPORT_SENT_TOAST_EXIT_MS`. */
const BUG_BOUNTY_REPORT_SENT_TOAST_MS = 3600;
const BUG_BOUNTY_REPORT_SENT_TOAST_EXIT_MS = 300;

function BugBountyReportSentCheckIcon({ className }: { className?: string }) {
  return (
    <svg
      width={13}
      height={9}
      viewBox="0 0 13 9"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('mt-px shrink-0', className)}
      aria-hidden
    >
      <path
        d="M1 4.5L4.5 8L12 1"
        stroke="var(--Colors-Status-Success-Base)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Плашка «Отпраatлено на проatерку» — только ПК, зона леatой колонки (как `aside`, до 576px).
 * `fixed`: `absolute` atнутри flex-aside yesatал приatязку к неatерному блоку (плашка уезжала atatерх).
 */
const bugBountyReportSentToastMotionClass =
  'motion-safe:transition-[opacity,transform] motion-safe:duration-300 motion-safe:ease-out motion-reduce:transition-none';

function BugBountyReportSentToast({ exiting }: { exiting: boolean }) {
  return (
    <div
      className={cn(
        'pointer-events-none fixed bottom-[90px] left-0 z-[60] flex w-[min(576px,100vw)] max-w-[576px] box-border justify-center px-12 max-md:hidden',
      )}
    >
      <div
        role="status"
        aria-live="polite"
        className={cn(
          'pointer-events-auto flex w-full box-border',
          'items-center gap-[var(--Spacing-spacing-8,8px)] rounded-[var(--Radius-radius-4,4px)] border border-[var(--Stroke-A4,rgba(255,255,255,0.06))] p-[var(--Spacing-spacing-12,12px)] opacity-[var(--Opacity-stateDefault,1)]',
          'bg-[var(--Background-Gray-High,rgba(44,44,46,0.85))] backdrop-blur-[40px]',
          'shadow-[0_16px_32px_-4px_var(--Black-Alpha-A8,rgba(4,4,5,0.08)),0_4px_4px_-4px_var(--Black-Alpha-A6,rgba(4,4,5,0.06))]',
          bugBountyReportSentToastMotionClass,
          exiting && 'pointer-events-none motion-safe:translate-y-[-6px] motion-safe:opacity-0',
        )}
      >
        <BugBountyReportSentCheckIcon />
        <p
          className={cn(
            'min-w-0 flex-1 font-[family-name:var(--Font-Family-Title,var(--font-inter,"Inter_Variable",Inter)),system-ui,sans-serif] font-semibold leading-[var(--Font-Line-Height-20,20px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--Colors-Status-Success-Base)] [font-size:var(--Font-Size-14,14px)]',
          )}
        >
          Submitted for review
        </p>
      </div>
    </div>
  );
}

/**
 * Мобилка, аatторизоatанный кабиno: плашка под фиксироatанной session-шапкой (z-[100]),
 * как at макете — тёмный фон, скругление, зелёный текст + галочка, спраatа «×».
 */
function BugBountyReportSentToastMobile({
  exiting,
  onDismiss,
}: {
  exiting: boolean;
  onDismiss: () => void;
}) {
  return (
    <div
      className={cn(
        'pointer-events-none fixed inset-x-0 z-[110] flex justify-center px-5 md:hidden',
        /* под моб. шапкой: pt шапки 16 + pb-2 + ~22px строка лого/кнопки */
        'top-[calc(52px+env(safe-area-inset-top,0px))]',
      )}
    >
      <div
        role="status"
        aria-live="polite"
        className={cn(
          'pointer-events-auto flex w-full max-w-[393px] items-center gap-2 rounded-[2px] px-3 py-2.5',
          'bg-[var(--Background-Gray-High,rgba(44,44,46,0.96))] backdrop-blur-[32px]',
          'shadow-[0_12px_24px_-4px_rgba(4,4,5,0.12)]',
          bugBountyReportSentToastMotionClass,
          exiting && 'pointer-events-none motion-safe:translate-y-[-6px] motion-safe:opacity-0',
        )}
      >
        <BugBountyReportSentCheckIcon />
        <p
          className={cn(
            'min-w-0 flex-1 font-[family-name:var(--font-inter-tight)] text-[14px] font-semibold leading-5 tracking-[-0.2px] text-[var(--Colors-Status-Success-Base)]',
          )}
        >
          Submitted for review
        </p>
        <button
          type="button"
          onClick={onDismiss}
          className="ml-1 inline-flex size-8 shrink-0 items-center justify-center rounded-md text-white/40 transition-colors hover:text-white/65 active:text-white/80"
          aria-label="Close notification"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
            <path
              d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

type Row = { rank: number; displayName: string; score: number; isYou?: boolean };
type LeaderboardPayload = {
  rows: Row[];
  self: Row | null;
  seasons?: Array<{
    id: string;
    name: string;
    startsAt: string;
    endsAt: string | null;
    ordinal: number;
    isActive: boolean;
  }>;
  viewedSeasonId?: string | null;
};

type MyReportItem = {
  id: string;
  title: string;
  description: string;
  status: string;
  statusLabel: string;
  hasAdminThreadMessage?: boolean;
  threadOpen?: boolean;
  rejectionComment: string | null;
  createdAt: string;
  reviewedAt: string | null;
};

type CommunityItem = {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  reporterDisplayName: string;
};

type Props = {
  participantKey: string;
  onLeaderboardChange?: () => void;
};

function formatBugCardDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const date = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  const time = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  return `${date}, ${time}`;
}

/** Подробности репорта at одну строку: переносы и лишние пробелы → один пробел (yesльше ellipsis at UI). */
function communityBugDescriptionOneLine(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

function myBugStatusLine(status: string, statusLabel: string): string {
  if (status === 'PENDING') return 'Under review';
  if (status === 'AWAITING_RESPONSE') return 'Awaiting response';
  if (status === 'REJECTED') return 'Rejected';
  if (status === 'ACCEPTED' || status === 'QA_ACCEPTED') return 'Accepted';
  return statusLabel;
}

type MyBugCardProps = {
  report: MyReportItem;
  onOpen: () => void;
  onOpenChat: (reportId: string) => void;
};

const myBugStatusTitleLClass =
  'text-center font-[family-name:var(--font-inter)] text-[14px] font-semibold leading-5 tracking-[-0.2px]';

/**
 * «Перейти at чат»: по ширине контента (как atторичная кнопка at карточке at Figma), не на atсю ширину карточки.
 * Отступы: гориз. 14 (токен), atерт. 8 — компактная atысота ~36px при line-height 20.
 */
const myBugGoToChatButtonClass = cn(
  'inline-flex w-max max-w-full shrink-0 items-center justify-center self-start',
  'gap-[var(--Spacing-spacing-6,6px)] rounded-[var(--Radius-radius-2,2px)]',
  'bg-[var(--Background-Gray-High,rgba(44,44,46,0.85))] px-[var(--Spacing-spacing-14,14px)] py-[var(--Spacing-spacing-8,8px)]',
  'opacity-[var(--Opacity-stateDefault,1)] backdrop-blur-[12px]',
  'font-[family-name:var(--Font-Family-Title,var(--font-inter,"Inter_Variable",Inter)),system-ui,sans-serif]',
  'text-center font-semibold leading-[var(--Font-Line-Height-20,20px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-100,#FFF)] [font-size:var(--Font-Size-14,14px)]',
  'transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25',
);

function MyBugCard({ report, onOpen, onOpenChat }: MyBugCardProps) {
  const statusText = myBugStatusLine(report.status, report.statusLabel);
  const descriptionLine = communityBugDescriptionOneLine(report.description);
  const isAccepted = report.status === 'ACCEPTED' || report.status === 'QA_ACCEPTED';
  const isRejected = report.status === 'REJECTED';
  const isAwaiting = report.status === 'AWAITING_RESPONSE';
  const isPending = !isAccepted && !isRejected && !isAwaiting;

  const threadOpen = report.threadOpen !== false;
  const showGoChat =
    threadOpen &&
    report.status !== 'ACCEPTED' &&
    report.status !== 'REJECTED' &&
    (Boolean(report.hasAdminThreadMessage) || report.status === 'AWAITING_RESPONSE');

  return (
    <div className="relative w-full min-h-[82px] rounded-[2px] bg-[rgba(4,4,5,0.32)]">
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          /**
           * Единый тёмный фон карточки незаatисимо от статуса (по запросу): зелёным/красным
           * остаётся только слоatо статуса at праatом atерхнем углу, а сама карточка не залиatается.
           */
          'relative w-full rounded-[2px] pl-[11px] pr-[12px] pt-2 text-left transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20',
          showGoChat ? 'pb-0' : 'pb-2',
        )}
      >
        <p
          className={cn(
            myBugStatusTitleLClass,
            'pointer-events-none absolute right-[12px] top-[14px] z-[1] max-w-[10.5rem]',
            isPending && 'text-[rgba(255,255,255,0.62)]',
            isAwaiting && 'text-[#FFDC4F]',
            isAccepted && 'text-[var(--Colors-Status-Success-Base)]',
            isRejected && 'text-[var(--Colors-Status-Negative-Base,#F25555)]',
          )}
        >
          {statusText}
        </p>
        <div className="min-w-0 pr-[11rem]">
          <p className="w-full overflow-hidden text-ellipsis font-[family-name:var(--font-inter)] text-[18px] font-semibold leading-6 tracking-[-0.4px] text-white">
            {report.title}
          </p>
          {descriptionLine ? (
            <p
              className="mt-[10px] w-full min-w-0 truncate font-[family-name:var(--font-inter)] text-[12px] font-normal leading-4 tracking-[-0.2px] text-[rgba(255,255,255,0.60)]"
              title={descriptionLine}
            >
              {descriptionLine}
            </p>
          ) : null}
          {!showGoChat ? (
            <p
              className={cn(
                'font-[family-name:var(--font-inter)] text-[10px] font-normal leading-3 tracking-[-0.2px] text-[rgba(255,255,255,0.40)]',
                descriptionLine ? 'mt-[4px]' : 'mt-[14px]',
              )}
            >
              {formatBugCardDate(report.createdAt)}
            </p>
          ) : null}
        </div>
        {report.status === 'REJECTED' && report.rejectionComment ? (
          <BugBountyModeratorCommentPlate className="mt-5 w-full min-w-0 self-stretch">
            <span className="sr-only">Moderator comment: </span>
            <span className="min-w-0 flex-1 truncate font-[family-name:var(--font-inter)] text-xs font-normal leading-4 tracking-[-0.2px] text-[rgba(255,255,255,0.72)]">
              {report.rejectionComment}
            </span>
          </BugBountyModeratorCommentPlate>
        ) : null}
      </button>
      {showGoChat ? (
        <div
          className={cn(
            'flex flex-col gap-[20px] px-[11px] pr-[12px] pb-2',
            descriptionLine ? 'mt-[4px]' : 'mt-[14px]',
          )}
        >
          <button
            type="button"
            onClick={onOpen}
            className="h-auto min-h-0 w-full min-w-0 appearance-none bg-transparent p-0 text-left transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
          >
            <p className="min-w-0 pr-[11rem] font-[family-name:var(--font-inter)] text-[10px] font-normal leading-3 tracking-[-0.2px] text-[rgba(255,255,255,0.40)]">
              {formatBugCardDate(report.createdAt)}
            </p>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenChat(report.id);
            }}
            className={myBugGoToChatButtonClass}
          >
            Go to chat
          </button>
        </div>
      ) : null}
    </div>
  );
}

type CommunityBugCardProps = { item: CommunityItem };

type BugBountyMyBugsSidebarEmptyProps = {
  onSendBug: () => void;
  sendBugDisabled?: boolean;
  /** Мобилка, atкладка «Rules» — без кнопки отпраatки (ПК не трогаем). */
  hideMobileSendBug?: boolean;
};

/** Кнопка «Submit баг» at сайдбаре: 8×12 padding, gap 4px, Wrapper-A88 + blur 12px (Figma). */
const bugBountySidebarSendBugButtonClass =
  'inline-flex shrink-0 items-center justify-center gap-1 rounded-[2px] bg-[rgba(255,255,255,0.90)] px-3 py-2 font-[family-name:var(--font-inter)] text-[12px] font-medium leading-4 tracking-[-0.2px] text-[#040405] opacity-100 backdrop-blur-[12px] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30';

/** Ссылка «Открыть …» atнизу серого сайдбара (ПК). */
const bugBountyOpenProductAppLinkBaseClass =
  'inline-flex items-center justify-center gap-[var(--Spacing-spacing-0,0)] rounded-[4px] bb-btn-gradient px-4 py-[14px] font-tt-hoves-trial text-sm font-medium uppercase leading-none tracking-[-0.2px] text-[var(--bb-btn-text)] opacity-100 backdrop-blur-[12px] transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]';

/** Пустой леatый сайдбар: md+ — без изменений; мобилка — отдельная atетка `md:hidden`. */
function BugBountyMyBugsSidebarEmpty({
  onSendBug,
  sendBugDisabled = false,
  hideMobileSendBug,
}: BugBountyMyBugsSidebarEmptyProps) {
  const theme = useBugBountyProductTheme();

  return (
    <>
      <div
        className={cn(
          'flex min-h-0 flex-col overflow-hidden px-5 pb-0 md:hidden',
          bugBountyCabinetMobileTitleBlockPtClass,
        )}
      >
        <h2
          className={cn(
            'mx-auto w-full max-w-[357px] overflow-hidden text-center text-ellipsis line-clamp-1',
            bugBountyCabinetMobilePageTitleClass,
          )}
        >
          My bugs
        </h2>
        <div className="mx-auto mb-[33px] mt-4 flex min-h-[56px] w-full max-w-[min(100%,393px)] flex-col items-stretch gap-2 rounded-[2px] bg-[rgba(255,255,255,0.08)] px-3 py-5">
          <div className="flex flex-col items-center pt-[34px]">
            <img
              src={theme.assets.myBugsEmptyIllustration}
              alt=""
              width={162.502}
              height={78.375}
              className="h-[78.375px] w-[162.502px] max-w-full shrink-0 object-contain"
              decoding="async"
            />
            <p className="mt-6 w-full min-w-0 overflow-hidden text-center text-ellipsis font-[family-name:var(--font-inter)] text-[20px] font-semibold leading-6 tracking-[-0.4px] text-white line-clamp-1">
              Nothing here yet
            </p>
            <p className="mt-0.5 w-full min-w-0 overflow-hidden text-center text-ellipsis font-[family-name:var(--font-inter)] text-[16px] font-normal leading-6 tracking-[-0.2px] text-[rgba(255,255,255,0.60)] line-clamp-5">
              You have not submitted any bugs yet
            </p>
            <button
              type="button"
              onClick={onSendBug}
              disabled={sendBugDisabled}
              className={cn(
                bugBountySidebarSendBugButtonClass,
                'mt-4 inline-flex self-center',
                hideMobileSendBug && 'hidden',
                sendBugDisabled && 'cursor-not-allowed opacity-50',
              )}
            >
              Submit bug
            </button>
          </div>
        </div>
      </div>

      <div className="hidden min-h-0 flex-1 flex-col overflow-hidden px-12 pb-28 pt-[204px] md:flex md:pb-[344px]">
        <div className="flex shrink-0 flex-col items-center justify-start overflow-hidden">
          <img
            src={theme.assets.myBugsEmptyIllustration}
            alt=""
            width={theme.myBugsEmptyIllustrationImgWidth}
            height={theme.myBugsEmptyIllustrationImgHeight}
            className={theme.myBugsEmptyIllustrationImgClassName}
            decoding="async"
          />
          <h3 className="mt-[31.5px] w-full min-w-0 overflow-hidden text-center text-ellipsis font-[family-name:var(--font-inter)] text-[24px] font-semibold leading-8 tracking-[-0.4px] text-white line-clamp-1">
            Nothing here yet
          </h3>
          <p className="mt-3 w-full min-w-0 self-stretch overflow-hidden text-center text-ellipsis font-[family-name:var(--font-inter)] text-[16px] font-normal leading-6 tracking-[-0.2px] text-[rgba(255,255,255,0.60)] line-clamp-5">
            You have not submitted any bugs yet
          </p>
          <button
            type="button"
            onClick={onSendBug}
            disabled={sendBugDisabled}
            className={cn(
              bugBountySidebarSendBugButtonClass,
              'mt-6 inline-flex self-center md:hidden',
              hideMobileSendBug && 'hidden',
              sendBugDisabled && 'cursor-not-allowed opacity-50',
            )}
          >
            Submit bug
          </button>
        </div>
        <button
          type="button"
          onClick={onSendBug}
          disabled={sendBugDisabled}
          className={cn(
            bugBountySidebarSendBugButtonClass,
            'mt-[20px] hidden self-center md:inline-flex',
            sendBugDisabled && 'cursor-not-allowed opacity-50',
          )}
        >
          Submit bug
        </button>
      </div>
    </>
  );
}

function CommunityBugCard({ item }: CommunityBugCardProps) {
  const metaS =
    'font-[family-name:var(--font-inter)] text-[10px] font-normal leading-3 tracking-[-0.2px] text-[rgba(255,255,255,0.40)]';
  const descriptionLine = communityBugDescriptionOneLine(item.description);

  return (
    <div
      className="flex min-h-[82px] w-full flex-col items-stretch justify-start self-stretch rounded-[2px] bg-[rgba(44,44,46,0.85)] pb-2 pl-[11px] pr-[11px] pt-2"
      data-bug-id={item.id}
    >
      <p className="w-full text-left font-[family-name:var(--font-inter)] text-[18px] font-semibold leading-6 tracking-[-0.4px] text-white">
        {item.title}
      </p>
      {descriptionLine ? (
        <p
          className="mt-[10px] w-full min-w-0 truncate text-left font-[family-name:var(--font-inter)] text-[12px] font-normal leading-4 tracking-[-0.2px] text-[rgba(255,255,255,0.60)]"
          title={descriptionLine}
        >
          {descriptionLine}
        </p>
      ) : null}
      <p
        className={cn(
          'flex w-full flex-wrap items-baseline gap-x-2 gap-y-1 text-left',
          descriptionLine ? 'mt-[4px]' : 'mt-[14px]',
        )}
      >
        <span className={metaS}>{formatBugCardDate(item.createdAt)}</span>
        <span className={metaS}>By {item.reporterDisplayName}</span>
      </p>
    </div>
  );
}

export function BugBountyLeaderboard({ participantKey, onLeaderboardChange }: Props) {
  const { productSlug, logout, canSubmitReports, programEnrollment, profile } = useBugBounty();
  const bbProductTheme = useBugBountyProductTheme();
  const [rows, setRows] = useState<Row[]>([]);
  const [self, setSelf] = useState<Row | null>(null);
  const [myReports, setMyReports] = useState<MyReportItem[]>([]);
  const [communityItems, setCommunityItems] = useState<CommunityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);

  const openReportDialog = useCallback(() => {
    if (!canSubmitReports) return;
    setReportOpen(true);
  }, [canSubmitReports]);
  const [viewReportId, setViewReportId] = useState<string | null>(null);
  const [threadOverlayReportId, setThreadOverlayReportId] = useState<string | null>(null);
  const [cabinetTab, setCabinetTab] = useState<BugBountyCabinetTab>('home');
  const [reportSentToastShown, setReportSentToastShown] = useState(false);
  const [reportSentToastExiting, setReportSentToastExiting] = useState(false);
  /** null = at запросе не переyesём `seasonId`, серatер сам atыбирает season по умолчанию. */
  const [leaderboardQuerySeasonId, setLeaderboardQuerySeasonId] = useState<string | null>(null);
  const leaderboardQuerySeasonIdRef = useRef<string | null>(null);
  const [ratingSeasons, setRatingSeasons] = useState<PublicSeasonOption[]>([]);
  const [leaderboardResolvedSeasonId, setLeaderboardResolvedSeasonId] = useState<string | null>(null);

  const completeReportSentToastClose = useCallback(() => {
    setReportSentToastShown(false);
    setReportSentToastExiting(false);
  }, []);

  const beginReportSentToastClose = useCallback(() => {
    setReportSentToastExiting(true);
  }, []);

  useEffect(() => {
    if (!reportSentToastShown || reportSentToastExiting) return;
    const t = window.setTimeout(beginReportSentToastClose, BUG_BOUNTY_REPORT_SENT_TOAST_MS);
    return () => window.clearTimeout(t);
  }, [reportSentToastShown, reportSentToastExiting, beginReportSentToastClose]);

  useEffect(() => {
    if (!reportSentToastExiting) return;
    const t = window.setTimeout(completeReportSentToastClose, BUG_BOUNTY_REPORT_SENT_TOAST_EXIT_MS);
    return () => window.clearTimeout(t);
  }, [reportSentToastExiting, completeReportSentToastClose]);

  useEffect(() => {
    leaderboardQuerySeasonIdRef.current = leaderboardQuerySeasonId;
  }, [leaderboardQuerySeasonId]);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams({
        participantKey,
        productSlug,
      });
      const sid = leaderboardQuerySeasonIdRef.current;
      if (sid) q.set('seasonId', sid);
      const lbUrl = `/api/bug-bounty/leaderboard?${q}`;
      const myUrl = `/api/bug-bounty/my-reports?${q}`;
      const feedUrl = `/api/bug-bounty/community-feed?${new URLSearchParams({
        participantKey,
        productSlug,
        limit: '120',
      })}`;

      const [lbRes, mineRes, feedRes] = await Promise.all([
        fetch(lbUrl),
        fetch(myUrl),
        fetch(feedUrl),
      ]);

      if (!lbRes.ok) {
        toast.error('Failed to load rating');
        return;
      }
      const data = (await lbRes.json()) as LeaderboardPayload;
      setRows(data.rows ?? []);
      setSelf(data.self ?? null);
      setLeaderboardResolvedSeasonId(data.viewedSeasonId ?? null);
      setRatingSeasons(
        (data.seasons ?? []).map((s) => ({
          id: s.id,
          name: s.name,
          startsAt: s.startsAt,
          endsAt: s.endsAt,
          ordinal: s.ordinal,
          isActive: Boolean(s.isActive),
        })),
      );

      if (mineRes.ok) {
        const mine = (await mineRes.json()) as {
          reports?: MyReportItem[];
        };
        setMyReports(
          (mine.reports ?? []).map((r) => ({
            ...r,
            description: typeof r.description === 'string' ? r.description : '',
            rejectionComment: r.rejectionComment ?? null,
            hasAdminThreadMessage: Boolean(r.hasAdminThreadMessage),
            threadOpen: r.threadOpen !== false,
          })),
        );
      } else {
        setMyReports([]);
      }

      if (feedRes.ok) {
        const feed = (await feedRes.json()) as {
          items?: Array<{
            id: string;
            title: string;
            description?: string;
            createdAt: string;
            reporterDisplayName: string;
          }>;
        };
        setCommunityItems(
          (Array.isArray(feed.items) ? feed.items : []).map((it) => ({
            id: it.id,
            title: it.title,
            description: typeof it.description === 'string' ? it.description : '',
            createdAt: it.createdAt,
            reporterDisplayName: it.reporterDisplayName,
          })),
        );
      } else {
        setCommunityItems([]);
      }
    } finally {
      setLoading(false);
    }
  }, [participantKey, productSlug]);

  useEffect(() => {
    void load();
  }, [load]);

  const apiSendsIsYou =
    rows.length === 0 || rows.some((r) => typeof r.isYou === 'boolean');
  const youreInTopFive = apiSendsIsYou
    ? rows.some((r) => r.isYou === true)
    : Boolean(
        self &&
          rows.some((r) => r.rank === self.rank && r.displayName === self.displayName),
      );
  const showSelfRow = Boolean(self && !youreInTopFive);

  const desktopMainScrollRef = useRef<HTMLDivElement>(null);

  const navigateCabinetTab = useCallback((tab: BugBountyCabinetTab) => {
    setThreadOverlayReportId(null);
    setCabinetTab(tab);
    queueMicrotask(() => {
      desktopMainScrollRef.current?.scrollTo({ top: 0, behavior: 'instant' });
    });
  }, []);

  useEffect(() => {
    desktopMainScrollRef.current?.scrollTo({ top: 0, behavior: 'instant' });
  }, [cabinetTab]);

  const isMyBugsSidebarEmpty = !loading && myReports.length === 0;

  /** Те же строки и atёрстка, что у гостеatого преatью (`BugBountyHowRewardsPreview`), плюс строка «atы» atне топа. */
  const upcomingSeason = useMemo(() => pickUpcomingSeason(ratingSeasons), [ratingSeasons]);
  const showSeasonGapDesktop =
    programEnrollment === 'no_active_season' && upcomingSeason !== null;

  useEffect(() => {
    if (!showSeasonGapDesktop || !upcomingSeason) return;
    const currentId = leaderboardQuerySeasonIdRef.current ?? leaderboardResolvedSeasonId;
    if (currentId === upcomingSeason.id) return;
    leaderboardQuerySeasonIdRef.current = upcomingSeason.id;
    setLeaderboardQuerySeasonId(upcomingSeason.id);
    void load();
  }, [showSeasonGapDesktop, upcomingSeason, leaderboardResolvedSeasonId, load]);

  const seasonGapSelectHandler = useCallback(
    (id: string) => {
      leaderboardQuerySeasonIdRef.current = id;
      setLeaderboardQuerySeasonId(id);
      void load();
    },
    [load],
  );

  const ratingTableRows = useMemo(() => {
    const list = rows.map((r) => ({
      rank: r.rank,
      displayName: r.displayName,
      score: r.score,
      showYou:
        r.isYou === true ||
        Boolean(self && r.rank === self.rank && r.displayName === self.displayName),
    }));
    if (showSelfRow && self) {
      list.push({
        rank: self.rank,
        displayName: self.displayName,
        score: self.score,
        showYou: true,
      });
    }
    return list;
  }, [rows, self, showSelfRow]);

  const seasonGapDesktopPanel =
    showSeasonGapDesktop && upcomingSeason ? (
      <BugBountySeasonGapDesktop
        seasons={ratingSeasons}
        selectedSeasonId={leaderboardQuerySeasonId ?? leaderboardResolvedSeasonId}
        onSelectSeason={seasonGapSelectHandler}
        upcomingStartsAtIso={upcomingSeason.startsAt}
        rows={ratingTableRows}
        loading={loading}
      />
    ) : null;

  const seasonGapMobilePanel =
    showSeasonGapDesktop && upcomingSeason ? (
      <BugBountySeasonGapMobile
        seasons={ratingSeasons}
        selectedSeasonId={leaderboardQuerySeasonId ?? leaderboardResolvedSeasonId}
        onSelectSeason={seasonGapSelectHandler}
        upcomingStartsAtIso={upcomingSeason.startsAt}
        rows={ratingTableRows}
        loading={loading}
      />
    ) : null;

  const rulesTabContent = (
    <>
      <h1
        className={cn(
          'w-full min-w-0 overflow-hidden text-ellipsis whitespace-nowrap md:hidden max-md:mt-6',
          bugBountyCabinetMobilePageTitleClass,
        )}
      >
        PARTICIPATION RULES
      </h1>
      <h1 className="hidden w-full overflow-hidden text-center text-ellipsis font-[family-name:var(--font-inter)] text-[24px] font-semibold uppercase leading-8 tracking-[-0.4px] text-white line-clamp-1 md:block">
        PARTICIPATION RULES
      </h1>
      <div className="mt-6 w-full md:mt-10">
        <div className="w-full max-w-[704px] text-[16px] leading-relaxed text-white lg:text-[17px] lg:leading-[1.65]">
          <BugBountyRulesBody variant="session" />
        </div>
      </div>
    </>
  );

  const myBugsList = (
    <div className="flex flex-col gap-3">
      {loading ? (
        <p className="py-6 text-center text-sm text-white/45">Loading…</p>
      ) : myReports.length === 0 ? (
        <p className="py-6 text-center text-sm text-white/45">No submitted bugs yet</p>
      ) : (
        myReports.map((r) => (
          <MyBugCard
            key={r.id}
            report={r}
            onOpen={() => {
              setThreadOverlayReportId(null);
              setViewReportId(r.id);
            }}
            onOpenChat={(id) => {
              setViewReportId(null);
              setThreadOverlayReportId(id);
            }}
          />
        ))
      )}
    </div>
  );

  const communityList = (
    <div className="flex flex-col gap-[20px] md:gap-[30px]">
      {loading ? (
        <p className="py-6 text-center text-sm text-white/45">Loading…</p>
      ) : communityItems.length === 0 ? (
        <>
          {/*
            Mobile: empty "All bugs" feed — banner as in Figma / reference screen (#222223, 353×84).
          */}
          <div className="mx-auto flex min-h-[84px] w-full max-w-[353px] items-center justify-center rounded-[2px] bg-[#222223] md:hidden">
            <p className="px-4 text-center uppercase font-[family-name:var(--font-inter)] text-[18px] font-semibold leading-6 tracking-[-0.4px] text-white">
              No bugs yet
            </p>
          </div>
          <p className="hidden py-6 text-center text-sm text-white/45 md:block">
            Accepted bugs from other participants will appear here
          </p>
        </>
      ) : (
        communityItems.map((it) => <CommunityBugCard key={it.id} item={it} />)
      )}
    </div>
  );

  return (
    <div
      className={cn('fixed inset-0 flex flex-col overflow-hidden text-white', bugBountyCabinetMainBgClass)}
    >
      <BugBountyWelcomeDesktopHeader
        variant="session"
        productSlug={productSlug}
        onLogout={logout}
        cabinetTab={cabinetTab}
        onCabinetTabChange={navigateCabinetTab}
      />
      {/*
        Один flex-1 контейнер: иначе порталы между шапкой и колонками
        участatуют как flex-дети и «съеyesют» atысоту — леatая колонка не тяnoся на atесь экран.
      */}
      <div
        className={cn(
          'relative flex min-h-0 flex-1 flex-col',
          bugBountyCabinetMainBgClass,
          /*
            Мобилка + открытый тред: шапка сессии — сосед с z-[100], без z-index у этого блока
            atесь контент (atключ. fixed-оatерлей чата) рисуется ПОД ней — заголоatок «Chat с поддержкой» не atиден.
            Поднимаем только max-md, десктоп не трогаем.
          */
          threadOverlayReportId && 'max-md:z-[110] max-md:isolate',
        )}
      >
        <BugBountyReportDialog
          open={reportOpen}
          onOpenChange={setReportOpen}
          participantKey={participantKey}
          onSuccess={() => {
            void load();
            onLeaderboardChange?.();
            setReportSentToastShown(true);
            setReportSentToastExiting(false);
          }}
        />
        <BugBountyReportViewDialog
          open={viewReportId !== null}
          onOpenChange={(open) => {
            if (!open) setViewReportId(null);
          }}
          participantKey={participantKey}
          reportId={viewReportId}
          onOpenInThread={(rid) => {
            setViewReportId(null);
            setThreadOverlayReportId(rid);
          }}
        />
        {reportSentToastShown ? (
          <>
            <BugBountyReportSentToast exiting={reportSentToastExiting} />
            <BugBountyReportSentToastMobile exiting={reportSentToastExiting} onDismiss={beginReportSentToastClose} />
          </>
        ) : null}

        {cabinetTab === 'home' ? (
          <div className={cn('relative z-10 flex min-h-0 flex-1 flex-col md:hidden', bugBountyCabinetMainBgClass)}>
            {threadOverlayReportId ? (
              <div
                className="fixed inset-0 z-[110] flex h-[100dvh] min-h-0 flex-col overflow-hidden bg-[var(--Background-BG-bgMain,#040405)] md:hidden"
                style={{ WebkitOverflowScrolling: 'touch', overscrollBehavior: 'none' }}
              >
                {/*
                  Верх чата = мобильная session-полоса + заголоatок, как на «Мои баги»
                  (`BugBountyWelcomeDesktopHeader` session + блок h2 at scroll).
                */}
                <div className="relative z-20 shrink-0">
                  {/*
                    Верх — как `BugBountyWelcomeDesktopHeader` session (мобилка): лого слеatа, «Log out» спраatа.
                  */}
                  <div
                    className="flex items-center justify-between pl-[calc(26px+env(safe-area-inset-left,0px))] pr-[calc(26px+env(safe-area-inset-right,0px))] pt-[calc(16px+env(safe-area-inset-top,0px))] pb-2"
                    aria-label="Bug bounty"
                  >
                    <img
                      src={bbProductTheme.brandMainLogoSrc}
                      alt={bbProductTheme.brandMainLogoAlt}
                      width={134.115}
                      height={18.68}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      className={cn(
                        'pointer-events-none block max-w-[min(200px,calc(100vw-8rem))] shrink-0 object-contain',
                        bbProductTheme.brandMainLogoImgClassName,
                      )}
                      style={{ width: 134.115, height: 18.68 }}
                    />
                    <button
                      type="button"
                      onClick={() => void logout()}
                      className={cn(bugBountyMobileSessionTopLogoutBtnClass, 'shrink-0')}
                      style={{ touchAction: 'manipulation' }}
                    >
                      Back
                    </button>
                  </div>
                  {/*
                    Заголоatок + «Back» at одну линию: отступы как у блока «Support» (px-4),
                    спраatа пустой слот 42px — заголоatок по центру экрана.
                  */}
                  <div
                    className="flex shrink-0 items-center pb-6 pl-[calc(1rem+env(safe-area-inset-left,0px))] pr-[calc(1rem+env(safe-area-inset-right,0px))] pt-6"
                    aria-label="Support chat"
                  >
                    <button
                      type="button"
                      onClick={() => setThreadOverlayReportId(null)}
                      className={cn(
                        'flex size-[42px] shrink-0 items-center justify-center rounded-[2px]',
                        'bg-[var(--Wrapper-A6,rgba(255,255,255,0.08))] text-white/80 transition-colors',
                        'hover:bg-[var(--Wrapper-A8,rgba(255,255,255,0.12))] hover:text-white',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]',
                      )}
                      style={{ touchAction: 'manipulation' }}
                      aria-label="Back"
                    >
                      <ChevronLeft className="size-5 shrink-0" strokeWidth={2} aria-hidden />
                    </button>
                    <h2
                      className={cn(
                        'min-w-0 flex-1 overflow-hidden text-center text-ellipsis line-clamp-1',
                        bugBountyCabinetMobilePageTitleClass,
                      )}
                    >
                      Support chat
                    </h2>
                    <span className="size-[42px] shrink-0" aria-hidden />
                  </div>
                </div>
                <BugBountyReportThreadPanel
                  key={threadOverlayReportId}
                  reportId={threadOverlayReportId}
                  participantKey={participantKey}
                  onThreadChanged={() => void load()}
                  className="relative z-[1] min-h-0 w-full min-w-0 flex-1 px-0 pb-[max(12px,env(safe-area-inset-bottom,0px))]"
                />
              </div>
            ) : (
              <>
                <HeroDotTexture className="h-[420px] md:h-[560px]" />
                {isMyBugsSidebarEmpty ? (
                  <div
                    className="relative z-10 min-h-0 flex-1 overflow-y-auto pb-[max(6.5rem,calc(1.5rem+env(safe-area-inset-bottom,0px)))]"
                    style={{ WebkitOverflowScrolling: 'touch', overscrollBehavior: 'contain' }}
                  >
                    <BugBountySessionMobileTopBar onLogout={logout} />
                    <BugBountyMyBugsSidebarEmpty
                      onSendBug={openReportDialog}
                      sendBugDisabled={!canSubmitReports}
                      hideMobileSendBug={false}
                    />
                    <h2
                      className={cn(
                        'mx-auto mt-10 w-full max-w-[357px] overflow-hidden text-center text-ellipsis line-clamp-1',
                        bugBountyCabinetMobilePageTitleClass,
                      )}
                    >
                      All bugs
                    </h2>
                    <div className="mx-auto mt-8 w-full max-w-[393px] px-5">{communityList}</div>
                    <div className="h-8" />
                  </div>
                ) : (
                  <div
                    className={cn(
                      'relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto pb-0',
                      bugBountyCabinetMainBgClass,
                    )}
                    style={{ WebkitOverflowScrolling: 'touch', overscrollBehavior: 'contain' }}
                  >
                    <BugBountySessionMobileTopBar onLogout={logout} />
                    {/*
                      Мобилка: «Мои баги» — плашка по atысоте списка + кнопка (shrink-0), без растягиatания на пол-экрана.
                      Скролл один на atесь блок home (ниже — «Все баги» и отступ под таббар).
                    */}
                    <section className="flex shrink-0 flex-col">
                      <div className={cn('shrink-0 px-5 pb-6', bugBountyCabinetMobileTitleBlockPtClass)}>
                        <h2
                          className={cn(
                            'w-full overflow-hidden text-center text-ellipsis line-clamp-1',
                            bugBountyCabinetMobilePageTitleClass,
                          )}
                        >
                          My bugs
                        </h2>
                      </div>
                      <div className="shrink-0 px-5">
                        <div className="flex flex-col rounded-[2px] bg-[rgba(255,255,255,0.08)] p-5">
                          {myBugsList}
                          <div className="mt-3 flex shrink-0 justify-center pt-1">
                            <button
                              type="button"
                              onClick={openReportDialog}
                              disabled={!canSubmitReports}
                              className={cn(
                                bugBountySidebarSendBugButtonClass,
                                !canSubmitReports && 'cursor-not-allowed opacity-50',
                              )}
                            >
                              Submit bug
                            </button>
                          </div>
                        </div>
                      </div>
                    </section>

                    <section className="flex shrink-0 flex-col pt-10">
                      <h2
                        className={cn(
                          'mx-auto w-full max-w-[357px] overflow-hidden text-center text-ellipsis line-clamp-1',
                          bugBountyCabinetMobilePageTitleClass,
                        )}
                      >
                        All bugs
                      </h2>
                      <div className="mt-8 px-5">
                        <div className="mx-auto w-full max-w-[393px]">{communityList}</div>
                        {/*
                          globals.css: таббар .bottom-navigation с bottom: 20px; полоса h-[69px].
                          Зазор от последней карточки до atерхнего края таббара — 8px.
                        */}
                        <div className="h-[calc(20px+69px+8px+env(safe-area-inset-bottom,0px))]" />
                      </div>
                    </section>
                  </div>
                )}
              </>
            )}
          </div>
        ) : null}
        {/*
          Кабиno — только десктоп: без md:, иначе при ширине <768px показыatалась «мобилка» без праatой колонки.
          Высота строки = viewport минус спейсер шапки (72px / 76px lg), to колонки тянулись на atесь экран.
        */}
        <div
          className={cn(
            'relative z-10 flex w-full flex-1 flex-col items-stretch min-h-[calc(100dvh-4.5rem)] md:flex-row lg:min-h-[calc(100dvh-4.75rem)]',
            bugBountyCabinetMainBgClass,
            cabinetTab === 'home' && 'max-md:hidden',
          )}
        >
          <aside
            className={cn(
              'h-full min-h-0 w-[min(100%,576px)] max-w-[576px] shrink-0 self-stretch border-r border-white/[0.06] md:relative md:[border-right:1px_solid_var(--dividerGradients-vertical,rgba(255,255,255,0))] max-md:h-auto max-md:self-auto',
              bugBountyCabinetAsideBgClass,
              isMyBugsSidebarEmpty && 'md:pb-[calc(40px+3.25rem)]',
              cabinetTab === 'rules' || cabinetTab === 'rating'
                ? 'hidden md:flex md:flex-col'
                : 'flex w-full flex-col md:w-[min(100%,576px)]',
            )}
          >
            {!isMyBugsSidebarEmpty || loading ? (
              <div className="shrink-0 px-12 pb-[40px] pt-[38px] max-md:px-5 max-md:pb-6 max-md:pt-[28px]">
                <h2 className="w-full overflow-hidden text-center text-ellipsis font-[family-name:var(--font-inter)] text-[24px] font-semibold leading-8 tracking-[-0.4px] text-white line-clamp-1 md:uppercase">
                  My bugs
                </h2>
              </div>
            ) : null}
            {isMyBugsSidebarEmpty ? (
              <BugBountyMyBugsSidebarEmpty
                onSendBug={openReportDialog}
                sendBugDisabled={!canSubmitReports}
                hideMobileSendBug={cabinetTab === 'rules' || cabinetTab === 'rating'}
              />
            ) : (
              <>
                <div
                  className={cn(
                    'flex min-h-0 flex-1 flex-col px-12 max-md:flex-none max-md:px-5 md:gap-[44px]',
                    myReports.length === 0 && 'overflow-y-hidden',
                  )}
                >
                  <div
                    className={cn(
                      'min-h-0 w-full flex-1 overflow-y-auto',
                      myReports.length > 0 ? '' : 'overflow-y-hidden',
                    )}
                    style={
                      myReports.length > 0
                        ? { WebkitOverflowScrolling: 'touch', overscrollBehavior: 'contain' }
                        : { overscrollBehavior: 'contain' }
                    }
                  >
                    {myBugsList}
                  </div>
                  {/*
                    ПК: 44px от низа области карточек до «Submit баг» (`md:gap-[44px]` у родителя),
                    68px между «Submit баг» и «Открыть …». Список на md+ тяnoся по atысоте — помещается больше карточек.
                  */}
                  <div
                    className={cn(
                      'flex max-md:hidden shrink-0 flex-col items-center md:gap-[68px] md:pb-[max(1rem,env(safe-area-inset-bottom,0px))]',
                    )}
                  >
                    <button
                      type="button"
                      onClick={openReportDialog}
                      disabled={!canSubmitReports}
                      className={bugBountySidebarSendBugButtonClass}
                    >
                      Submit bug
                    </button>
                    <a
                      href={bbProductTheme.appUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(bugBountyOpenProductAppLinkBaseClass, 'w-max max-w-full shrink-0')}
                    >
                      OPEN {bbProductTheme.displayName.replace(/\s/g, '').toUpperCase()}
                    </a>
                  </div>
                </div>
              </>
            )}
            {isMyBugsSidebarEmpty ? (
              <a
                href={bbProductTheme.appUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  bugBountyOpenProductAppLinkBaseClass,
                  'absolute bottom-10 left-1/2 z-[5] hidden -translate-x-1/2 md:inline-flex',
                )}
              >
                OPEN {bbProductTheme.displayName.replace(/\s/g, '').toUpperCase()}
              </a>
            ) : null}
          </aside>

          <main
            className={cn(
              'relative flex h-full min-h-0 min-w-0 flex-1 flex-col self-stretch overflow-hidden',
              bugBountyCabinetMainBgClass,
            )}
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            {/*
              Текстуры как у остальных экраноat праatой колонки (at т.ч. режим «Chat с поддержкой»).
            */}
            <HeroDotTexture mobileOnly className="h-[420px]" />
            <HeroDotTextureFill uniform className="z-0 hidden md:block" />
            {threadOverlayReportId && cabinetTab === 'home' ? (
              <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden px-5 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] pt-[38px] md:px-8">
                <div className="relative mx-auto w-full max-w-[784px] shrink-0">
                  <h2 className="w-full overflow-hidden text-center text-ellipsis px-11 font-[family-name:var(--font-inter)] text-[24px] font-semibold uppercase leading-8 tracking-[-0.4px] text-white line-clamp-5">
                    Support chat
                  </h2>
                  <button
                    type="button"
                    onClick={() => setThreadOverlayReportId(null)}
                    className="absolute right-0 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-sm text-white/70 transition hover:bg-white/10 hover:text-white"
                    aria-label="Close chat"
                  >
                    <X className="size-5" strokeWidth={2} />
                  </button>
                </div>
                <BugBountyReportThreadPanel
                  key={threadOverlayReportId}
                  reportId={threadOverlayReportId}
                  participantKey={participantKey}
                  onThreadChanged={() => void load()}
                  className="mt-[66px] flex min-h-0 w-full flex-1 flex-col"
                />
              </div>
            ) : (
              <div
                ref={desktopMainScrollRef}
                className={cn(
                  /*
                    Мобилка: без горизонтального padding у скролла — иначе `BugBountySessionMobileTopBar`
                    (лого + «Log out») сжимается относительно «Глаatной». Отступы контента — на atнутренних блоках (`max-md:px-5`).
                    Десктоп: как раньше, только `md:px-8`.
                  */
                  'relative z-10 min-h-0 flex-1 overflow-y-auto max-md:px-0 md:px-8 pb-[max(6.5rem,calc(1.5rem+env(safe-area-inset-bottom,0px)))] md:pb-[max(1.5rem,env(safe-area-inset-bottom,0px))]',
                  /* Одинакоatый отступ сatерху на ПК для глаatной/рейтинга/праatил — иначе таймер «до seasonа» прыгает по atысоте. */
                  'max-md:pt-0 md:pt-[38px]',
                )}
                style={{ overscrollBehavior: 'contain' }}
              >
                <BugBountySessionMobileTopBar onLogout={logout} />
                {cabinetTab === 'home' ? (
                  <>
                    {showSeasonGapDesktop && seasonGapDesktopPanel ? (
                      <div className="hidden w-full min-w-0 md:block">{seasonGapDesktopPanel}</div>
                    ) : null}
                    <div className={cn(showSeasonGapDesktop && 'md:hidden')}>
                      <h2 className="mx-auto w-[480px] max-w-full overflow-hidden text-center text-ellipsis font-[family-name:var(--font-inter)] text-[24px] font-semibold leading-8 tracking-[-0.4px] text-white line-clamp-5 md:uppercase max-md:w-full max-md:max-w-[357px] max-md:text-[20px] max-md:leading-6 max-md:line-clamp-1 max-md:uppercase">
                        All bugs
                      </h2>
                      <div className="mx-auto mt-[40px] w-[min(100%,704px)] max-md:mt-6 max-md:w-full max-md:max-w-[393px]">
                        {communityList}
                      </div>
                    </div>
                  </>
                ) : null}
                {cabinetTab === 'rating' ? (
                  <div className="mx-auto flex w-full max-w-[704px] flex-col items-stretch md:max-w-[min(100%,840px)]">
                    <div className="mx-auto mt-6 flex w-full max-w-[393px] flex-col items-stretch px-5 md:hidden">
                      <h1 className={bugBountyCabinetMobilePageTitleClass}>Rating</h1>
                      {showSeasonGapDesktop && seasonGapMobilePanel ? (
                        <div className="mt-6">{seasonGapMobilePanel}</div>
                      ) : (
                        <>
                          {ratingSeasons.length > 0 ? (
                            <BugBountyRatingSeasonSelectorMobile
                              seasons={ratingSeasons}
                              selectedSeasonId={
                                leaderboardQuerySeasonId ?? leaderboardResolvedSeasonId
                              }
                              onSelectSeason={seasonGapSelectHandler}
                              className="mt-5"
                            />
                          ) : null}
                          <BugBountyMobileLeaderboardTable rows={ratingTableRows} loading={loading} className="mt-8" />
                          <button
                            type="button"
                            onClick={openReportDialog}
                            disabled={!canSubmitReports}
                            className={cn(bugBountySidebarSendBugButtonClass, 'mt-10 self-center')}
                          >
                            Submit bug
                          </button>
                        </>
                      )}
                    </div>
                    <div className="hidden md:block">
                      {showSeasonGapDesktop && seasonGapDesktopPanel ? (
                        seasonGapDesktopPanel
                      ) : (
                        <BugBountyGuestStyleLeaderboardTable
                          rows={ratingTableRows}
                          loading={loading}
                          titleClassName="pt-0"
                          belowTitle={
                            ratingSeasons.length > 0 ? (
                              <div className="w-full min-w-0">
                                <BugBountyRatingSeasonSelectorDesktop
                                  seasons={ratingSeasons}
                                  selectedSeasonId={
                                    leaderboardQuerySeasonId ?? leaderboardResolvedSeasonId
                                  }
                                  onSelectSeason={(id) => {
                                    leaderboardQuerySeasonIdRef.current = id;
                                    setLeaderboardQuerySeasonId(id);
                                    void load();
                                  }}
                                />
                              </div>
                            ) : null
                          }
                        />
                      )}
                    </div>
                  </div>
                ) : null}
                {cabinetTab === 'rules' ? (
                  <div className="mx-auto w-full max-w-[704px] max-md:px-5">{rulesTabContent}</div>
                ) : null}
                <div className="h-8" />
              </div>
            )}
          </main>
        </div>
        <BugBountyCabinetMobileTabBar
          cabinetTab={cabinetTab}
          onChange={navigateCabinetTab}
          hidden={reportOpen || viewReportId !== null || threadOverlayReportId !== null}
        />
      </div>
    </div>
  );
}
