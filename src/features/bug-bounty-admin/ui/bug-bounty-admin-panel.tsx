'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronDown, ChevronUp, ChevronsUpDown, Maximize2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { cn } from '@/shared/lib/utils';
import { BUG_BOUNTY_ADMIN_STATUS_LABEL } from '@/shared/lib/bug-bounty/report-status-labels';
import {
  parseBugBountyQuestionnaireJson,
  type BugBountyReportQuestionnaireV1,
  vpnAnswerLabel,
} from '@/shared/lib/bug-bounty/report-questionnaire';
import {
  getBugBountyProductTheme,
  isBugBountyPublicProductSlug,
} from '@/features/bug-bounty/ui/bug-bounty-product-theme';
import { buildAdminQuery, type AdminScope } from './admin-scope';
import { AdminProductsTab } from './admin-products-tab';
import { AdminSeasonsTab } from './admin-seasons-tab';
import { AdminAccountsTab } from './admin-accounts-tab';
import { AdminCompetitionsTab } from './admin-competitions-tab';
import { AdminPlatformHubTab } from './admin-platform-hub-tab';
import { AdminPlatformUsersTab } from './admin-platform-users-tab';
import { AdminPlatformModerateTab } from './admin-platform-moderate-tab';
import { AdminPlatformToolsTab } from './admin-platform-tools-tab';
import { AdminPlatformSubmissionsTab } from './admin-platform-submissions-tab';
import { AdminPartnershipsTab } from './admin-partnerships-tab';
import { AdminCollaborationApplicationsTab } from './admin-collaboration-applications-tab';
import { AdminVacancyApplicationsTab } from './admin-vacancy-applications-tab';
import { AdminPartnerVacanciesTab } from './admin-partner-vacancies-tab';
// AdminRatingCategoriesTab removed: categories are now managed via competition registration criteria
import { BugBountyAdminReportThreadBlock } from './bug-bounty-admin-report-thread-block';

type Filter = 'PENDING' | 'QA_ACCEPTED' | 'AWAITING_RESPONSE' | 'ACCEPTED' | 'REJECTED' | 'ALL';

type ReportModerationLogRow = {
  id: string;
  fromStatus: string;
  toStatus: string;
  actorKind: string;
  actorLogin: string | null;
  actorScopeKind: string | null;
  rejectionComment: string | null;
  createdAt: string;
};

type ReportRow = {
  id: string;
  title: string;
  description: string;
  questionnaire: unknown;
  attachments: {
    id: string;
    mime: string;
    kind: string;
    name: string;
    url: string;
  }[];
  status: string;
  awaitingReplyFromStatus: string | null;
  rejectionComment: string | null;
  createdAt: string;
  reviewedAt: string | null;
  productSlug?: string;
  seasonSlug?: string;
  productName?: string;
  seasonName?: string;
  participant: {
    displayName: string;
    email: string;
    phone: string;
    participantKey: string;
  };
  moderationLogs: ReportModerationLogRow[];
};

type ParticipantRow = {
  id: string;
  email: string;
  displayName: string;
  phone: string;
  participantKey: string;
  createdAt: string;
  updatedAt: string;
  hasPassword: boolean;
  reportsTotal: number;
  reportsOnFinal: number;
  reportsAccepted: number;
};

type AdminSection =
  | 'reports'
  | 'participants'
  | 'miniapp_leads'
  | 'stats'
  | 'products'
  | 'competitions'
  | 'platform'
  | 'moderate'
  | 'tools'
  | 'submissions'
  | 'partnerships'
  | 'collaboration_applications'
  | 'vacancy_applications'
  | 'partner_vacancies'
  | 'seasons'
  | 'admins'
  | 'platform_users';

type MiniappLeadRow = {
  id: string;
  telegramId: string | null;
  webClientId: string | null;
  channel: 'telegram' | 'web';
  email: string;
  role: string;
  name: string | null;
  phone: string | null;
  company: string | null;
  position: string | null;
  goals: string | null;
  interests: string | null;
  roleHistory: unknown;
  createdAt: string;
  updatedAt: string;
};

const MINIAPP_ROLE_TITLE_EXTRA: Record<string, string> = {
  scout: 'Scout',
};

function miniappRoleTitle(roleId: string): string {
  return MINIAPP_ROLE_TITLE_EXTRA[roleId] ?? roleId;
}

type StatsPayload = {
  totalReports: number;
  currentByStatus: {
    pending: number;
    onFinal: number;
    accepted: number;
    rejected: number;
    awaitingResponse: number;
  };
  reportsByDay: { date: string; count: number }[];
  participants: {
    id: string;
    displayName: string;
    email: string;
    pending: number;
    onFinal: number;
    accepted: number;
    rejected: number;
    awaiting: number;
    total: number;
  }[];
};

const fetchOpts: RequestInit = { credentials: 'include' };

const STATUS_TAB: { value: Filter; label: string }[] = [
  { value: 'PENDING', label: 'New' },
  { value: 'QA_ACCEPTED', label: 'Final review' },
  { value: 'AWAITING_RESPONSE', label: 'Awaiting response' },
  { value: 'ALL', label: 'All' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'REJECTED', label: 'Rejected' },
];

function statusClass(status: string): string {
  if (status === 'PENDING') return 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-500/30';
  if (status === 'QA_ACCEPTED') return 'bg-sky-500/15 text-sky-200 ring-1 ring-sky-500/30';
  if (status === 'AWAITING_RESPONSE') return 'bg-violet-500/15 text-violet-200 ring-1 ring-violet-500/30';
  if (status === 'ACCEPTED') return 'bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-500/30';
  if (status === 'REJECTED') return 'bg-red-500/15 text-red-200 ring-1 ring-red-500/30';
  return 'bg-zinc-500/15 text-zinc-300';
}

function reportStatusBadgeLabel(status: string): string {
  if (status in BUG_BOUNTY_ADMIN_STATUS_LABEL) {
    return BUG_BOUNTY_ADMIN_STATUS_LABEL[status as keyof typeof BUG_BOUNTY_ADMIN_STATUS_LABEL];
  }
  return status;
}

function moderationStatusLabel(code: string): string {
  return reportStatusBadgeLabel(code);
}

function moderationActorCaption(log: ReportModerationLogRow): string {
  if (log.actorKind === 'ROOT') return 'Root admin';
  const login = log.actorLogin?.trim() || 'account';
  if (log.actorScopeKind === 'SEASON') return `${login} · season`;
  if (log.actorScopeKind === 'PRODUCT') return `${login} · product`;
  return login;
}

type SortDir = 'asc' | 'desc';

/**
 * Кликабельный заголовок ячейки с индикатором сортировки.
 * Активная колонка показывает направление стрелкой, неактивные — двунаправленным шевроном.
 */
