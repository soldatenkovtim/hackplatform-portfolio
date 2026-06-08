'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/shared/ui/button';
import { adminFetchOpts } from '@/lib/admin-fetch-opts';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';

type CollaborationAlgo = {
  tradingExperience?: string;
  algoExperience?: string;
  fileName?: string;
  link?: string;
  markets?: string;
  strategy?: string;
  automationMode?: string;
  holdingPeriod?: string;
  edge?: string;
  riskLevel?: string;
  maxDrawdown?: string;
  riskManagement?: string;
  researchProcess?: string;
  apiExperience?: string;
  submittedAt?: string;
};

type CollaborationManual = {
  tradingExperience?: string;
  competitionsExperience?: string;
  fileName?: string;
  link?: string;
  markets?: string;
  strategy?: string;
  holdingPeriod?: string;
  edge?: string;
  riskLevel?: string;
  maxDrawdown?: string;
  riskManagement?: string;
  dataSources?: string;
  infoSystems?: string;
  submittedAt?: string;
};

type CollaborationStartup = {
  projectName?: string;
  idea?: string;
  problemSolution?: string;
  projectStage?: string;
  hasDemand?: string;
  teamSize?: string;
  synergy?: string;
  fileName?: string;
  link?: string;
  submittedAt?: string;
};

type CollaborationExpert = {
  about?: string;
  expertiseAreas?: string;
  experienceYears?: string;
  directions?: string;
  formats?: string[];
  competencies?: string;
  resources?: string;
  profileLink?: string;
  fileName?: string;
  attachmentLink?: string;
  submittedAt?: string;
};

type CollaborationPartner = {
  orgName?: string;
  orgType?: string;
  hasFintechProducts?: string;
  fintechProjects?: string;
  cases?: string;
  partnershipFormat?: string;
  teamContact?: string;
  resources?: string;
  fileName?: string;
  attachmentLink?: string;
  submittedAt?: string;
};

type CollaborationScout = {
  workFormat?: string;
  collaborations?: string;
  successCases?: string;
  audience?: string;
  interestFormat?: string;
  submittedAt?: string;
};

type CollaborationRow = {
  id: string;
  name: string | null;
  username: string | null;
  email: string;
  phone: string | null;
  createdAt: string;
  descriptor: string | null;
  submittedAt: string | null;
  algo: CollaborationAlgo | null;
  manual: CollaborationManual | null;
  startup: CollaborationStartup | null;
  expert: CollaborationExpert | null;
  partner: CollaborationPartner | null;
  scout: CollaborationScout | null;
};

const DESCRIPTOR_LABELS: Record<string, string> = {
  algo_quant: 'Algo / quant trader',
  manual_trader: 'Manual trader',
  startup: 'Startup / product team / accelerator',
  expert_po: 'Expert / Product Owner / CPO / PM',
  partner: 'Partner (company / organization)',
  scout: 'Scout',
};

const AUTOMATION_LABELS: Record<string, string> = {
  full_auto: 'Fully automated',
  partial_manual: 'Partially',
};

const HOLDING_PERIOD_LABELS: Record<string, string> = {
  intraday: 'Intraday',
  mid: 'Medium-term',
  long: 'Long-term',
};

const DEMAND_LABELS: Record<string, string> = {
  yes: 'Yes',
  no: 'No',
};

const EXPERT_FORMAT_LABELS: Record<string, string> = {
  product_lead: 'Product leadership',
  product_dev: 'Existing product development (PO / Lead)',
  team_building: 'Team building and management',
  mentoring: 'Mentoring for teams / founders',
  accelerator_expert: 'Accelerator / startup selection expert',
  consulting: 'Strategy / market / product consulting',
  gtm_marketing: 'GTM / marketing support',
};

const PARTNER_ORG_TYPE_LABELS: Record<string, string> = {
  market_expansion: 'Company targeting new markets',
  solution_provider: 'Solution provider expanding infrastructure',
  university: 'University, including educational organizations',
  institutional_investor: 'Institutional investor',
  venture_fund: 'Venture fund',
};

