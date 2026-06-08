'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import type {
  Competition,
  CompetitionRating,
  CompetitionRatingCriterion,
  CompetitionRegistrationCriterion,
  CompetitionScoringMode,
  CompetitionStatus,
} from '@/entities/competition/types';
import { scoreToDisplayValue } from '@/entities/competition/lib/rating-criteria';
import {
  competitionLevelLabels,
  competitionThemeLabels,
} from '@/entities/competition/lib/theme';
import { getCompetitionPath } from '@/entities/competition/lib/competition-slug';
import { designWorkflowLabel } from '@/shared/lib/competition-design-workflow';
import { getCompetitionVisibilityIssue } from '@/entities/competition/lib/competition-dates';
import { CompetitionForm } from '@/widgets/admin/competition-form';

const fetchOpts: RequestInit = { credentials: 'include' };

const STATUS_LABELS: Record<CompetitionStatus, string> = {
  open: 'Open',
  closed: 'Closed',
  upcoming: 'Upcoming',
  draft: 'Draft',
  reviewing: 'Review',
  preview: 'Preview',
};

type ParticipantRow = {
  userEmail: string;
  name: string;
  username: string | null;
  appliedAt: string | null;
  score: number;
  membershipStatus: 'applied' | 'scored';
  registrationSelections?: Record<string, string[]> | null;
  scoreHistory?: Array<{
    score: number;
    changedAt: string;
    adminNote?: string;
  }> | null;
  credential?: {
    apiKey?: string | null;
    login?: string | null;
    password?: string | null;
  } | null;
};

function formatRegistrationSelections(
  selections: Record<string, string[]> | null | undefined,
  criteria: CompetitionRegistrationCriterion[],
): string {
  if (!selections || !criteria.length) return '—';
  const parts: string[] = [];
  for (const group of criteria) {
    const ids = selections[group.id] ?? [];
    if (!ids.length) continue;
    const labels = ids
      .map((id) => group.options.find((o) => o.id === id)?.label ?? id)
      .join(', ');
    parts.push(`${group.label}: ${labels}`);
  }
  return parts.length ? parts.join(' · ') : '—';
}

function formatParticipantsHistoryDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatProfitLossValue(value: number): string {
  return `${value > 0 ? '+' : ''}${value}%`;
}

type View = 'list' | 'participants';

/**
 * Управление соревнованиями из корневой панели багбаунти.
 */
