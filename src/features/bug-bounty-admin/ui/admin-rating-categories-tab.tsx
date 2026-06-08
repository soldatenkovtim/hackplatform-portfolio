'use client';

import { useCallback, useEffect, useState } from 'react';
import { GripVertical, Plus, Pencil, Trash2, X, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';

interface RatingCategory {
  id: string;
  label: string;
  themes: string[];
  order: number;
  active: boolean;
}

export function AdminRatingCategoriesTab() {
  const [categories, setCategories] = useState<RatingCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editThemes, setEditThemes] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newThemes, setNewThemes] = useState('');

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/bug-bounty/admin/rating-categories', { credentials: 'include' });
      if (!res.ok) throw new Error('fetch failed');
      const data = await res.json();
      setCategories(data.categories ?? []);
    } catch {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const apiAction = async (body: Record<string, unknown>) => {
    const res = await fetch('/api/bug-bounty/admin/rating-categories', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error ?? 'Error');
    }
    const data = await res.json();
    setCategories(data.categories ?? []);
    return data;
  };

  const handleAdd = async () => {
    const label = newLabel.trim();
    if (!label) {
      toast.error('Enter a name');
      return;
    }
    const id = label.toLowerCase().replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || `cat_${Date.now()}`;
    try {
      await apiAction({
        action: 'add',
        id,
        label,
        themes: newThemes.split(',').map((t) => t.trim()).filter(Boolean),
        active: true,
      });
      toast.success(`Category "${label}" added`);
      setShowAdd(false);
      setNewLabel('');
      setNewThemes('');
    } catch (e: unknown) {
      toast.error((e as Error).message);
    }
  };

  const handleUpdate = async (id: string) => {
    try {
      await apiAction({
        action: 'update',
        id,
        label: editLabel.trim(),
        themes: editThemes.split(',').map((t) => t.trim()).filter(Boolean),
      });
      toast.success('Category updated');
      setEditingId(null);
    } catch (e: unknown) {
      toast.error((e as Error).message);
    }
  };


  const handleDelete = async (id: string) => {
    if (!confirm('Delete category?')) return;
    try {
      await apiAction({ action: 'delete', id });
      toast.success('Category deleted');
    } catch (e: unknown) {
      toast.error((e as Error).message);
    }
  };

  const startEdit = (cat: RatingCategory) => {
    setEditingId(cat.id);
    setEditLabel(cat.label);
    setEditThemes(cat.themes.join(', '));
  };

  if (loading) {
    return <div className="text-zinc-400 py-8 text-center">Loading categories…</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-zinc-100">Rating categories</h3>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="border-zinc-700 text-zinc-200"
          onClick={() => setShowAdd(!showAdd)}
        >
          <Plus size={16} className="mr-1" />
          Add
        </Button>
      </div>

      <p className="text-sm text-zinc-400">
        Category badges appear in rating tables (competitions, bug bounty).
        You can add, edit, and hide categories.
        The &quot;Themes&quot; field links a category to competitions with matching themes.
      </p>

      {showAdd && (
        <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Name</label>
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Cryptocurrencies"
                className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-zinc-500"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Themes (comma-separated)</label>
              <input
                type="text"
                value={newThemes}
                onChange={(e) => setNewThemes(e.target.value)}
                placeholder="Crypto, DeFi"
                className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-zinc-500"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="button" size="sm" onClick={handleAdd}>
              Create
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-zinc-400"
              onClick={() => setShowAdd(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="rounded-lg border border-zinc-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase w-10" />
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase">Name</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-zinc-400 uppercase">Themes</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-zinc-400 uppercase w-28">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                <td className="px-4 py-3 text-zinc-500">
                  <GripVertical size={16} />
                </td>
                <td className="px-4 py-3">
                  {editingId === cat.id ? (
                    <input
                      type="text"
                      value={editLabel}
                      onChange={(e) => setEditLabel(e.target.value)}
                      className="rounded border border-zinc-600 bg-zinc-800 px-2 py-1 text-sm text-zinc-100 outline-none w-full"
                    />
                  ) : (
                    <span className="text-zinc-100">{cat.label}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {editingId === cat.id ? (
                    <input
                      type="text"
                      value={editThemes}
                      onChange={(e) => setEditThemes(e.target.value)}
                      placeholder="Analytics, Data"
                      className="rounded border border-zinc-600 bg-zinc-800 px-2 py-1 text-sm text-zinc-100 outline-none w-full"
                    />
                  ) : (
                    <span className="text-zinc-400 text-xs">
                      {cat.themes.length > 0 ? cat.themes.join(', ') : '— all —'}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {editingId === cat.id ? (
                    <div className="flex gap-1 justify-end">
                      <button
                        type="button"
                        onClick={() => void handleUpdate(cat.id)}
                        className="rounded p-1 text-emerald-400 hover:bg-zinc-700"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded p-1 text-zinc-400 hover:bg-zinc-700"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-1 justify-end">
                      <button
                        type="button"
                        onClick={() => startEdit(cat)}
                        className="rounded p-1 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(cat.id)}
                        className="rounded p-1 text-zinc-400 hover:bg-zinc-700 hover:text-red-400"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {categories.length === 0 && (
        <p className="text-center text-zinc-500 py-4">No categories. Add the first one.</p>
      )}
    </div>
  );
}