function SortableTh<K extends string>({
  children,
  sortKey,
  current,
  onSort,
  className,
  align = 'left',
  title,
}: {
  children: React.ReactNode;
  sortKey: K;
  current: { key: K; dir: SortDir };
  onSort: (key: K) => void;
  className?: string;
  align?: 'left' | 'right';
  title?: string;
}) {
  const isActive = current.key === sortKey;
  return (
    <th className={cn('px-3 py-2 font-medium', className)} title={title}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn(
          'inline-flex items-center gap-1 select-none transition-colors',
          align === 'right' && 'flex w-full justify-end',
          isActive ? 'text-zinc-200' : 'text-zinc-500 hover:text-zinc-300',
        )}
        aria-sort={isActive ? (current.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
      >
        <span className="uppercase tracking-wide">{children}</span>
        {isActive ? (
          current.dir === 'asc' ? (
            <ChevronUp className="size-3.5" aria-hidden />
          ) : (
            <ChevronDown className="size-3.5" aria-hidden />
          )
        ) : (
          <ChevronsUpDown className="size-3.5 opacity-40" aria-hidden />
        )}
      </button>
    </th>
  );
}

/**
 * Возвращает следующее состояние сортировки при клике по колонке.
 * - Тот же ключ — переключаем направление.
 * - Новый ключ — берём дефолтное направление колонки (число/дата → desc, текст → asc).
 */
function nextSortState<K extends string>(
  prev: { key: K; dir: SortDir },
  key: K,
  defaultDir: SortDir,
): { key: K; dir: SortDir } {
  if (prev.key === key) {
    return { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' };
  }
  return { key, dir: defaultDir };
}

type SessionResp =
  | { ok: false; configured: boolean }
  | {
      ok: true;
      configured: true;
      totpAccess: 'full' | 'totp_setup';
      scope:
        | { kind: 'root' }
        | { kind: 'designer' }
        | { kind: 'competition' }
        | { kind: 'product'; productId: string }
        | { kind: 'season'; productId: string; seasonId: string };
      productSlug: string | null;
      seasonSlug: string | null;
      productName: string | null;
      seasonName: string | null;
    };

type Props = {
  /** Какой scope ожидает страница. Если на сервере scope другой — компонент редиректит на login. */
  expectedScope: AdminScope;
};

/**
 * Универсальная панель багбаунти-админки.
 *
 * Принимает scope, который определяется по URL хост-страницы:
 * - /admin/bug-bounty → root,
 * - /admin/bug-bounty/[product] → product,
 * - /admin/bug-bounty/[product]/[season] → season.
 *
 * Если сессия не подходит под scope (нет сессии вообще или scope сессии другой), панель
 * уводит пользователя на /admin/bug-bounty/login. Сама форма входа теперь живёт там.
 *
 * Видимость вкладок:
 * - root: BB-репорты, участники, лиды, статистика BB, продукты, соревнования, платформа, модерация, инструменты, решения, админы.
 * - product: Репорты | Участники | Сезоны | Статистика (вкладка «Админы» только у root).
 * - competition: Соревнования | Категории рейтинга.
 */
type SessionScopeKind = 'root' | 'product' | 'season' | 'designer' | 'competition';

export function BugBountyAdminPanel({ expectedScope }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [sessionLoading, setSessionLoading] = useState(true);
  const [authedScope, setAuthedScope] = useState<AdminScope | null>(null);
  // Тип scope именно сессии (а не URL): нужен, чтобы решать, что у пользователя
  // реально кликабельно — например, корневой имеет право «подняться» из дочерних
  // панелей, а продуктовый/сезонный — нет.
  const [sessionScopeKind, setSessionScopeKind] = useState<SessionScopeKind | null>(null);

  const [section, setSection] = useState<AdminSection>(() =>
    expectedScope.kind === 'competition' ? 'competitions' : 'reports',
  );
  const [filter, setFilter] = useState<Filter>('PENDING');
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [participants, setParticipants] = useState<ParticipantRow[]>([]);
  const [participantsLoading, setParticipantsLoading] = useState(false);
  const [stats, setStats] = useState<StatsPayload | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [miniappLeads, setMiniappLeads] = useState<MiniappLeadRow[]>([]);
  const [miniappLeadsLoading, setMiniappLeadsLoading] = useState(false);
  const [actingId, setActingId] = useState<string | null>(null);
  const [mediaViewer, setMediaViewer] = useState<{
    url: string;
    kind: 'image' | 'video';
    name: string;
  } | null>(null);
  const [rejectTarget, setRejectTarget] = useState<{ id: string; title: string } | null>(null);
  const [rejectComment, setRejectComment] = useState('');
  const [resetTarget, setResetTarget] = useState<ParticipantRow | null>(null);
  const [resetPassword, setResetPassword] = useState('');
  const [resetPasswordConfirm, setResetPasswordConfirm] = useState('');
  const [resetSubmitting, setResetSubmitting] = useState(false);

  const MIN_PARTICIPANT_PASSWORD = 8;

  const checkSession = useCallback(async () => {
    setSessionLoading(true);
    let finished = false;
    const endLoading = () => {
      if (finished) return;
      finished = true;
      setSessionLoading(false);
    };
    const wallTimer = setTimeout(endLoading, 8_000);
    const controller = new AbortController();
    const abortTimer = setTimeout(() => controller.abort(), 7_000);
    try {
      const res = await fetch('/api/bug-bounty/admin/session', {
        ...fetchOpts,
        signal: controller.signal,
      });
      const data = (await res.json()) as SessionResp;
      if (!data.configured || !data.ok) {
        router.replace('/admin/bug-bounty/login');
        return;
      }

      if (data.totpAccess === 'totp_setup') {
        router.replace('/admin/bug-bounty/setup-2fa');
        return;
      }

      // Сравнение scope сессии и ожидаемого scope.
      const sessScope = data.scope;
      const matches =
        sessScope.kind === 'root' ||
        (sessScope.kind === 'competition' && expectedScope.kind === 'competition') ||
        (sessScope.kind === 'product' &&
          expectedScope.kind === 'product' &&
          sessScope.productId === expectedScope.productId) ||
        (sessScope.kind === 'product' &&
          expectedScope.kind === 'season' &&
          sessScope.productId === expectedScope.productId);

      if (!matches) {
        if (sessScope.kind === 'designer') {
          router.replace('/admin/bug-bounty/design');
        } else if (sessScope.kind === 'competition') {
          router.replace('/admin/bug-bounty/competition');
        } else if (sessScope.kind === 'product' && data.productSlug) {
          router.replace(`/admin/bug-bounty/${encodeURIComponent(data.productSlug)}`);
        } else {
          router.replace('/admin/bug-bounty/login');
        }
        return;
      }

      setSessionScopeKind(sessScope.kind);
      setAuthedScope(expectedScope);
    } catch {
      router.replace('/admin/bug-bounty/login');
    } finally {
      clearTimeout(abortTimer);
      clearTimeout(wallTimer);
      endLoading();
    }
  }, [router, expectedScope]);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  // Доступные секции зависят от scope страницы.
  const availableSections: AdminSection[] = useMemo(() => {
    if (expectedScope.kind === 'root') {
      return [
        'reports',
        'participants',
        'miniapp_leads',
        'stats',
        'products',
        'competitions',
        'platform',
        'moderate',
        'tools',
        'submissions',
        'partnerships',
        'collaboration_applications',
        'vacancy_applications',
        'partner_vacancies',
        'admins',
      ];
    }
    if (expectedScope.kind === 'product') {
      return ['reports', 'participants', 'seasons', 'stats'];
    }
    if (expectedScope.kind === 'competition') {
      return ['competitions', 'platform_users'];
    }
    return ['reports', 'participants', 'stats'];
  }, [expectedScope]);

  // Если выбранная секция стала недоступной (после смены scope) — переключаемся на репорты.
  useEffect(() => {
    if (!availableSections.includes(section)) {
      setSection(availableSections[0] ?? 'reports');
    }
  }, [availableSections, section]);

  // ?section=competitions и т.п. — после редиректа со старой админки.
  useEffect(() => {
    const param = searchParams?.get('section');
    if (param && availableSections.includes(param as AdminSection)) {
      setSection(param as AdminSection);
    }
  }, [searchParams, availableSections]);

  const loadReports = useCallback(async () => {
    setListLoading(true);
    try {
      const q = buildAdminQuery(expectedScope, { status: filter, limit: 200 });
      const res = await fetch(`/api/bug-bounty/admin/reports?${q}`, fetchOpts);
      const data = (await res.json()) as { error?: string; reports?: ReportRow[] };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to load list');
        setReports([]);
        return;
      }
      setReports(
        (data.reports ?? []).map((row) => ({
          ...row,
          attachments: row.attachments ?? [],
          rejectionComment: row.rejectionComment ?? null,
          awaitingReplyFromStatus: row.awaitingReplyFromStatus ?? null,
        })),
      );
    } finally {
      setListLoading(false);
    }
  }, [expectedScope, filter]);

  useEffect(() => {
    if (!authedScope || section !== 'reports') return;
    void loadReports();
  }, [authedScope, section, loadReports]);

  const loadParticipants = useCallback(async () => {
    setParticipantsLoading(true);
    try {
      const q = buildAdminQuery(expectedScope, { limit: 2000 });
      const res = await fetch(`/api/bug-bounty/admin/participants?${q}`, fetchOpts);
      const data = (await res.json()) as { error?: string; participants?: ParticipantRow[] };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to load participants');
        setParticipants([]);
        return;
      }
      setParticipants(data.participants ?? []);
    } finally {
      setParticipantsLoading(false);
    }
  }, [expectedScope]);

  useEffect(() => {
    if (!authedScope || section !== 'participants') return;
    void loadParticipants();
  }, [authedScope, section, loadParticipants]);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const q = buildAdminQuery(expectedScope, {});
      const res = await fetch(`/api/bug-bounty/admin/stats?${q}`, fetchOpts);
      const data = (await res.json()) as { error?: string } & Partial<StatsPayload>;
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to load statistics');
        setStats(null);
        return;
      }
      setStats({
        totalReports: data.totalReports ?? 0,
        currentByStatus: data.currentByStatus ?? {
          pending: 0,
          onFinal: 0,
          accepted: 0,
          rejected: 0,
          awaitingResponse: 0,
        },
        reportsByDay: data.reportsByDay ?? [],
        participants: data.participants ?? [],
      });
    } finally {
      setStatsLoading(false);
    }
  }, [expectedScope]);

  useEffect(() => {
    if (!authedScope || section !== 'stats') return;
    void loadStats();
  }, [authedScope, section, loadStats]);

  const loadMiniappLeads = useCallback(async () => {
    setMiniappLeadsLoading(true);
    try {
      const res = await fetch('/api/bug-bounty/admin/miniapp-leads?limit=5000', fetchOpts);
      const data = (await res.json()) as { error?: string; leads?: MiniappLeadRow[] };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to load mini-app leads');
        setMiniappLeads([]);
        return;
      }
      setMiniappLeads(data.leads ?? []);
    } finally {
      setMiniappLeadsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authedScope || section !== 'miniapp_leads') return;
    void loadMiniappLeads();
  }, [authedScope, section, loadMiniappLeads]);

  const handleLogout = async () => {
    try {
      await fetch('/api/bug-bounty/admin/logout', { ...fetchOpts, method: 'POST' });
    } finally {
      router.replace('/admin/bug-bounty/login');
    }
  };

  const patchReport = async (
    id: string,
    status: 'QA_ACCEPTED' | 'ACCEPTED' | 'REJECTED' | 'PENDING',
    rejectionCommentForReject?: string | null,
  ): Promise<boolean> => {
    setActingId(id);
    try {
      const body: { status: string; rejectionComment?: string | null } = { status };
      if (status === 'REJECTED') {
        body.rejectionComment = rejectionCommentForReject ?? null;
      }
      const res = await fetch(`/api/bug-bounty/admin/reports/${encodeURIComponent(id)}`, {
        ...fetchOpts,
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to update');
        return false;
      }
      await loadReports();
      return true;
    } finally {
      setActingId(null);
    }
  };

  const confirmReject = async () => {
    if (!rejectTarget) return;
    const ok = await patchReport(rejectTarget.id, 'REJECTED', rejectComment.trim() || null);
    if (ok) {
      setRejectTarget(null);
      setRejectComment('');
    }
  };

  const confirmResetPassword = async () => {
    if (!resetTarget) return;
    if (resetPassword.length < MIN_PARTICIPANT_PASSWORD) {
      toast.error(`Password must be at least ${MIN_PARTICIPANT_PASSWORD} characters`);
      return;
    }
    if (resetPassword !== resetPasswordConfirm) {
      toast.error('Passwords do not match');
      return;
    }
    setResetSubmitting(true);
    try {
      const res = await fetch(
        `/api/bug-bounty/admin/participants/${encodeURIComponent(resetTarget.id)}`,
        {
          ...fetchOpts,
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: resetPassword }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to change password');
        return;
      }
      toast.success('Password updated — share it with the participant through a separate channel');
      setResetTarget(null);
      setResetPassword('');
      setResetPasswordConfirm('');
      await loadParticipants();
    } finally {
      setResetSubmitting(false);
    }
  };

  // Основной wordmark продукта (как в шапке публичных страниц). Только для известных slug;
  // иначе в заголовке остаётся текстовое имя из БД.
  const productMainLogo = useMemo(() => {
    if (expectedScope.kind === 'root' || expectedScope.kind === 'competition') return null;
    const slug = expectedScope.productSlug;
    if (!isBugBountyPublicProductSlug(slug)) return null;
    const theme = getBugBountyProductTheme(slug);
    return {
      src: theme.brandMainLogoSrc,
      alt: theme.brandMainLogoAlt,
      imgClassName: theme.brandMainLogoImgClassName,
    };
  }, [expectedScope]);

  if (sessionLoading || !authedScope) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-zinc-500">
        Checking session…
      </div>
    );
  }

  const sectionLabel = (s: AdminSection): string => {
    switch (s) {
      case 'reports':
        return 'Reports';
      case 'participants':
        return 'Participants';
      case 'miniapp_leads':
        return 'MTV Leads';
      case 'stats':
        return 'Statistics';
      case 'products':
        return 'Products';
      case 'competitions':
        return 'Competitions';
      case 'platform':
        return 'Platform';
      case 'moderate':
        return 'Moderation';
      case 'tools':
        return 'Tools';
      case 'submissions':
        return 'Solutions';
      case 'partnerships':
        return 'Partnerships';
      case 'collaboration_applications':
        return 'Collab forms';
      case 'vacancy_applications':
        return 'Applications';
      case 'partner_vacancies':
        return 'Partner jobs';
      case 'seasons':
        return 'Seasons';
      case 'admins':
        return 'Admins';
      case 'platform_users':
        return 'Users';
    }
  };

  return (
    <>
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <div className="flex flex-col gap-3 border-b border-zinc-800 pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <AdminPanelHeading scope={expectedScope} productMainLogo={productMainLogo} />
            <ScopeBreadcrumbs scope={expectedScope} sessionScopeKind={sessionScopeKind} />
          </div>
          <Button
            type="button"
            variant="outline"
            className="border-zinc-700 text-zinc-200"
            onClick={() => void handleLogout()}
          >
            Log out
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-zinc-800/80 pb-4">
          {availableSections.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSection(s)}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm transition-colors',
                section === s
                  ? 'bg-zinc-100 text-zinc-900'
                  : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-800',
              )}
            >
              {sectionLabel(s)}
            </button>
          ))}
        </div>

        {section === 'reports' ? (
          <ReportsSection
            scope={expectedScope}
            reports={reports}
            listLoading={listLoading}
            filter={filter}
            setFilter={setFilter}
            loadReports={loadReports}
            actingId={actingId}
            setMediaViewer={setMediaViewer}
            patchReport={patchReport}
            setRejectTarget={(t) => {
              setRejectTarget(t);
              setRejectComment('');
            }}
          />
        ) : section === 'participants' ? (
          <ParticipantsSection
            participants={participants}
            participantsLoading={participantsLoading}
            loadParticipants={loadParticipants}
            onResetPassword={(p) => {
              setResetTarget(p);
              setResetPassword('');
              setResetPasswordConfirm('');
            }}
          />
        ) : section === 'miniapp_leads' ? (
          <MiniappLeadsSection
            miniappLeads={miniappLeads}
            miniappLeadsLoading={miniappLeadsLoading}
            loadMiniappLeads={loadMiniappLeads}
          />
        ) : section === 'stats' ? (
          <StatsSection stats={stats} statsLoading={statsLoading} loadStats={loadStats} />
        ) : section === 'products' ? (
          <AdminProductsTab />
        ) : section === 'competitions' ? (
          <AdminCompetitionsTab />
        ) : section === 'platform_users' ? (
          <div className="space-y-3">
            <p className="text-sm text-zinc-500">
              Everyone registered on HackPlatform (User table). Filter by
              competition or role.
            </p>
            <AdminPlatformUsersTab />
          </div>
        ) : section === 'platform' ? (
          <AdminPlatformHubTab />
        ) : section === 'moderate' ? (
          <AdminPlatformModerateTab />
        ) : section === 'tools' ? (
          <AdminPlatformToolsTab />
        ) : section === 'submissions' ? (
          <AdminPlatformSubmissionsTab />
        ) : section === 'partnerships' ? (
          <AdminPartnershipsTab />
        ) : section === 'collaboration_applications' ? (
          <AdminCollaborationApplicationsTab />
        ) : section === 'vacancy_applications' ? (
          <AdminVacancyApplicationsTab />
        ) : section === 'partner_vacancies' ? (
          <AdminPartnerVacanciesTab />
        ) : section === 'seasons' && expectedScope.kind === 'product' ? (
          <AdminSeasonsTab
            productId={expectedScope.productId}
            productSlug={expectedScope.productSlug}
            canManage
          />
        ) : section === 'admins' && expectedScope.kind === 'root' ? (
          <AdminAccountsTab scope={expectedScope} />
        ) : null}
      </div>

      <Dialog open={mediaViewer !== null} onOpenChange={(o) => !o && setMediaViewer(null)}>
        <DialogContent
          className={cn(
            'h-[100dvh] max-h-[100dvh] w-screen max-w-[100vw] gap-0 overflow-hidden border-0 bg-zinc-950 p-0 shadow-2xl',
            'left-0 top-0 translate-x-0 translate-y-0 rounded-none sm:left-0 sm:top-0 sm:max-w-[100vw] sm:translate-x-0 sm:translate-y-0',
          )}
          aria-describedby={undefined}
        >
          {mediaViewer ? (
            <>
              <DialogTitle className="sr-only">{mediaViewer.name}</DialogTitle>
              <div className="flex h-[calc(100dvh-3rem)] min-h-0 w-full items-center justify-center p-3 pt-14">
                {mediaViewer.kind === 'image' ? (
                  // eslint-disable-next-line @next/next/no-img-element -- fullscreen viewer
                  <img
                    src={mediaViewer.url}
                    alt={mediaViewer.name}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <video
                    src={mediaViewer.url}
                    controls
                    playsInline
                    className="max-h-full max-w-full"
                    preload="metadata"
                  />
                )}
              </div>
              <p className="absolute bottom-3 left-1/2 max-w-[min(90vw,32rem)] -translate-x-1/2 truncate px-2 text-center text-xs text-zinc-500">
                {mediaViewer.name}
              </p>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={rejectTarget !== null}
        onOpenChange={(o) => {
          if (!o) {
            setRejectTarget(null);
            setRejectComment('');
          }
        }}
      >
        <DialogContent className="border-zinc-800 bg-zinc-900 text-zinc-100 sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject report</DialogTitle>
            <DialogDescription className="text-zinc-400">
              {rejectTarget ? (
                <>
                  <span className="font-medium text-zinc-300">{rejectTarget.title}</span>
                  <span className="mt-2 block">
                    The participant will see this comment next to the report in My Reports
                    (optional).
                  </span>
                </>
              ) : null}
            </DialogDescription>
          </DialogHeader>
          <textarea
            value={rejectComment}
            onChange={(e) => setRejectComment(e.target.value)}
            placeholder="e.g. duplicate, cannot reproduce, out of scope…"
            rows={4}
            maxLength={2000}
            className="w-full resize-none rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
          />
          <p className="text-xs text-zinc-500">{rejectComment.length} / 2000</p>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              className="border-zinc-600"
              onClick={() => {
                setRejectTarget(null);
                setRejectComment('');
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={actingId !== null && rejectTarget !== null && actingId === rejectTarget.id}
              onClick={() => void confirmReject()}
            >
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={resetTarget !== null}
        onOpenChange={(o) => {
          if (!o) {
            setResetTarget(null);
            setResetPassword('');
            setResetPasswordConfirm('');
          }
        }}
      >
        <DialogContent className="border-zinc-800 bg-zinc-900 text-zinc-100 sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reset participant password</DialogTitle>
            <DialogDescription className="text-zinc-400">
              {resetTarget ? (
                <>
                  <span className="font-medium text-zinc-300">{resetTarget.displayName}</span>
                  <span className="mt-1 block text-sm">{resetTarget.email}</span>
                  <span className="mt-3 block">
                    Set a new password and share it with the participant through a secure channel.
                  </span>
                </>
              ) : null}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <input
              type="password"
              autoComplete="new-password"
              placeholder={`New password (at least ${MIN_PARTICIPANT_PASSWORD} characters)`}
              value={resetPassword}
              onChange={(e) => setResetPassword(e.target.value)}
              disabled={resetSubmitting}
              className="h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
            />
            <input
              type="password"
              autoComplete="new-password"
              placeholder="Confirm password"
              value={resetPasswordConfirm}
              onChange={(e) => setResetPasswordConfirm(e.target.value)}
              disabled={resetSubmitting}
              className="h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              className="border-zinc-600"
              disabled={resetSubmitting}
              onClick={() => {
                setResetTarget(null);
                setResetPassword('');
                setResetPasswordConfirm('');
              }}
            >
              Cancel
            </Button>
            <Button type="button" disabled={resetSubmitting} onClick={() => void confirmResetPassword()}>
              {resetSubmitting ? 'Saving…' : 'Save password'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function AdminPanelHeading({
  scope,
  productMainLogo,
}: {
  scope: AdminScope;
  productMainLogo: { src: string; alt: string; imgClassName: string } | null;
}) {
  if (scope.kind === 'root') {
    return (
      <h1 className="text-lg font-semibold text-zinc-100">Bug Bounty — root moderation</h1>
    );
  }

  if (scope.kind === 'competition') {
    return (
      <h1 className="text-lg font-semibold text-zinc-100">Competitions — administration</h1>
    );
  }

  if (productMainLogo) {
    return (
      <h1 className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-lg font-semibold text-zinc-100">
        {/* eslint-disable-next-line @next/next/no-img-element -- тот же wordmark, что на публичных страницах (/public) */}
        <img
          src={productMainLogo.src}
          alt={productMainLogo.alt}
          className={cn(productMainLogo.imgClassName, 'shrink-0')}
          draggable={false}
        />
        {scope.kind === 'season' ? (
          <>
            <span className="shrink-0 text-zinc-600" aria-hidden>
              ·
            </span>
            <span className="min-w-0 truncate text-zinc-100">{scope.seasonName}</span>
          </>
        ) : null}
      </h1>
    );
  }

  if (scope.kind === 'product') {
    return <h1 className="text-lg font-semibold text-zinc-100">{scope.productName}</h1>;
  }

  return (
    <h1 className="text-lg font-semibold text-zinc-100">
      {scope.productName} · {scope.seasonName}
    </h1>
  );
}

/**
 * Хлебные крошки. Показываем только то, по чему сессия может реально перейти.
 *
 * - Если сессия root и URL уводит в дочернюю панель — рисуем полный путь со ссылками
 *   («Root / Finam X / Season N»), чтобы можно было «подняться обратно».
 * - Если сессия продуктовая или сезонная и URL — её собственная домашняя страница,
 *   крошки не рисуем вообще: ссылки никуда не ведут (бэк всё равно развернёт),
 *   а заголовок панели уже сообщает, где мы находимся.
 * - Промежуточный случай (продуктовый, провалившийся в сезон своего продукта) —
 *   оставляем кликабельным только своего родителя; «Root» прячем.
 */
function ScopeBreadcrumbs({
  scope,
  sessionScopeKind,
}: {
  scope: AdminScope;
  sessionScopeKind: SessionScopeKind | null;
}) {
  if (scope.kind === 'root') return null;
  if (!sessionScopeKind) return null;

  const canVisitRoot = sessionScopeKind === 'root';
  // На страницу продукта могут зайти root и сам продуктовый админ.
  // Сезонный туда не имеет доступа — поэтому ссылку ему не даём.
  const canVisitProductLink =
    scope.kind === 'season' && (sessionScopeKind === 'root' || sessionScopeKind === 'product');

  // Если у пользователя нет ни одной кликабельной ступени и он стоит на «своей» странице,
  // ничего полезного крошки не дают — не рисуем их, чтобы не тратить вертикальный воздух.
  if (!canVisitRoot && !canVisitProductLink) return null;

  return (
    <nav className="mt-2 flex flex-wrap items-center gap-1 text-xs text-zinc-500">
      {canVisitRoot ? (
        <>
          <Link href="/admin/bug-bounty" className="hover:text-zinc-300 hover:underline">
            Root
          </Link>
          <span>/</span>
        </>
      ) : null}
      {scope.kind === 'season' ? (
        <>
          {canVisitProductLink ? (
            <Link
              href={`/admin/bug-bounty/${encodeURIComponent(scope.productSlug)}`}
              className="hover:text-zinc-300 hover:underline"
            >
              {scope.productName}
            </Link>
          ) : (
            <span className="text-zinc-300">{scope.productName}</span>
          )}
          <span>/</span>
          <span className="text-zinc-300">{scope.seasonName}</span>
        </>
      ) : scope.kind === 'product' ? (
        <span className="text-zinc-300">{scope.productName}</span>
      ) : null}
    </nav>
  );
}

function AdminReportQuestionnaireBlock({ q }: { q: BugBountyReportQuestionnaireV1 }) {
  const notProvided = '—';
  const rows: [string, string][] = [
    ['Brief summary', q.briefSummary],
    ['Steps to reproduce', q.stepsToReproduce],
    ['Expected', q.expectedBehavior],
    ['Actual', q.actualBehavior],
    ['Device and OS', (q.deviceAndOs ?? '').trim() || notProvided],
    ['Browser / app version', (q.browserOrAppVersion ?? '').trim() || notProvided],
    ['Region', (q.region ?? '').trim() || notProvided],
    [
      'VPN / proxy',
      q.usesVpnOrProxy === 'yes' || q.usesVpnOrProxy === 'no'
        ? vpnAnswerLabel(q.usesVpnOrProxy)
        : notProvided,
    ],
    ['Date and time of occurrence', (q.occurredAtLocal ?? '').trim() || notProvided],
  ];
  return (
    <div className="mt-2 max-h-[min(70vh,720px)] overflow-y-auto rounded-md border border-zinc-800/90 bg-black/35 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">Questionnaire (desktop)</p>
      <dl className="mt-2 space-y-3 text-xs text-zinc-200">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="font-medium text-zinc-400">{k}</dt>
            <dd className="mt-0.5 whitespace-pre-wrap text-zinc-300">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

type ReportsSectionProps = {
  scope: AdminScope;
  reports: ReportRow[];
  listLoading: boolean;
  filter: Filter;
  setFilter: (f: Filter) => void;
  loadReports: () => Promise<void>;
  actingId: string | null;
  setMediaViewer: (m: { url: string; kind: 'image' | 'video'; name: string } | null) => void;
  patchReport: (
    id: string,
    status: 'QA_ACCEPTED' | 'ACCEPTED' | 'REJECTED' | 'PENDING',
  ) => Promise<boolean>;
  setRejectTarget: (t: { id: string; title: string }) => void;
};

function ReportsSection({
  scope,
  reports,
  listLoading,
  filter,
  setFilter,
  loadReports,
  actingId,
  setMediaViewer,
  patchReport,
  setRejectTarget,
}: ReportsSectionProps) {
  const [threadPanelForId, setThreadPanelForId] = useState<string | null>(null);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {STATUS_TAB.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setFilter(t.value)}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm transition-colors',
              filter === t.value
                ? 'bg-zinc-100 text-zinc-900'
                : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-800',
            )}
          >
            {t.label}
          </button>
        ))}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-zinc-400"
          disabled={listLoading}
          onClick={() => void loadReports()}
        >
          Refresh
        </Button>
      </div>

      {listLoading && reports.length === 0 ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : reports.length === 0 ? (
        <p className="text-sm text-zinc-500">No reports in this filter.</p>
      ) : (
        <ul className="space-y-3">
          {reports.map((r) => {
            const busy = actingId === r.id;
            const decisionBase =
              r.status === 'AWAITING_RESPONSE'
                ? r.awaitingReplyFromStatus === 'QA_ACCEPTED'
                  ? 'QA_ACCEPTED'
                  : 'PENDING'
                : r.status;
            return (
              <li
                key={r.id}
                className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 text-sm text-zinc-200"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={cn('rounded px-2 py-0.5 text-xs font-medium', statusClass(r.status))}>
                        {reportStatusBadgeLabel(r.status)}
                      </span>
                      <span className="text-xs text-zinc-500">
                        {new Date(r.createdAt).toLocaleString('ru-RU')}
                      </span>
                      {scope.kind === 'root' && r.productName ? (
                        <span className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300">
                          {r.productName}
                          {r.seasonName ? ` · ${r.seasonName}` : ''}
                        </span>
                      ) : null}
                      {scope.kind === 'product' && r.seasonName ? (
                        <span className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300">
                          {r.seasonName}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 font-medium text-zinc-100">{r.title}</p>
                    {r.status === 'REJECTED' && r.rejectionComment ? (
                      <p className="mt-2 rounded-md bg-red-950/40 px-2 py-1.5 text-xs text-red-100/90 ring-1 ring-red-500/25">
                        <span className="font-medium text-red-200/90">Comment to participant: </span>
                        {r.rejectionComment}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs text-zinc-500">
                      {r.participant.displayName} · {r.participant.email} · {r.participant.phone}
                    </p>
                    {r.moderationLogs.length > 0 ? (
                      <div className="mt-3 rounded-md border border-zinc-800/90 bg-zinc-950/50 px-3 py-2">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                          Who changed status
                        </p>
                        <ul className="mt-2 space-y-2 text-xs text-zinc-400">
                          {r.moderationLogs.map((log) => (
                            <li key={log.id} className="border-l-2 border-zinc-700 pl-2">
                              <div className="text-[11px] text-zinc-500">
                                {new Date(log.createdAt).toLocaleString('ru-RU')}
                              </div>
                              <div className="text-zinc-200">
                                <span className="font-medium text-zinc-100">
                                  {moderationActorCaption(log)}
                                </span>
                                : {moderationStatusLabel(log.fromStatus)} →{' '}
                                {moderationStatusLabel(log.toStatus)}
                              </div>
                              {log.toStatus === 'REJECTED' && log.rejectionComment ? (
                                <p className="mt-1 text-[11px] text-red-200/85">
                                  Comment: {log.rejectionComment}
                                </p>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    <BugBountyAdminReportThreadBlock
                      reportId={r.id}
                      expanded={threadPanelForId === r.id}
                      onExpandedChange={(next) => setThreadPanelForId(next ? r.id : null)}
                      canWrite={r.status !== 'ACCEPTED' && r.status !== 'REJECTED'}
                      onPosted={() => void loadReports()}
                    />
                    {r.attachments.length > 0 ? (
                      <div className="mt-3 rounded-lg border border-zinc-800/80 bg-black/25 p-3">
                        <p className="mb-2 text-xs font-medium text-zinc-400">
                          Attachments{' '}
                          <span className="font-normal text-zinc-500">({r.attachments.length})</span>
                        </p>
                        <ul className="flex max-w-full flex-row gap-3 overflow-x-auto overscroll-x-contain pb-1">
                          {r.attachments.map((att) => (
                            <li
                              key={att.id}
                              className="w-[min(100%,280px)] shrink-0 rounded-md border border-zinc-800 bg-zinc-950/80 p-2"
                            >
                              <div className="mb-2 flex items-center justify-between gap-2">
                                <p
                                  className="min-w-0 truncate text-[11px] text-zinc-500"
                                  title={att.name}
                                >
                                  {att.name}
                                </p>
                                <button
                                  type="button"
                                  className="flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                                  onClick={() =>
                                    setMediaViewer({
                                      url: att.url,
                                      kind: att.kind === 'video' ? 'video' : 'image',
                                      name: att.name,
                                    })
                                  }
                                >
                                  <Maximize2 className="size-3" aria-hidden />
                                  Full screen
                                </button>
                              </div>
                              {att.kind === 'image' ? (
                                <button
                                  type="button"
                                  className="block w-full cursor-zoom-in text-left"
                                  onClick={() =>
                                    setMediaViewer({
                                      url: att.url,
                                      kind: 'image',
                                      name: att.name,
                                    })
                                  }
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element -- same-origin admin attachment URL */}
                                  <img
                                    src={att.url}
                                    alt={att.name}
                                    className="max-h-52 w-full rounded object-contain"
                                  />
                                </button>
                              ) : (
                                <div className="space-y-1.5">
                                  <video
                                    src={att.url}
                                    controls
                                    className="max-h-52 w-full rounded bg-black"
                                    preload="metadata"
                                  />
                                </div>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {r.status !== 'ACCEPTED' && r.status !== 'REJECTED' ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="border-violet-500/45 text-violet-200 hover:bg-violet-950/35"
                        onClick={() => setThreadPanelForId((cur) => (cur === r.id ? null : r.id))}
                      >
                        {threadPanelForId === r.id ? 'Hide chat' : 'Chat'}
                      </Button>
                    ) : null}
                    {decisionBase === 'PENDING' ? (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          className="bg-emerald-700 text-white hover:bg-emerald-600"
                          disabled={busy}
                          onClick={() => void patchReport(r.id, 'QA_ACCEPTED')}
                        >
                          To final review
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="border-zinc-500 text-zinc-100 hover:bg-zinc-800"
                          disabled={busy}
                          onClick={() => void patchReport(r.id, 'ACCEPTED')}
                        >
                          Accept immediately
                        </Button>
                      </>
                    ) : null}
                    {decisionBase === 'QA_ACCEPTED' ? (
                      <Button
                        type="button"
                        size="sm"
                        className="bg-emerald-700 text-white hover:bg-emerald-600"
                        disabled={busy}
                        onClick={() => void patchReport(r.id, 'ACCEPTED')}
                      >
                        Accept
                      </Button>
                    ) : null}
                    {r.status !== 'REJECTED' ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={busy}
                        onClick={() => setRejectTarget({ id: r.id, title: r.title })}
                      >
                        Reject
                      </Button>
                    ) : null}
                    {r.status !== 'PENDING' ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="border-zinc-600"
                        disabled={busy}
                        onClick={() => void patchReport(r.id, 'PENDING')}
                      >
                        To queue
                      </Button>
                    ) : null}
                  </div>
                </div>
                <div className="mt-3 border-t border-zinc-800/80 pt-3">
                  <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                    Description and questionnaire
                  </p>
                  {(() => {
                    const q = parseBugBountyQuestionnaireJson(r.questionnaire);
                    if (q) return <AdminReportQuestionnaireBlock q={q} />;
                    if (r.description?.trim()) {
                      return (
                        <pre className="max-h-[min(70vh,720px)] overflow-y-auto whitespace-pre-wrap rounded-md bg-black/40 p-3 text-xs text-zinc-300">
                          {r.description}
                        </pre>
                      );
                    }
                    return <p className="text-xs text-zinc-500">Report text not provided.</p>;
                  })()}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

type ParticipantsSortKey =
  | 'displayName'
  | 'email'
  | 'phone'
  | 'reportsTotal'
  | 'reportsOnFinal'
  | 'reportsAccepted'
  | 'createdAt';

const PARTICIPANTS_DEFAULT_DIR: Record<ParticipantsSortKey, SortDir> = {
  displayName: 'asc',
  email: 'asc',
  phone: 'asc',
  reportsTotal: 'desc',
  reportsOnFinal: 'desc',
  reportsAccepted: 'desc',
  createdAt: 'desc',
};

function ParticipantsSection({
  participants,
  participantsLoading,
  loadParticipants,
  onResetPassword,
}: {
  participants: ParticipantRow[];
  participantsLoading: boolean;
  loadParticipants: () => Promise<void>;
  onResetPassword: (p: ParticipantRow) => void;
}) {
  const [sort, setSort] = useState<{ key: ParticipantsSortKey; dir: SortDir }>({
    key: 'createdAt',
    dir: 'desc',
  });
  const [search, setSearch] = useState('');

  const handleSort = (key: ParticipantsSortKey) => {
    setSort((prev) => nextSortState(prev, key, PARTICIPANTS_DEFAULT_DIR[key]));
  };

  const filteredSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? participants.filter(
          (p) =>
            p.displayName.toLowerCase().includes(q) ||
            p.email.toLowerCase().includes(q) ||
            p.phone.toLowerCase().includes(q),
        )
      : participants.slice();

    const dir = sort.dir === 'asc' ? 1 : -1;
    filtered.sort((a, b) => {
      let cmp = 0;
      switch (sort.key) {
        case 'displayName':
        case 'email':
        case 'phone':
          cmp = a[sort.key].localeCompare(b[sort.key], 'ru');
          break;
        case 'reportsTotal':
        case 'reportsOnFinal':
        case 'reportsAccepted':
          cmp = a[sort.key] - b[sort.key];
          break;
        case 'createdAt':
          cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
      }
      if (cmp === 0) {
        cmp = a.displayName.localeCompare(b.displayName, 'ru');
      }
      return cmp * dir;
    });
    return filtered;
  }, [participants, sort, search]);

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            aria-hidden
            className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, phone"
            className="h-9 w-full rounded-md border border-zinc-700 bg-zinc-950 pl-8 pr-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
          />
        </div>
        <div className="flex items-center gap-3">
          <p className="text-sm text-zinc-500">
            {search.trim() ? (
              <>
                Found: <span className="text-zinc-300">{filteredSorted.length}</span> /{' '}
                {participants.length}
              </>
            ) : (
              <>
                Total: <span className="text-zinc-300">{participants.length}</span>
              </>
            )}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-zinc-400"
            disabled={participantsLoading}
            onClick={() => void loadParticipants()}
          >
            Refresh
          </Button>
        </div>
      </div>

      {participantsLoading && participants.length === 0 ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : participants.length === 0 ? (
        <p className="text-sm text-zinc-500">No one has registered yet.</p>
      ) : filteredSorted.length === 0 ? (
        <p className="text-sm text-zinc-500">No matches for query &quot;{search.trim()}&quot;.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full min-w-[980px] border-collapse text-left text-sm text-zinc-200">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                <SortableTh sortKey="displayName" current={sort} onSort={handleSort}>
                  Name
                </SortableTh>
                <SortableTh sortKey="email" current={sort} onSort={handleSort}>
                  Email
                </SortableTh>
                <SortableTh sortKey="phone" current={sort} onSort={handleSort}>
                  Phone
                </SortableTh>
                <SortableTh
                  sortKey="reportsTotal"
                  current={sort}
                  onSort={handleSort}
                  title="All submitted reports"
                >
                  Total
                </SortableTh>
                <SortableTh
                  sortKey="reportsOnFinal"
                  current={sort}
                  onSort={handleSort}
                  title="Awaiting final decision (not yet credited)"
                >
                  Final review
                </SortableTh>
                <SortableTh
                  sortKey="reportsAccepted"
                  current={sort}
                  onSort={handleSort}
                  title="Finally accepted"
                >
                  Accepted
                </SortableTh>
                <th className="px-3 py-2 font-medium">Password</th>
                <SortableTh sortKey="createdAt" current={sort} onSort={handleSort}>
                  Registration
                </SortableTh>
                <th className="px-3 py-2 font-medium">Key</th>
                <th className="px-3 py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSorted.map((p) => (
                <tr key={p.id} className="border-b border-zinc-800/80 last:border-0 hover:bg-zinc-900/30">
                  <td className="max-w-[140px] truncate px-3 py-2 font-medium text-zinc-100" title={p.displayName}>
                    {p.displayName}
                  </td>
                  <td className="max-w-[180px] truncate px-3 py-2 text-zinc-300" title={p.email}>
                    {p.email}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-zinc-400">{p.phone}</td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums text-zinc-400">{p.reportsTotal}</td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums text-sky-300/90">
                    {p.reportsOnFinal}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums text-emerald-300/90">
                    {p.reportsAccepted}
                  </td>
                  <td className="px-3 py-2 text-zinc-400">{p.hasPassword ? 'yes' : 'no'}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-zinc-500">
                    {new Date(p.createdAt).toLocaleString('ru-RU')}
                  </td>
                  <td
                    className="max-w-[100px] cursor-default truncate px-3 py-2 font-mono text-xs text-zinc-500"
                    title={p.participantKey}
                  >
                    {p.participantKey}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="border-zinc-600 text-xs"
                      onClick={() => onResetPassword(p)}
                    >
                      Reset password
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function MiniappLeadsSection({
  miniappLeads,
  miniappLeadsLoading,
  loadMiniappLeads,
}: {
  miniappLeads: MiniappLeadRow[];
  miniappLeadsLoading: boolean;
  loadMiniappLeads: () => Promise<void>;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-zinc-500">
          Registrations in HackPlatform Collab mini-app (role at form submission). Total:{' '}
          <span className="text-zinc-300">{miniappLeads.length}</span>
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-zinc-400"
          disabled={miniappLeadsLoading}
          onClick={() => void loadMiniappLeads()}
        >
          Refresh
        </Button>
      </div>

      {miniappLeadsLoading && miniappLeads.length === 0 ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : miniappLeads.length === 0 ? (
        <p className="text-sm text-zinc-500">No registered leads yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full min-w-[920px] border-collapse text-left text-sm text-zinc-200">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">Email</th>
                <th className="px-3 py-2 font-medium">Phone</th>
                <th className="px-3 py-2 font-medium">Role</th>
                <th className="px-3 py-2 font-medium">Channel / ID</th>
                <th className="px-3 py-2 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {miniappLeads.map((row) => (
                <tr key={row.id} className="border-b border-zinc-800/80 last:border-0 hover:bg-zinc-900/30">
                  <td className="max-w-[140px] truncate px-3 py-2 font-medium text-zinc-100" title={row.name ?? ''}>
                    {row.name ?? '—'}
                  </td>
                  <td className="max-w-[200px] truncate px-3 py-2 text-zinc-300" title={row.email}>
                    {row.email}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-zinc-400">{row.phone ?? '—'}</td>
                  <td className="max-w-[200px] px-3 py-2 text-zinc-200" title={row.role}>
                    <span className="font-medium text-zinc-100">{miniappRoleTitle(row.role)}</span>
                    <span className="ml-1.5 text-xs text-zinc-500">({row.role})</span>
                  </td>
                  <td className="max-w-[220px] px-3 py-2 font-mono text-xs text-zinc-500">
                    {row.channel === 'telegram' && row.telegramId ? (
                      <span title={`Telegram ${row.telegramId}`}>TG · {row.telegramId}</span>
                    ) : row.webClientId ? (
                      <span title={row.webClientId}>Web · {row.webClientId.slice(0, 8)}…</span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-zinc-500">
                    {new Date(row.createdAt).toLocaleString('ru-RU')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

type StatsParticipantsSortKey =
  | 'displayName'
  | 'email'
  | 'awaiting'
  | 'accepted'
  | 'rejected'
  | 'total';

const STATS_PARTICIPANTS_DEFAULT_DIR: Record<StatsParticipantsSortKey, SortDir> = {
  displayName: 'asc',
  email: 'asc',
  awaiting: 'desc',
  accepted: 'desc',
  rejected: 'desc',
  total: 'desc',
};

function StatsSection({
  stats,
  statsLoading,
  loadStats,
}: {
  stats: StatsPayload | null;
  statsLoading: boolean;
  loadStats: () => Promise<void>;
}) {
  const [participantsSort, setParticipantsSort] = useState<{
    key: StatsParticipantsSortKey;
    dir: SortDir;
  }>({ key: 'total', dir: 'desc' });

  const handleParticipantsSort = (key: StatsParticipantsSortKey) => {
    setParticipantsSort((prev) =>
      nextSortState(prev, key, STATS_PARTICIPANTS_DEFAULT_DIR[key]),
    );
  };

  const sortedStatsParticipants = useMemo(() => {
    if (!stats) return [];
    const arr = [...stats.participants];
    const dir = participantsSort.dir === 'asc' ? 1 : -1;
    arr.sort((a, b) => {
      let cmp = 0;
      switch (participantsSort.key) {
        case 'displayName':
        case 'email':
          cmp = a[participantsSort.key].localeCompare(b[participantsSort.key], 'ru');
          break;
        case 'awaiting':
        case 'accepted':
        case 'rejected':
        case 'total':
          cmp = a[participantsSort.key] - b[participantsSort.key];
          break;
      }
      if (cmp === 0) {
        cmp = a.displayName.localeCompare(b.displayName, 'ru');
      }
      return cmp * dir;
    });
    return arr;
  }, [stats, participantsSort]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-zinc-500">
          Summary of reports and participants (data at time of load).
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-zinc-400"
          disabled={statsLoading}
          onClick={() => void loadStats()}
        >
          Refresh
        </Button>
      </div>

      {statsLoading && stats === null ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : stats ? (
        <div className="space-y-8">
          <div>
            <h2 className="text-sm font-medium text-zinc-300">Total submitted</h2>
            <p className="mt-1 text-3xl font-semibold tabular-nums text-zinc-100">{stats.totalReports}</p>
          </div>

          <div>
            <h2 className="text-sm font-medium text-zinc-300">Current by status</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {[
                { label: 'New (PENDING)', value: stats.currentByStatus.pending, className: 'text-amber-200' },
                { label: 'Final review', value: stats.currentByStatus.onFinal, className: 'text-sky-200' },
                {
                  label: 'Awaiting response',
                  value: stats.currentByStatus.awaitingResponse ?? 0,
                  className: 'text-violet-200',
                },
                { label: 'Accepted', value: stats.currentByStatus.accepted, className: 'text-emerald-200' },
                { label: 'Rejected', value: stats.currentByStatus.rejected, className: 'text-red-200' },
              ].map((c) => (
                <div
                  key={c.label}
                  className="rounded-lg border border-zinc-800 bg-zinc-900/50 px-3 py-3 text-sm"
                >
                  <p className="text-xs text-zinc-500">{c.label}</p>
                  <p className={cn('mt-1 text-2xl font-semibold tabular-nums', c.className)}>{c.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-medium text-zinc-300">Reports per day (by creation date, UTC)</h2>
            <div className="mt-3 max-h-56 overflow-auto rounded-lg border border-zinc-800">
              <table className="w-full min-w-[280px] border-collapse text-left text-sm text-zinc-200">
                <thead className="sticky top-0 bg-zinc-900/95 text-xs uppercase tracking-wide text-zinc-500">
                  <tr>
                    <th className="px-3 py-2 font-medium">Date</th>
                    <th className="px-3 py-2 font-medium">Count</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.reportsByDay.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="px-3 py-4 text-zinc-500">
                        No reports yet.
                      </td>
                    </tr>
                  ) : (
                    stats.reportsByDay.map((row) => (
                      <tr key={row.date} className="border-t border-zinc-800/80">
                        <td className="px-3 py-2 font-mono text-xs text-zinc-300">{row.date}</td>
                        <td className="px-3 py-2 tabular-nums text-zinc-200">{row.count}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-medium text-zinc-300">By participants</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Accepted — final status; pending — new and in final review (no final outcome yet);
              rejected — REJECTED.
            </p>
            <div className="mt-3 overflow-x-auto rounded-lg border border-zinc-800">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm text-zinc-200">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                    <SortableTh
                      sortKey="displayName"
                      current={participantsSort}
                      onSort={handleParticipantsSort}
                    >
                      Participant
                    </SortableTh>
                    <SortableTh
                      sortKey="email"
                      current={participantsSort}
                      onSort={handleParticipantsSort}
                    >
                      Email
                    </SortableTh>
                    <SortableTh
                      sortKey="awaiting"
                      current={participantsSort}
                      onSort={handleParticipantsSort}
                    >
                      Pending
                    </SortableTh>
                    <SortableTh
                      sortKey="accepted"
                      current={participantsSort}
                      onSort={handleParticipantsSort}
                    >
                      Accepted
                    </SortableTh>
                    <SortableTh
                      sortKey="rejected"
                      current={participantsSort}
                      onSort={handleParticipantsSort}
                    >
                      Rejected
                    </SortableTh>
                    <SortableTh
                      sortKey="total"
                      current={participantsSort}
                      onSort={handleParticipantsSort}
                    >
                      Total
                    </SortableTh>
                  </tr>
                </thead>
                <tbody>
                  {sortedStatsParticipants.map((p) => (
                    <tr
                      key={p.id}
                      className="border-b border-zinc-800/80 last:border-0 hover:bg-zinc-900/30"
                    >
                      <td className="max-w-[160px] truncate px-3 py-2 font-medium text-zinc-100" title={p.displayName}>
                        {p.displayName}
                      </td>
                      <td className="max-w-[200px] truncate px-3 py-2 text-zinc-400" title={p.email}>
                        {p.email}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 tabular-nums text-amber-200/90">{p.awaiting}</td>
                      <td className="whitespace-nowrap px-3 py-2 tabular-nums text-emerald-200/90">{p.accepted}</td>
                      <td className="whitespace-nowrap px-3 py-2 tabular-nums text-red-200/90">{p.rejected}</td>
                      <td className="whitespace-nowrap px-3 py-2 tabular-nums text-zinc-300">{p.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-zinc-500">No data.</p>
      )}
    </>
  );
}
