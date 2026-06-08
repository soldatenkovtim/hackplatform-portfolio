'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { adminFetchOpts } from '@/lib/admin-fetch-opts';

type ActivityStats = {
  participations: number;
  wins: number;
  solutions: number;
  totalScore: number;
  top3: number;
  top10: number;
  top50: number;
  top100: number;
};

type ParticipationPhase = 'upcoming' | 'active' | 'finished';

type CompetitionParticipation = {
  kind: 'competition';
  id: string;
  title: string;
  phase: ParticipationPhase;
  status: string;
  progressStatus?: string;
  score: number;
  scoringMode: 'score' | 'profit_loss';
  submissionsCount: number;
  appliedAt?: string;
  scoreHistory: Array<{
    score: number;
    changedAt: string;
    adminNote?: string;
  }>;
  position: number | null;
  rankLabel: string;
};

type BugBountyParticipation = {
  kind: 'bug_bounty';
  productSlug: string;
  productName: string;
  seasonId: string;
  seasonName: string;
  phase: ParticipationPhase;
  joinedAt?: string;
  reportsSent: number;
  reportsAccepted: number;
  leaderboardScore: number;
  position: number | null;
  rankLabel: string;
};

type User = {
  id: string;
  email: string;
  name: string | null;
  username: string | null;
  role: string;
  createdAt: string;
  activityStats?: ActivityStats;
  participations?: {
    competitions: CompetitionParticipation[];
    bugBounty: BugBountyParticipation[];
  };
};

type CompetitionOption = { id: string; title: string };

const PHASE_STYLES: Record<ParticipationPhase, string> = {
  active: 'bg-emerald-500/15 text-emerald-400 ring-emerald-500/30',
  upcoming: 'bg-amber-500/15 text-amber-400 ring-amber-500/30',
  finished: 'bg-zinc-500/15 text-zinc-400 ring-zinc-500/30',
};

const PHASE_LABEL: Record<ParticipationPhase, string> = {
  active: 'Active',
  upcoming: 'Upcoming',
  finished: 'Finished',
};