/** Поля анкеты «Алго- / квант-трейдер» по шагам — для детального просмотра. */
const ALGO_FIELDS: Array<{ key: keyof CollaborationAlgo; label: string; map?: Record<string, string> }> = [
  { key: 'tradingExperience', label: 'Trading experience' },
  { key: 'algoExperience', label: 'Algo-trading / strategies / asset management experience' },
  { key: 'fileName', label: 'File (resume / strategy)' },
  { key: 'link', label: 'Link (GitHub / site / spreadsheet)' },
  { key: 'markets', label: 'Markets / instruments' },
  { key: 'strategy', label: 'Strategy description' },
  { key: 'automationMode', label: 'Strategy automation', map: AUTOMATION_LABELS },
  { key: 'holdingPeriod', label: 'Position holding period', map: HOLDING_PERIOD_LABELS },
  { key: 'edge', label: 'Strategy edge / inefficiency' },
  { key: 'riskLevel', label: 'Risk per trade / per account' },
  { key: 'maxDrawdown', label: 'Maximum drawdown and duration' },
  { key: 'riskManagement', label: 'Risk management principles' },
  { key: 'researchProcess', label: 'Research process' },
  { key: 'apiExperience', label: 'API / Python / Jupyter experience' },
];

/** Поля анкеты «Ручной Трейдер» по шагам — для детального просмотра. */
const MANUAL_FIELDS: Array<{ key: keyof CollaborationManual; label: string; map?: Record<string, string> }> = [
  { key: 'tradingExperience', label: 'Trading experience' },
  { key: 'competitionsExperience', label: 'Competitions / communities / asset management experience' },
  { key: 'fileName', label: 'File (resume / strategy)' },
  { key: 'link', label: 'Link (GitHub / site / spreadsheet)' },
  { key: 'markets', label: 'Markets / instruments' },
  { key: 'strategy', label: 'Strategy description' },
  { key: 'holdingPeriod', label: 'Position holding period', map: HOLDING_PERIOD_LABELS },
  { key: 'edge', label: 'Strategy edge / inefficiency' },
  { key: 'riskLevel', label: 'Risk per trade / per account' },
  { key: 'maxDrawdown', label: 'Maximum drawdown and duration' },
  { key: 'riskManagement', label: 'Risk management principles' },
  { key: 'dataSources', label: 'Market data types / information sources' },
  { key: 'infoSystems', label: 'Additional information systems' },
];

/** Поля анкеты «Стартап / Продуктовая команда / Акселератор» по шагам — для детального просмотра. */
const STARTUP_FIELDS: Array<{ key: keyof CollaborationStartup; label: string; map?: Record<string, string> }> = [
  { key: 'projectName', label: 'Project name' },
  { key: 'idea', label: 'Idea (brief)' },
  { key: 'problemSolution', label: 'Problem and solution (for whom)' },
  { key: 'projectStage', label: 'Project stage' },
  { key: 'hasDemand', label: 'Proof of interest / demand', map: DEMAND_LABELS },
  { key: 'teamSize', label: 'Team and key roles / experience' },
  { key: 'synergy', label: 'Synergy with HackPlatform / infrastructure' },
  { key: 'fileName', label: 'File (presentation)' },
  { key: 'link', label: 'Presentation link' },
];

/** Поля анкеты «Эксперт / Product Owner / CPO / PM» по шагам — для детального просмотра. */
const EXPERT_FIELDS: Array<{
  key: keyof CollaborationExpert;
  label: string;
  map?: Record<string, string>;
  isList?: boolean;
}> = [
  { key: 'about', label: 'About you (position, role)' },
  { key: 'expertiseAreas', label: 'Areas of expertise' },
  { key: 'experienceYears', label: 'Years of experience' },
  { key: 'directions', label: 'Directions to develop in the HackPlatform ecosystem' },
  { key: 'formats', label: 'Engagement formats', map: EXPERT_FORMAT_LABELS, isList: true },
  { key: 'competencies', label: 'Competencies to develop the direction' },
  { key: 'resources', label: 'Useful contacts / resources / tools' },
  { key: 'profileLink', label: 'LinkedIn / portfolio / profile link' },
  { key: 'fileName', label: 'File (portfolio / case / presentation)' },
  { key: 'attachmentLink', label: 'Attachment link (portfolio / case)' },
];

