'use client';

import { useCallback, useEffect, useState } from 'react';
import { FileText, MessageSquare, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import { cn } from '@/shared/lib/utils';
import { adminFetchOpts } from '@/lib/admin-fetch-opts';

type PostRow = {
  id: string;
  title: string;
  content: string;
  author: { name: string };
  publishedAt: string;
};

type CommentRow = {
  id: string;
  content: string;
  author: { name: string };
  postId: string;
  createdAt: string;
};

export function AdminPlatformModerateTab() {
  const [tab, setTab] = useState<'posts' | 'comments'>('posts');
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        fetch('/api/admin/moderate/posts', adminFetchOpts),
        fetch('/api/admin/moderate/comments', adminFetchOpts),
      ]);
      if (pRes.ok) setPosts(await pRes.json());
      if (cRes.ok) setComments(await cRes.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const deletePost = async (id: string) => {
    if (!window.confirm('Delete post?')) return;
    const res = await fetch(`/api/admin/moderate/posts?id=${encodeURIComponent(id)}`, {
      ...adminFetchOpts,
      method: 'DELETE',
    });
    if (!res.ok) {
      toast.error('Failed to delete');
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== id));
    toast.success('Post deleted');
  };

  const deleteComment = async (id: string) => {
    if (!window.confirm('Delete comment?')) return;
    const res = await fetch(`/api/admin/moderate/comments?id=${encodeURIComponent(id)}`, {
      ...adminFetchOpts,
      method: 'DELETE',
    });
    if (!res.ok) {
      toast.error('Failed to delete');
      return;
    }
    setComments((prev) => prev.filter((c) => c.id !== id));
    toast.success('Comment deleted');
  };

  if (loading) {
    return <p className="text-sm text-zinc-500">Loading…</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 border-b border-zinc-800 pb-2">
        <button
          type="button"
          onClick={() => setTab('posts')}
          className={cn(
            'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm',
            tab === 'posts' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:bg-zinc-800',
          )}
        >
          <FileText className="h-4 w-4" />
          Posts ({posts.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('comments')}
          className={cn(
            'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm',
            tab === 'comments' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:bg-zinc-800',
          )}
        >
          <MessageSquare className="h-4 w-4" />
          Comments ({comments.length})
        </button>
      </div>

      {tab === 'posts' ? (
        posts.length === 0 ? (
          <p className="text-sm text-zinc-500">No posts</p>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <div
                key={post.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4"
              >
                <div className="min-w-0 flex-1">
                  <h4 className="font-medium text-zinc-100">{post.title}</h4>
                  <p className="mt-1 line-clamp-2 text-sm text-zinc-400">{post.content}</p>
                  <p className="mt-2 text-xs text-zinc-500">
                    {post.author.name} · {new Date(post.publishedAt).toLocaleDateString('ru-RU')}
                  </p>
                </div>
                <Button type="button" size="sm" variant="destructive" onClick={() => void deletePost(post.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )
      ) : comments.length === 0 ? (
        <p className="text-sm text-zinc-500">No comments</p>
      ) : (
        <div className="space-y-3">
          {comments.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm text-zinc-200">{c.content}</p>
                <p className="mt-2 text-xs text-zinc-500">
                  {c.author.name} · post {c.postId} ·{' '}
                  {new Date(c.createdAt).toLocaleDateString('ru-RU')}
                </p>
              </div>
              <Button type="button" size="sm" variant="destructive" onClick={() => void deleteComment(c.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
