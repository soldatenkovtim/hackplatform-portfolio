'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/shared/ui/button';
import { adminFetchOpts } from '@/lib/admin-fetch-opts';

type VacancyApplicationRow = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  vacancyId: string;
  vacancyTitle: string;
  sourceType: string | null;
  sourceId: string | null;
  sourceName: string | null;
  software: string | null;
  programs: string | null;
  experience: string | null;
  tenure: string | null;
  education: string | null;
  portfolioLink: string | null;
  coverLetter: string | null;
  resumeFileName: string | null;
  hasResume: boolean;
  createdAt: string;
};

function formatSoftware(raw: string | null): string {
  if (!raw) return '—';
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) return parsed.join(', ');
    return raw;
  } catch {
    return raw;
  }
}

export function AdminVacancyApplicationsTab() {
  const [rows, setRows] = useState<VacancyApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/vacancy-applications?limit=2000', adminFetchOpts);
      const data = (await res.json()) as {
        error?: string;
        applications?: VacancyApplicationRow[];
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-zinc-500">
          Job applications from the site. Total:{' '}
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
        <p className="text-sm text-zinc-500">No job applications yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full min-w-[1100px] border-collapse text-left text-sm text-zinc-200">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                <th className="px-3 py-2 font-medium">Candidate</th>
                <th className="px-3 py-2 font-medium">Vacancy</th>
                <th className="px-3 py-2 font-medium">Source</th>
                <th className="px-3 py-2 font-medium">Experience / skills</th>
                <th className="px-3 py-2 font-medium">Resume</th>
                <th className="px-3 py-2 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-zinc-800/80 align-top last:border-0 hover:bg-zinc-900/30"
                >
                  <td className="px-3 py-2">
                    <div className="font-medium text-zinc-100">{row.fullName}</div>
                    <div className="text-xs text-zinc-400">{row.email}</div>
                    <div className="text-xs text-zinc-500">{row.phone}</div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="max-w-[200px] font-medium text-zinc-200">
                      {row.vacancyTitle}
                    </div>
                    <div className="font-mono text-xs text-zinc-500">{row.vacancyId}</div>
                  </td>
                  <td className="px-3 py-2 text-zinc-400">
                    {row.sourceName ? (
                      <>
                        <span className="text-zinc-300">{row.sourceName}</span>
                        {row.sourceType ? (
                          <span className="ml-1 text-xs text-zinc-500">
                            ({row.sourceType})
                          </span>
                        ) : null}
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="max-w-[220px] px-3 py-2 text-xs text-zinc-400">
                    {row.programs ? (
                      <div>
                        <span className="text-zinc-500">Programs: </span>
                        {row.programs}
                      </div>
                    ) : null}
                    {row.software ? (
                      <div>
                        <span className="text-zinc-500">Skills: </span>
                        {formatSoftware(row.software)}
                      </div>
                    ) : null}
                    {row.experience ? (
                      <div>
                        <span className="text-zinc-500">Experience: </span>
                        {row.experience}
                      </div>
                    ) : null}
                    {row.portfolioLink ? (
                      <a
                        href={row.portfolioLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-amber-400/90 hover:underline"
                      >
                        Portfolio
                      </a>
                    ) : null}
                  </td>
                  <td className="px-3 py-2">
                    {row.hasResume && row.resumeFileName ? (
                      <a
                        href={`/api/admin/vacancy-applications/${row.id}/resume`}
                        className="text-sm text-amber-400/90 hover:underline"
                        download
                      >
                        {row.resumeFileName}
                      </a>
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
    </div>
  );
}