/** Поля анкеты «Партнер ( Компания / Организация )» по шагам — для детального просмотра. */
const PARTNER_FIELDS: Array<{ key: keyof CollaborationPartner; label: string; map?: Record<string, string> }> = [
  { key: 'orgName', label: 'Organization name' },
  { key: 'orgType', label: 'Organization type', map: PARTNER_ORG_TYPE_LABELS },
  { key: 'hasFintechProducts', label: 'Own fintech products / services', map: DEMAND_LABELS },
  { key: 'fintechProjects', label: 'Fintech / trading / investment projects (examples)' },
  { key: 'cases', label: 'Cases / directions they are proud of' },
  { key: 'partnershipFormat', label: 'Desired collaboration format and outcome' },
  { key: 'teamContact', label: 'Dedicated team / project contact' },
  { key: 'resources', label: 'Resources they can contribute' },
  { key: 'fileName', label: 'File (presentation / proposal / product description)' },
  { key: 'attachmentLink', label: 'Attachment link (presentation / proposal)' },
];

/** Поля анкеты «Скаут» по шагам — для детального просмотра. */
const SCOUT_FIELDS: Array<{ key: keyof CollaborationScout; label: string }> = [
  { key: 'workFormat', label: 'Current work format' },
  { key: 'collaborations', label: 'Collaborations in fintech / trading / IT / education' },
  { key: 'successCases', label: 'Success cases (talent / startups / teams found)' },
  { key: 'audience', label: 'Own audience / contact network' },
  { key: 'interestFormat', label: 'Preferred engagement format with HackPlatform Collab' },
];

