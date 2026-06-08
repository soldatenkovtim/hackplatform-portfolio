'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { PARTNER_SLUGS } from '@/entities/partner/data';
import { PartnerVacancies } from '@/entities/partner/ui/partner-vacancies';
import type { Vacancy } from '@/entities/partner/types';
import type { PartnerVacancyAdminDto } from '@/entities/partner/lib/partner-vacancy-db';
import { adminFetchOpts } from '@/lib/admin-fetch-opts';
import { categoryBadgeStyles } from '@/entities/vacancy/lib/category-badge';

const fetchOpts = adminFetchOpts;

const EMPLOYMENT_OPTIONS = [
  { value: '', label: '—' },
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'remote', label: 'Remote' },
] as const;

const VARIANT_OPTIONS = [
  { value: '', label: 'No badge' },
  { value: 'purple', label: 'Purple (legal)' },
  { value: 'blue', label: 'Blue (analytics)' },
  { value: 'yellow', label: 'Yellow (engineering)' },
  { value: 'green', label: 'Green' },
] as const;

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function arrayToLines(items: string[] | undefined): string {
  return (items ?? []).join('\n');
}

type FormState = {
  partnerId: string;
  slug: string;
  published: boolean;
  sortOrder: string;
  category: string;
  categoryVariant: string;
  title: string;
  description: string;
  location: string;
  employmentType: string;
  requirements: string;
  responsibilities: string;
  conditions: string;
};

const emptyForm = (partnerId = 'viking'): FormState => ({
  partnerId,
  slug: '',
  published: false,
  sortOrder: '0',
  category: '',
  categoryVariant: 'yellow',
  title: '',
  description: '',
  location: '',
  employmentType: 'full-time',
  requirements: '',
  responsibilities: '',
  conditions: '',
});

function rowToForm(row: PartnerVacancyAdminDto): FormState {
  return {
    partnerId: row.partnerId,
    slug: row.slug,
    published: row.published,
    sortOrder: String(row.sortOrder),
    category: row.category ?? '',
    categoryVariant: row.categoryVariant ?? '',
    title: row.title,
    description: row.description,
    location: row.location ?? '',
    employmentType: row.employmentType ?? '',
    requirements: arrayToLines(row.requirements),
    responsibilities: arrayToLines(row.responsibilities),
    conditions: arrayToLines(row.conditions),
  };
}

const inputClass =
  'w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-amber-500/50 focus:outline-none';

const labelClass = 'text-xs font-medium uppercase tracking-wide text-zinc-500';

