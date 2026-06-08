'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Database, Edit, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import { cn } from '@/shared/lib/utils';
import type { Dataset } from '@/entities/dataset/types';
import type { Course } from '@/entities/course/types';
import { adminFetchOpts } from '@/lib/admin-fetch-opts';

type ToolsTab = 'datasets' | 'courses';

export function AdminPlatformToolsTab() {
  const [activeTab, setActiveTab] = useState<ToolsTab>('datasets');
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);

  const loadDatasets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/tools', adminFetchOpts);
      if (!res.ok) throw new Error();
      setDatasets(await res.json());
    } catch {
      toast.error('Failed to load datasets');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/courses', adminFetchOpts);
      if (!res.ok) throw new Error();
      setCourses(await res.json());
    } catch {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'datasets') void loadDatasets();
    else void loadCourses();
  }, [activeTab, loadDatasets, loadCourses]);

  const deleteDataset = async (id: string) => {
    if (!window.confirm('Delete dataset?')) return;
    const res = await fetch(`/api/admin/datasets/${encodeURIComponent(id)}`, {
      ...adminFetchOpts,
      method: 'DELETE',
    });
    if (!res.ok) {
      toast.error('Failed to delete');
      return;
    }
    setDatasets((prev) => prev.filter((d) => d.id !== id));
    toast.success('Deleted');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('datasets')}
            className={cn(
              'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm',
              activeTab === 'datasets' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:bg-zinc-800',
            )}
          >
            <Database className="h-4 w-4" />
            Datasets
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('courses')}
            className={cn(
              'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm',
              activeTab === 'courses' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:bg-zinc-800',
            )}
          >
            <BookOpen className="h-4 w-4" />
            Courses
          </button>
        </div>
        {activeTab === 'datasets' ? (
          <Link href="/admin/bug-bounty/platform/datasets/new">
            <Button type="button" size="sm">
              <Plus className="mr-1 h-4 w-4" />
              Dataset
            </Button>
          </Link>
        ) : (
          <Link href="/admin/bug-bounty/platform/courses/new">
            <Button type="button" size="sm">
              <Plus className="mr-1 h-4 w-4" />
              Course
            </Button>
          </Link>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : activeTab === 'datasets' ? (
        datasets.length === 0 ? (
          <p className="text-sm text-zinc-500">No datasets</p>
        ) : (
          <div className="space-y-2">
            {datasets.map((d) => (
              <div
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-800 px-4 py-3"
              >
                <div>
                  <div className="font-medium text-zinc-100">{d.title}</div>
                  <div className="text-xs text-zinc-500">{d.id}</div>
                </div>
                <div className="flex gap-2">
                  <Link href={`/admin/bug-bounty/platform/datasets/${encodeURIComponent(d.id)}`}>
                    <Button type="button" size="sm" variant="outline" className="border-zinc-600">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => void deleteDataset(d.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : courses.length === 0 ? (
        <p className="text-sm text-zinc-500">No courses</p>
      ) : (
        <div className="space-y-2">
          {courses.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-800 px-4 py-3"
            >
              <div>
                <div className="font-medium text-zinc-100">{c.title}</div>
                <div className="text-xs text-zinc-500">{c.id}</div>
              </div>
              <Link href={`/admin/bug-bounty/platform/courses/${encodeURIComponent(c.id)}`}>
                <Button type="button" size="sm" variant="outline" className="border-zinc-600">
                  <Edit className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