export function AdminCollaborationApplicationsTab() {
  const [rows, setRows] = useState<CollaborationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRow, setSelectedRow] = useState<CollaborationRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/collaboration-applications?limit=2000', adminFetchOpts);
      const data = (await res.json()) as {
        error?: string;
        applications?: CollaborationRow[];
      };
      if (!res.ok) {
        setRows([]);
        return;
      }
      setRows(data.applications ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const descriptorLabel = (value: string | null) =>
    value ? DESCRIPTOR_LABELS[value] ?? value : '—';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-zinc-500">
          Submitted Collaboration forms (HackPlatform Collab). Total:{' '}
          <span className="text-zinc-300">{rows.length}</span>
        </p>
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
      </div>

      {loading && rows.length === 0 ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-zinc-500">No submitted forms yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full min-w-[960px] border-collapse text-left text-sm text-zinc-200">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">Email</th>
                <th className="px-3 py-2 font-medium">Phone</th>
                <th className="px-3 py-2 font-medium">Category</th>
                <th className="px-3 py-2 font-medium">Submitted</th>
                <th className="px-3 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-zinc-800/80 align-top last:border-0 hover:bg-zinc-900/30"
                >
                  <td className="max-w-[160px] truncate px-3 py-2 font-medium text-zinc-100">
                    {row.name || (row.username ? `@${row.username}` : '—')}
                  </td>
                  <td className="max-w-[200px] truncate px-3 py-2" title={row.email}>
                    {row.email}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-zinc-400">
                    {row.phone ?? '—'}
                  </td>
                  <td className="max-w-[220px] truncate px-3 py-2 text-zinc-400">
                    {descriptorLabel(row.descriptor)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-zinc-500">
                    {row.submittedAt ? new Date(row.submittedAt).toLocaleString('ru-RU') : '—'}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-zinc-300"
                      onClick={() => setSelectedRow(row)}
                    >
                      Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={Boolean(selectedRow)} onOpenChange={(open) => !open && setSelectedRow(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto border-zinc-800 bg-zinc-950 text-zinc-100">
          {selectedRow ? (
            <>
              <DialogHeader>
                <DialogTitle>Collaboration form</DialogTitle>
                <DialogDescription className="text-zinc-500">
                  {descriptorLabel(selectedRow.descriptor)}
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                  <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">Name</p>
                  <p className="break-words text-sm text-zinc-100">{selectedRow.name ?? '—'}</p>
                </div>
                <div className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                  <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">Username</p>
                  <p className="break-words text-sm text-zinc-100">
                    {selectedRow.username ? `@${selectedRow.username}` : '—'}
                  </p>
                </div>
                <div className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                  <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">Email</p>
                  <p className="break-all text-sm text-zinc-100">{selectedRow.email}</p>
                </div>
                <div className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                  <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">Phone</p>
                  <p className="break-words text-sm text-zinc-100">{selectedRow.phone ?? '—'}</p>
                </div>
                <div className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                  <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">Submitted</p>
                  <p className="break-words text-sm text-zinc-100">
                    {selectedRow.submittedAt
                      ? new Date(selectedRow.submittedAt).toLocaleString('ru-RU')
                      : '—'}
                  </p>
                </div>
                <div className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3">
                  <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">Registration</p>
                  <p className="break-words text-sm text-zinc-100">
                    {new Date(selectedRow.createdAt).toLocaleString('ru-RU')}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {selectedRow.descriptor === 'manual_trader' &&
                  MANUAL_FIELDS.map((field) => {
                    const raw = selectedRow.manual?.[field.key];
                    if (!raw) return null;
                    const value = field.map ? field.map[raw] ?? raw : raw;
                    return (
                      <div
                        key={field.key}
                        className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3"
                      >
                        <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">
                          {field.label}
                        </p>
                        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-zinc-100">
                          {value}
                        </p>
                      </div>
                    );
                  })}
                {selectedRow.descriptor === 'startup' &&
                  STARTUP_FIELDS.map((field) => {
                    const raw = selectedRow.startup?.[field.key];
                    if (!raw) return null;
                    const value = field.map ? field.map[raw] ?? raw : raw;
                    return (
                      <div
                        key={field.key}
                        className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3"
                      >
                        <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">
                          {field.label}
                        </p>
                        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-zinc-100">
                          {value}
                        </p>
                      </div>
                    );
                  })}
                {selectedRow.descriptor === 'expert_po' &&
                  EXPERT_FIELDS.map((field) => {
                    const raw = selectedRow.expert?.[field.key];
                    if (!raw || (Array.isArray(raw) && raw.length === 0)) return null;
                    const value = field.isList
                      ? (raw as string[]).map((v) => field.map?.[v] ?? v).join(', ')
                      : field.map
                        ? field.map[raw as string] ?? (raw as string)
                        : (raw as string);
                    return (
                      <div
                        key={field.key}
                        className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3"
                      >
                        <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">
                          {field.label}
                        </p>
                        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-zinc-100">
                          {value}
                        </p>
                      </div>
                    );
                  })}
                {selectedRow.descriptor === 'partner' &&
                  PARTNER_FIELDS.map((field) => {
                    const raw = selectedRow.partner?.[field.key];
                    if (!raw) return null;
                    const value = field.map ? field.map[raw] ?? raw : raw;
                    return (
                      <div
                        key={field.key}
                        className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3"
                      >
                        <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">
                          {field.label}
                        </p>
                        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-zinc-100">
                          {value}
                        </p>
                      </div>
                    );
                  })}
                {selectedRow.descriptor === 'scout' &&
                  SCOUT_FIELDS.map((field) => {
                    const raw = selectedRow.scout?.[field.key];
                    if (!raw) return null;
                    return (
                      <div
                        key={field.key}
                        className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3"
                      >
                        <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">
                          {field.label}
                        </p>
                        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-zinc-100">
                          {raw}
                        </p>
                      </div>
                    );
                  })}
                {selectedRow.descriptor !== 'manual_trader' &&
                  selectedRow.descriptor !== 'startup' &&
                  selectedRow.descriptor !== 'expert_po' &&
                  selectedRow.descriptor !== 'partner' &&
                  selectedRow.descriptor !== 'scout' &&
                  ALGO_FIELDS.map((field) => {
                    const raw = selectedRow.algo?.[field.key];
                    if (!raw) return null;
                    const value = field.map ? field.map[raw] ?? raw : raw;
                    return (
                      <div
                        key={field.key}
                        className="rounded-md border border-zinc-800 bg-zinc-900/50 p-3"
                      >
                        <p className="mb-1 text-xs uppercase tracking-wide text-zinc-500">
                          {field.label}
                        </p>
                        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-zinc-100">
                          {value}
                        </p>
                      </div>
                    );
                  })}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