function PhaseBadge({ phase }: { phase: ParticipationPhase }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide ring-1 ring-inset ${PHASE_STYLES[phase]}`}
    >
      {PHASE_LABEL[phase]}
    </span>
  );
}

function RankHighlight({ position, rankLabel }: { position: number | null; rankLabel: string }) {
  const isWin = position === 1;
  const inTop =
    position != null && position > 1 && position <= 100;
  return (
    <span
      className={
        isWin
          ? 'font-medium text-emerald-400'
          : inTop
            ? 'font-medium text-sky-400'
            : 'text-zinc-400'
      }
    >
      {rankLabel}
    </span>
  );
}

function ParticipationRow({
  title,
  subtitle,
  phase,
  rankLabel,
  position,
  meta,
  historyLines,
}: {
  title: string;
  subtitle: string;
  phase: ParticipationPhase;
  rankLabel: string;
  position: number | null;
  meta: string;
  historyLines?: string[];
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2 rounded-md border border-zinc-800/80 bg-zinc-950/50 px-3 py-2">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-zinc-100">{title}</span>
          <PhaseBadge phase={phase} />
        </div>
        <p className="mt-0.5 text-xs text-zinc-500">{subtitle}</p>
        <p className="mt-1 text-xs text-zinc-500">{meta}</p>
        {historyLines && historyLines.length > 0 ? (
          <div className="mt-1.5 space-y-0.5">
            {historyLines.map((line, idx) => (
              <p key={`${title}-history-${idx}`} className="text-[11px] text-zinc-400">
                {line}
              </p>
            ))}
          </div>
        ) : null}
      </div>
      <div className="text-right text-sm">
        <RankHighlight position={position} rankLabel={rankLabel} />
      </div>
    </div>
  );
}

function formatCompetitionHistoryLine(
  item: { score: number; changedAt: string; adminNote?: string },
  scoringMode: 'score' | 'profit_loss',
): string {
  const changedAt = new Date(item.changedAt);
  const datePart = Number.isNaN(changedAt.getTime())
    ? '—'
    : changedAt.toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
  const valuePart =
    scoringMode === 'profit_loss'
      ? `${item.score > 0 ? '+' : ''}${item.score}%`
      : `${item.score > 0 ? '+' : ''}${item.score}`;
  return `${datePart}: ${valuePart}`;
}

function UserParticipationsCard({ user }: { user: User }) {
  const competitions = user.participations?.competitions ?? [];
  const bugBounty = user.participations?.bugBounty ?? [];
  const hasAny = competitions.length > 0 || bugBounty.length > 0;
  const stats = user.activityStats;

  return (
    <article className="rounded-lg border border-zinc-800 bg-zinc-900/40">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-800 px-4 py-3">
        <div className="min-w-0">
          <div className="font-medium text-zinc-100">{user.name || '—'}</div>
          <div className="text-xs text-zinc-500">
            @{user.username || 'none'} · {user.email}
          </div>
          <div className="mt-1 text-xs text-zinc-600">
            {user.role} · joined {new Date(user.createdAt).toLocaleDateString('ru-RU')}
          </div>
        </div>
        {stats ? (
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs tabular-nums text-zinc-400">
            <span>
              entries <strong className="text-zinc-200">{stats.participations}</strong>
            </span>
            <span>
              wins <strong className="text-emerald-400">{stats.wins}</strong>
            </span>
            <span>
              sols. <strong className="text-zinc-200">{stats.solutions}</strong>
            </span>
            <span>
              score <strong className="text-zinc-200">{stats.totalScore}</strong>
            </span>
            <span>
              top-3 <strong className="text-zinc-300">{stats.top3}</strong>
            </span>
            <span>
              top-10 <strong className="text-zinc-300">{stats.top10}</strong>
            </span>
            <span>
              top-50 <strong className="text-zinc-300">{stats.top50}</strong>
            </span>
            <span>
              top-100 <strong className="text-zinc-300">{stats.top100}</strong>
            </span>
          </div>
        ) : null}
      </header>

      <div className="space-y-3 px-4 py-3">
        {!hasAny ? (
          <p className="text-sm text-zinc-500">No competition or bug bounty entries</p>
        ) : null}

        {competitions.length > 0 ? (
          <section>
            <h4 className="mb-2 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              Competitions ({competitions.length})
            </h4>
            <div className="space-y-2">
              {competitions.map((c) => (
                <ParticipationRow
                  key={c.id}
                  title={c.title}
                  subtitle={`Status: ${c.status}${c.progressStatus ? ` · progress: ${c.progressStatus}` : ''}`}
                  phase={c.phase}
                  rankLabel={c.rankLabel}
                  position={c.position}
                  meta={`Score: ${c.score} · submissions: ${c.submissionsCount}${c.appliedAt ? ` · applied ${new Date(c.appliedAt).toLocaleDateString('ru-RU')}` : ''}`}
                  historyLines={[...c.scoreHistory]
                    .reverse()
                    .slice(0, 3)
                    .map((item) => formatCompetitionHistoryLine(item, c.scoringMode))}
                />
              ))}
            </div>
          </section>
        ) : null}

        {bugBounty.length > 0 ? (
          <section>
            <h4 className="mb-2 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              Bug bounty ({bugBounty.length})
            </h4>
            <div className="space-y-2">
              {bugBounty.map((b) => (
                <ParticipationRow
                  key={b.seasonId}
                  title={`${b.productName} — ${b.seasonName}`}
                  subtitle={b.productSlug}
                  phase={b.phase}
                  rankLabel={b.rankLabel}
                  position={b.position}
                  meta={`Reports: ${b.reportsSent} (accepted: ${b.reportsAccepted}) · rating points: ${b.leaderboardScore}${b.joinedAt ? ` · joined ${new Date(b.joinedAt).toLocaleDateString('ru-RU')}` : ''}`}
                />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </article>
  );
}

export function AdminPlatformUsersTab() {
  const [users, setUsers] = useState<User[]>([]);
  const [competitionsList, setCompetitionsList] = useState<CompetitionOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [membershipFilter, setMembershipFilter] = useState<'platform' | 'competition'>('platform');
  const [competitionFilterId, setCompetitionFilterId] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (searchQuery) params.set('search', searchQuery);
      if (roleFilter) params.set('role', roleFilter);
      params.set('membership', membershipFilter);
      if (membershipFilter === 'competition' && competitionFilterId) {
        params.set('competitionId', competitionFilterId);
      }
      const res = await fetch(`/api/admin/users?${params}`, adminFetchOpts);
      const data = (await res.json()) as {
        error?: string;
        users?: User[];
        competitions?: CompetitionOption[];
        pagination?: { totalPages: number };
      };
      if (!res.ok) return;
      setUsers(data.users ?? []);
      if (data.competitions) setCompetitionsList(data.competitions);
      setTotalPages(data.pagination?.totalPages ?? 1);
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, roleFilter, membershipFilter, competitionFilterId]);

  useEffect(() => {
    void load();
  }, [load]);

  const inputClass =
    'h-10 rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search email, name, username…"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className={`${inputClass} w-full pl-9`}
          />
        </div>
        <select
          value={membershipFilter}
          onChange={(e) => {
            setMembershipFilter(e.target.value as 'platform' | 'competition');
            setPage(1);
          }}
          className={inputClass}
        >
          <option value="platform">On platform</option>
          <option value="competition">Competition participants</option>
        </select>
        {membershipFilter === 'competition' ? (
          <select
            value={competitionFilterId}
            onChange={(e) => {
              setCompetitionFilterId(e.target.value);
              setPage(1);
            }}
            className={`${inputClass} min-w-[200px]`}
          >
            <option value="">All competitions</option>
            {competitionsList.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        ) : null}
        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className={inputClass}
        >
          <option value="">All roles</option>
          <option value="user">user</option>
          <option value="admin">admin</option>
          <option value="partner">partner</option>
          <option value="mentor">mentor</option>
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : users.length === 0 ? (
        <p className="text-sm text-zinc-500">No users found</p>
      ) : (
        <div className="space-y-4">
          {users.map((user) => (
            <UserParticipationsCard key={user.id} user={user} />
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page === 1}
            className="rounded-md border border-zinc-700 p-2 disabled:opacity-40"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm text-zinc-500">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page === totalPages}
            className="rounded-md border border-zinc-700 p-2 disabled:opacity-40"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