export function AdminCompetitionsTab() {
  const [view, setView] = useState<View>('list');
  const [rows, setRows] = useState<Competition[]>([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Competition | null>(null);

  const [assignOpen, setAssignOpen] = useState(false);
  const [assignTarget, setAssignTarget] = useState<Competition | null>(null);
  const [designers, setDesigners] = useState<{ id: string; login: string }[]>([]);
  const [selectedDesignerId, setSelectedDesignerId] = useState('');
  const [assigning, setAssigning] = useState(false);

  const [participantsCompetition, setParticipantsCompetition] = useState<Competition | null>(null);
  const [participants, setParticipants] = useState<ParticipantRow[]>([]);
  const [participantsTitle, setParticipantsTitle] = useState('');
  const [participantsScoringMode, setParticipantsScoringMode] =
    useState<CompetitionScoringMode>('score');
  const [participantsLoading, setParticipantsLoading] = useState(false);
  const [draftScores, setDraftScores] = useState<Record<string, string>>({});
  const [savingScores, setSavingScores] = useState(false);
  const [registrationCriteria, setRegistrationCriteria] = useState<
    CompetitionRegistrationCriterion[]
  >([]);
  const [competitionRatings, setCompetitionRatings] = useState<CompetitionRating[]>([]);
  const [ratingCriteria, setRatingCriteria] = useState<CompetitionRatingCriterion[]>([]);
  const [ratingsSummary, setRatingsSummary] = useState<{
    total: number;
    nps: number;
    criterionAveragesDisplay: Record<string, number>;
  } | null>(null);
  const [ratingsLoading, setRatingsLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bug-bounty/admin/competitions', fetchOpts);
      const data = (await res.json()) as Competition[] | { error?: string };
      if (!res.ok) {
        const msg = (data as { error?: string }).error ?? 'Failed to load competitions';
        toast.error(msg);
        return;
      }
      setRows(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditTarget(null);
    setFormOpen(true);
  };

  const openEdit = (c: Competition) => {
    setEditTarget(c);
    setFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete competition?')) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/bug-bounty/admin/competitions/${encodeURIComponent(id)}`, {
        ...fetchOpts,
        method: 'DELETE',
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to delete');
        return;
      }
      toast.success('Competition deleted');
      await load();
    } finally {
      setDeletingId(null);
    }
  };

  const loadParticipants = useCallback(async (competitionId: string) => {
    setParticipantsLoading(true);
    try {
      const res = await fetch(
        `/api/bug-bounty/admin/competitions/${encodeURIComponent(competitionId)}/participants`,
        fetchOpts,
      );
      const data = (await res.json()) as {
        error?: string;
        competition?: {
          title?: string;
          scoringMode?: CompetitionScoringMode;
          registrationCriteria?: CompetitionRegistrationCriterion[];
        };
        participants?: ParticipantRow[];
      };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to load participants');
        return;
      }
      setParticipantsTitle(data.competition?.title ?? '');
      setParticipantsScoringMode(data.competition?.scoringMode ?? 'score');
      setRegistrationCriteria(data.competition?.registrationCriteria ?? []);
      const list = (data.participants ?? []).map((p) => ({
        ...p,
        scoreHistory: Array.isArray(p.scoreHistory) ? p.scoreHistory : [],
      }));
      setParticipants(list);
      setDraftScores(
        Object.fromEntries(list.map((p) => [p.userEmail, String(p.score ?? 0)])),
      );
    } finally {
      setParticipantsLoading(false);
    }
  }, []);

  const loadRatings = useCallback(async (competitionId: string) => {
    setRatingsLoading(true);
    try {
      const res = await fetch(
        `/api/bug-bounty/admin/competitions/${encodeURIComponent(competitionId)}/ratings`,
        fetchOpts,
      );
      const data = (await res.json()) as {
        error?: string;
        ratings?: CompetitionRating[];
        criteria?: CompetitionRatingCriterion[];
        summary?: {
          total: number;
          nps: number;
          criterionAveragesDisplay: Record<string, number>;
        };
      };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to load ratings');
        return;
      }
      setCompetitionRatings(data.ratings ?? []);
      setRatingCriteria(data.criteria ?? []);
      setRatingsSummary(data.summary ?? null);
    } finally {
      setRatingsLoading(false);
    }
  }, []);

  const loadDesigners = useCallback(async () => {
    const res = await fetch('/api/bug-bounty/admin/designers', fetchOpts);
    if (!res.ok) return;
    const data = (await res.json()) as { designers?: { id: string; login: string }[] };
    setDesigners(data.designers ?? []);
  }, []);

  const openAssign = (c: Competition) => {
    setAssignTarget(c);
    setSelectedDesignerId('');
    setAssignOpen(true);
    void loadDesigners();
  };

  const submitAssign = async () => {
    if (!assignTarget || !selectedDesignerId) {
      toast.error('Select a designer');
      return;
    }
    setAssigning(true);
    try {
      const res = await fetch(
        `/api/bug-bounty/admin/competitions/${encodeURIComponent(assignTarget.id)}/assign-designer`,
        {
          ...fetchOpts,
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ designerId: selectedDesignerId }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        designerLogin?: string;
      };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to assign to designer');
        return;
      }
      toast.success(
        data.designerLogin
          ? `Assigned to designer "${data.designerLogin}"`
          : 'Assigned to designer',
      );
      setAssignOpen(false);
      setAssignTarget(null);
      await load();
    } finally {
      setAssigning(false);
    }
  };

  const openParticipants = (c: Competition) => {
    setParticipantsCompetition(c);
    setView('participants');
    void loadParticipants(c.id);
    void loadRatings(c.id);
  };

  const backToList = () => {
    setView('list');
    setParticipantsCompetition(null);
    setParticipants([]);
    setCompetitionRatings([]);
    setRatingCriteria([]);
    setRatingsSummary(null);
    setRegistrationCriteria([]);
  };

  const saveScores = async () => {
    if (!participantsCompetition) return;
    setSavingScores(true);
    try {
      const updates = participants.map((p) => {
        const raw = draftScores[p.userEmail] ?? '0';
        const score = parseFloat(raw);
        return {
          userEmail: p.userEmail,
          score: Number.isNaN(score) ? 0 : score,
        };
      });
      const res = await fetch(
        `/api/bug-bounty/admin/competitions/${encodeURIComponent(participantsCompetition.id)}/participants`,
        {
          ...fetchOpts,
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ updates }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to save');
        return;
      }
      toast.success(
        participantsScoringMode === 'profit_loss' ? 'Profit/Loss saved' : 'Points saved',
      );
      await loadParticipants(participantsCompetition.id);
    } finally {
      setSavingScores(false);
    }
  };

  const formDialog = (
    <Dialog
      open={formOpen}
      onOpenChange={(o) => {
        if (!o) {
          setFormOpen(false);
          setEditTarget(null);
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto border-zinc-800 bg-zinc-900 text-zinc-100 sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{editTarget ? 'Edit competition' : 'New competition'}</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Card, rules, timings, and rating type (points or profit/loss).
          </DialogDescription>
        </DialogHeader>
        <CompetitionForm
          competition={editTarget ?? undefined}
          variant="dark"
          apiMode="bug-bounty"
          onSuccess={() => {
            const wasEdit = Boolean(editTarget);
            const wasPublished =
              editTarget && ['open', 'upcoming', 'reviewing'].includes(editTarget.status);
            const editedId = editTarget?.id;
            setFormOpen(false);
            setEditTarget(null);
            void load();
            if (editedId && view === 'participants') {
              void loadParticipants(editedId);
            }
            toast.success(
              wasPublished
                ? 'Competition updated — changes are live'
                : wasEdit
                  ? 'Competition updated'
                  : 'Competition created',
            );
          }}
        />
      </DialogContent>
    </Dialog>
  );

  if (view === 'participants' && participantsCompetition) {
    const scoreLabel =
      participantsScoringMode === 'profit_loss' ? 'P/L, %' : 'Points / rating';
    const saveLabel =
      participantsScoringMode === 'profit_loss' ? 'Save P/L' : 'Save points';

    return (
      <>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mb-2 text-zinc-400"
              onClick={backToList}
            >
              ← Back to competitions
            </Button>
            <h3 className="text-lg font-medium text-zinc-100">
              {participantsTitle || participantsCompetition.title}
            </h3>
            <p className="text-sm text-zinc-500">
              Registered participants. Enter{' '}
              {participantsScoringMode === 'profit_loss'
                ? 'balance change percent (1 = 1%, −1 = −1%)'
                : 'points'}
              — they will appear in the Rating tab on the site.
            </p>
            <a
              href={getCompetitionPath(participantsCompetition)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-sm text-violet-400 hover:text-violet-300"
            >
              Open public page →
            </a>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-zinc-600"
              onClick={() => openEdit(participantsCompetition)}
            >
              Competition settings
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={savingScores || participants.length === 0}
              onClick={() => void saveScores()}
            >
              {savingScores ? 'Saving…' : saveLabel}
            </Button>
          </div>
        </div>

        {participantsLoading ? (
          <p className="text-sm text-zinc-500">Loading…</p>
        ) : participants.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No applications yet. Participants appear after &quot;Participate&quot; on the competition card.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-zinc-800">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm text-zinc-200">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                  <th className="px-3 py-2 font-medium">#</th>
                  <th className="px-3 py-2 font-medium">Participant</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Credentials</th>
                  {participantsScoringMode === 'profit_loss' ? (
                    <th className="px-3 py-2 font-medium">Registration criteria</th>
                  ) : null}
                  {participantsScoringMode === 'profit_loss' ? (
                    <th className="px-3 py-2 font-medium">P/L history</th>
                  ) : null}
                  <th className="px-3 py-2 font-medium text-right">{scoreLabel}</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((p, idx) => {
                  const draft = draftScores[p.userEmail] ?? '0';
                  const num = parseFloat(draft);
                  const hasScore = !Number.isNaN(num) && num !== 0;
                  const scoreHistory = Array.isArray(p.scoreHistory) ? p.scoreHistory : [];
                  const latestHistoryItems = [...scoreHistory].reverse().slice(0, 3);
                  return (
                    <tr
                      key={p.userEmail}
                      className="border-b border-zinc-800/80 last:border-0 hover:bg-zinc-900/30"
                    >
                      <td className="px-3 py-2 text-zinc-500">{idx + 1}</td>
                      <td className="px-3 py-2">
                        <div className="font-medium text-zinc-100">{p.name}</div>
                        <div className="text-xs text-zinc-500">{p.userEmail}</div>
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={
                            hasScore
                              ? 'rounded bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-200'
                              : 'rounded bg-amber-500/15 px-2 py-0.5 text-xs text-amber-200'
                          }
                        >
                          {hasScore ? 'In rating' : 'Application'}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-xs text-zinc-400 max-w-[200px]">
                        {p.credential ? (
                          p.credential.apiKey ? (
                            <span className="font-mono break-all">{p.credential.apiKey}</span>
                          ) : p.credential.login ? (
                            <span>{p.credential.login} / {p.credential.password}</span>
                          ) : '—'
                        ) : (
                          <span className="text-zinc-600">Not issued</span>
                        )}
                      </td>
                      {participantsScoringMode === 'profit_loss' ? (
                        <td className="px-3 py-2 text-xs text-zinc-400 max-w-xs">
                          {formatRegistrationSelections(
                            p.registrationSelections,
                            registrationCriteria,
                          )}
                        </td>
                      ) : null}
                      {participantsScoringMode === 'profit_loss' ? (
                        <td className="px-3 py-2 text-xs text-zinc-400 max-w-xs">
                          {latestHistoryItems.length === 0 ? (
                            '—'
                          ) : (
                            <div className="space-y-1">
                              {latestHistoryItems.map((item, historyIdx) => (
                                <div key={`${p.userEmail}-${item.changedAt}-${historyIdx}`}>
                                  <span className="text-zinc-300">{formatProfitLossValue(item.score)}</span>
                                  <span className="text-zinc-500"> · {formatParticipantsHistoryDate(item.changedAt)}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                      ) : null}
                      <td className="px-3 py-2 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <input
                            type="number"
                            step={participantsScoringMode === 'profit_loss' ? '0.01' : '0.0001'}
                            min={participantsScoringMode === 'profit_loss' ? undefined : 0}
                            value={draft}
                            placeholder={
                              participantsScoringMode === 'profit_loss' ? '0' : undefined
                            }
                            title={
                              participantsScoringMode === 'profit_loss'
                                ? 'Percent: 1 = +1%, −1 = −1%'
                                : undefined
                            }
                            onChange={(e) =>
                              setDraftScores((prev) => ({
                                ...prev,
                                [p.userEmail]: e.target.value,
                              }))
                            }
                            className="w-24 rounded-md border border-zinc-700 bg-zinc-950 px-2 py-1 text-right text-sm text-zinc-100"
                          />
                          {participantsScoringMode === 'profit_loss' ? (
                            <span className="text-xs text-zinc-500">%</span>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-8 space-y-3">
          <h4 className="text-base font-medium text-zinc-100">Participant reviews and ratings</h4>
          <p className="text-sm text-zinc-500">
            NPS is calculated automatically from average participant score (0–10 scale): promoters
            9–10, detractors 0–6.
          </p>
          {ratingsLoading ? (
            <p className="text-sm text-zinc-500">Loading ratings…</p>
          ) : competitionRatings.length === 0 ? (
            <p className="text-sm text-zinc-500">
              No participant ratings yet.
            </p>
          ) : (
            <>
              {ratingsSummary ? (
                <div className="flex flex-wrap gap-3">
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3">
                    <p className="text-xs uppercase tracking-wide text-zinc-500">NPS</p>
                    <p className="text-2xl font-semibold tabular-nums text-emerald-300">
                      {ratingsSummary.nps > 0 ? '+' : ''}
                      {ratingsSummary.nps}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {ratingsSummary.total} review
                      {ratingsSummary.total === 1
                        ? ''
                        : ratingsSummary.total < 5
                          ? ''
                          : 's'}
                    </p>
                  </div>
                  {ratingCriteria.map((criterion) => (
                    <div
                      key={criterion.id}
                      className="rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3"
                    >
                      <p className="text-xs text-zinc-500 max-w-[140px] truncate" title={criterion.label}>
                        {criterion.label}
                      </p>
                      <p className="text-lg font-medium tabular-nums text-zinc-100">
                        {ratingsSummary.criterionAveragesDisplay[criterion.id] ?? '—'}
                        <span className="text-sm text-zinc-500">/10</span>
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}
              <div className="overflow-x-auto rounded-lg border border-zinc-800">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm text-zinc-200">
                  <thead>
                    <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                      <th className="px-3 py-2 font-medium">Participant</th>
                      {ratingCriteria.map((criterion) => (
                        <th key={criterion.id} className="px-3 py-2 font-medium">
                          {criterion.label}
                        </th>
                      ))}
                      <th className="px-3 py-2 font-medium">Comment</th>
                      <th className="px-3 py-2 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {competitionRatings.map((r) => (
                      <tr
                        key={r.id}
                        className="border-b border-zinc-800/80 last:border-0 hover:bg-zinc-900/30"
                      >
                        <td className="px-3 py-2 text-xs text-zinc-400">{r.userId}</td>
                        {ratingCriteria.map((criterion) => {
                          const raw = r.scores?.[criterion.id] ?? 0;
                          const display = scoreToDisplayValue(raw, 10);
                          return (
                            <td key={criterion.id} className="px-3 py-2 tabular-nums">
                              {display}/10
                            </td>
                          );
                        })}
                        <td className="px-3 py-2 text-zinc-400 max-w-xs">
                          {r.comment || '—'}
                        </td>
                        <td className="px-3 py-2 text-xs text-zinc-500 whitespace-nowrap">
                          {new Date(r.createdAt).toLocaleString('ru-RU')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
      {formDialog}
    </>
    );
  }

  return (
    <>
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-zinc-500">
          Platform competitions: creation, statuses, participants, and points.
        </p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-zinc-400"
            disabled={loading}
            onClick={() => void load()}
          >
            Refresh
          </Button>
          <Button type="button" size="sm" onClick={openCreate}>
            New competition
          </Button>
        </div>
      </div>

      {loading && rows.length === 0 ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-zinc-500">No competitions yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full min-w-[1000px] border-collapse text-left text-sm text-zinc-200">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">Placement</th>
                <th className="px-3 py-2 font-medium">Link</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Design</th>
                <th className="px-3 py-2 font-medium">Theme</th>
                <th className="px-3 py-2 font-medium">Dates</th>
                <th className="px-3 py-2 font-medium">Updated</th>
                <th className="px-3 py-2 font-medium">Participants</th>
                <th className="px-3 py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-zinc-800/80 last:border-0 hover:bg-zinc-900/30"
                >
                  <td className="px-3 py-2 font-medium text-zinc-100">{c.title}</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1">
                      {c.showOnHomepage && (
                        <span className="rounded bg-violet-500/15 px-2 py-0.5 text-xs text-violet-200">
                          Home
                        </span>
                      )}
                      {c.category === 'featured' && (
                        <span className="rounded bg-amber-500/15 px-2 py-0.5 text-xs text-amber-200">
                          Featured
                        </span>
                      )}
                      {!c.showOnHomepage && c.category !== 'featured' && (
                        <span className="rounded bg-zinc-700/40 px-2 py-0.5 text-xs text-zinc-400">
                          {c.category ?? 'active'}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2 font-mono text-xs text-zinc-500">
                    /competitions/{c.slug || c.id}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-col gap-1">
                      <span className="rounded bg-zinc-700/40 px-2 py-0.5 text-xs text-zinc-300 w-fit">
                        {STATUS_LABELS[c.status] ?? c.status}
                      </span>
                      {(() => {
                        const issue = getCompetitionVisibilityIssue(c);
                        return issue ? (
                          <span
                            className="text-[10px] leading-snug text-amber-400/90"
                            title={issue}
                          >
                            Not on site: {issue}
                          </span>
                        ) : (
                          <span className="text-[10px] text-emerald-500/80">On site</span>
                        );
                      })()}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-zinc-400">
                    {designWorkflowLabel(c.designWorkflow)}
                  </td>
                  <td className="px-3 py-2 text-zinc-400">
                    {competitionThemeLabels[c.theme]} · {competitionLevelLabels[c.level]}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-xs text-zinc-500">
                    {c.startDate} — {c.endDate}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-xs text-zinc-500">
                    {c.updatedAt
                      ? new Date(c.updatedAt).toLocaleString('ru-RU', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '—'}
                  </td>
                  <td className="px-3 py-2 tabular-nums text-zinc-300">
                    {c.participantsCount ?? 0}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="border-zinc-600 text-xs"
                        onClick={() => openEdit(c)}
                      >
                        Edit
                      </Button>
                      {c.designWorkflow !== 'with_designer' && c.designWorkflow !== 'designer_done' ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="border-violet-600 text-xs text-violet-200"
                          onClick={() => openAssign(c)}
                        >
                          To designer
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="border-zinc-600 text-xs"
                        onClick={() => openParticipants(c)}
                      >
                        Tournament
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        className="text-xs"
                        disabled={deletingId === c.id}
                        onClick={() => void handleDelete(c.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formDialog}

      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent className="border-zinc-800 bg-zinc-900 text-zinc-100 sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assign to designer</DialogTitle>
            <DialogDescription className="text-zinc-400">
              {assignTarget?.title
                ? `«${assignTarget.title}» — designer will configure images only and return for review.`
                : 'Select a designer to configure mockups.'}
            </DialogDescription>
          </DialogHeader>
          {designers.length === 0 ? (
            <p className="text-sm text-zinc-500">
              No designer accounts. Create one in Admins tab → type &quot;Designer&quot;.
            </p>
          ) : (
            <select
              value={selectedDesignerId}
              onChange={(e) => setSelectedDesignerId(e.target.value)}
              disabled={assigning}
              className="h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100"
            >
              <option value="">— select designer —</option>
              {designers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.login}
                </option>
              ))}
            </select>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setAssignOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={assigning || !selectedDesignerId || designers.length === 0}
              onClick={() => void submitAssign()}
            >
              {assigning ? 'Assigning…' : 'Assign'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
    </>
  );
}