export function AdminPartnerVacanciesTab() {
  const [rows, setRows] = useState<PartnerVacancyAdminDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterPartnerId, setFilterPartnerId] = useState<string>('');

  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(() => emptyForm());
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = filterPartnerId
        ? `?partnerId=${encodeURIComponent(filterPartnerId)}`
        : '';
      const res = await fetch(`/api/admin/partner-vacancies${q}`, fetchOpts);
      const data = (await res.json()) as {
        error?: string;
        vacancies?: PartnerVacancyAdminDto[];
      };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to load vacancies');
        setRows([]);
        return;
      }
      setRows(data.vacancies ?? []);
    } finally {
      setLoading(false);
    }
  }, [filterPartnerId]);

  useEffect(() => {
    void load();
  }, [load]);

  const previewVacancy = useMemo((): Vacancy | null => {
    if (!form.title.trim()) return null;
    return {
      id: form.slug.trim() || 'preview-slug',
      category: form.category.trim() || undefined,
      categoryVariant:
        (form.categoryVariant as Vacancy['categoryVariant']) || undefined,
      title: form.title.trim(),
      description: form.description.trim() || 'Job description',
      location: form.location.trim() || undefined,
      employmentType:
        (form.employmentType as Vacancy['employmentType']) || undefined,
      requirements: linesToArray(form.requirements),
      responsibilities: linesToArray(form.responsibilities),
      conditions: linesToArray(form.conditions),
    };
  }, [form]);

  const openCreate = () => {
    setEditId(null);
    setForm(emptyForm(filterPartnerId || 'viking'));
    setFormOpen(true);
  };

  const openEdit = (row: PartnerVacancyAdminDto) => {
    setEditId(row.id);
    setForm(rowToForm(row));
    setFormOpen(true);
  };

  const buildPayload = () => ({
    partnerId: form.partnerId,
    slug: form.slug,
    published: form.published,
    sortOrder: parseInt(form.sortOrder, 10) || 0,
    category: form.category || null,
    categoryVariant: form.categoryVariant || null,
    title: form.title,
    description: form.description,
    location: form.location || null,
    employmentType: form.employmentType || null,
    requirements: linesToArray(form.requirements),
    responsibilities: linesToArray(form.responsibilities),
    conditions: linesToArray(form.conditions),
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = buildPayload();
      const url = editId
        ? `/api/admin/partner-vacancies/${editId}`
        : '/api/admin/partner-vacancies';
      const res = await fetch(url, {
        ...fetchOpts,
        method: editId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to save');
        return;
      }
      toast.success(editId ? 'Vacancy updated' : 'Vacancy created');
      setFormOpen(false);
      void load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete vacancy? Applications remain in admin, but the card will disappear from the site.')) {
      return;
    }
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/partner-vacancies/${id}`, {
        ...fetchOpts,
        method: 'DELETE',
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to delete');
        return;
      }
      toast.success('Deleted');
      void load();
    } finally {
      setDeletingId(null);
    }
  };

  const partnerName =
    PARTNER_SLUGS.find((p) => p.id === form.partnerId)?.name ?? form.partnerId;

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 text-sm text-zinc-400">
        <p className="m-0">
          Jobs for pages{' '}
          <span className="text-zinc-200">/partners/[id]</span>. Card and modal
          match the Viking design (Figma{' '}
          <span className="text-zinc-300">2182-61699</span>, modal{' '}
          <span className="text-zinc-300">2182-61410</span>). Published entries
          appear on the site; without published entries the jobs section on
          the partner page is hidden.
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
          <li>Slug — id for applications (e.g. viking-cpp-developer)</li>
          <li>Requirements on card; responsibilities and terms in modal</li>
          <li>Badges: {Object.keys(categoryBadgeStyles).join(', ')}</li>
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-zinc-400">
          Partner
          <select
            value={filterPartnerId}
            onChange={(e) => setFilterPartnerId(e.target.value)}
            className={inputClass + ' w-auto min-w-[160px]'}
          >
            <option value="">All</option>
            {PARTNER_SLUGS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <Button type="button" size="sm" onClick={() => void load()} disabled={loading}>
          Refresh
        </Button>
        <Button
          type="button"
          size="sm"
          className="bg-amber-600 text-zinc-950 hover:bg-amber-500"
          onClick={openCreate}
        >
          + Job
        </Button>
      </div>

      {loading && rows.length === 0 ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-zinc-500">
          No jobs in DB. Create the first via &quot;+ Job&quot;.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm text-zinc-200">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-500">
                <th className="px-3 py-2 font-medium">Partner</th>
                <th className="px-3 py-2 font-medium">Job</th>
                <th className="px-3 py-2 font-medium">Slug</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Order</th>
                <th className="px-3 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-zinc-800/80 align-top last:border-0 hover:bg-zinc-900/30"
                >
                  <td className="px-3 py-2 text-zinc-300">
                    {PARTNER_SLUGS.find((p) => p.id === row.partnerId)?.name ??
                      row.partnerId}
                  </td>
                  <td className="max-w-[220px] px-3 py-2">
                    <div className="font-medium text-zinc-100">{row.title}</div>
                    {row.category ? (
                      <div className="text-xs text-zinc-500">{row.category}</div>
                    ) : null}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs text-zinc-500">
                    {row.slug}
                  </td>
                  <td className="px-3 py-2">
                    {row.published ? (
                      <span className="text-emerald-400/90">Published</span>
                    ) : (
                      <span className="text-zinc-500">Draft</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-zinc-500">{row.sortOrder}</td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-zinc-300"
                        onClick={() => openEdit(row)}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-red-400/90"
                        disabled={deletingId === row.id}
                        onClick={() => void handleDelete(row.id)}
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

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto border-zinc-800 bg-zinc-950 text-zinc-100">
          <DialogHeader>
            <DialogTitle>
              {editId ? 'Edit job' : 'New partner job'}
            </DialogTitle>
            <DialogDescription className="text-zinc-500">
              Fields match the card on /partners/{form.partnerId || '…'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="flex flex-col gap-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className={labelClass}>Partner *</span>
                  <select
                    value={form.partnerId}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, partnerId: e.target.value }))
                    }
                    className={inputClass}
                  >
                    {PARTNER_SLUGS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className={labelClass}>Slug *</span>
                  <input
                    value={form.slug}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, slug: e.target.value }))
                    }
                    className={inputClass}
                    placeholder="viking-cpp-developer"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className={labelClass}>Title *</span>
                <input
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                  className={inputClass}
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className={labelClass}>Description (card) *</span>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  rows={4}
                  className={inputClass}
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className={labelClass}>Category (badge)</span>
                  <input
                    value={form.category}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, category: e.target.value }))
                    }
                    className={inputClass}
                    placeholder="Engineering"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className={labelClass}>Badge color</span>
                  <select
                    value={form.categoryVariant}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, categoryVariant: e.target.value }))
                    }
                    className={inputClass}
                  >
                    {VARIANT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className={labelClass}>City</span>
                  <input
                    value={form.location}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, location: e.target.value }))
                    }
                    className={inputClass}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className={labelClass}>Employment</span>
                  <select
                    value={form.employmentType}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, employmentType: e.target.value }))
                    }
                    className={inputClass}
                  >
                    {EMPLOYMENT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className={labelClass}>Requirements (one line = one item)</span>
                <textarea
                  value={form.requirements}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, requirements: e.target.value }))
                  }
                  rows={5}
                  className={inputClass}
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className={labelClass}>Responsibilities (modal)</span>
                <textarea
                  value={form.responsibilities}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, responsibilities: e.target.value }))
                  }
                  rows={4}
                  className={inputClass}
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className={labelClass}>Terms (modal)</span>
                <textarea
                  value={form.conditions}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, conditions: e.target.value }))
                  }
                  rows={4}
                  className={inputClass}
                />
              </label>

              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, published: e.target.checked }))
                    }
                  />
                  Published on site
                </label>
                <label className="flex items-center gap-2 text-sm text-zinc-400">
                  Order
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, sortOrder: e.target.value }))
                    }
                    className={inputClass + ' w-20'}
                  />
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  className="bg-amber-600 text-zinc-950 hover:bg-amber-500"
                  disabled={saving}
                  onClick={() => void handleSave()}
                >
                  {saving ? 'Saving…' : 'Save'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="border-zinc-700"
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <p className={labelClass}>Card preview</p>
              <div
                className="rounded-lg p-4"
                style={{ backgroundColor: '#050505' }}
              >
                {previewVacancy ? (
                  <PartnerVacancies
                    vacancies={[previewVacancy]}
                    partnerName={partnerName}
                    partnerId={form.partnerId}
                    centered
                  />
                ) : (
                  <p className="text-sm text-zinc-600">Enter a title for preview</p>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
