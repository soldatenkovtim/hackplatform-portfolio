'use client';

import { useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/button';
import { adminFetchOpts } from '@/lib/admin-fetch-opts';

export function AdminPlatformNotificationsTab() {
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifTargetRole, setNotifTargetRole] = useState('all');
  const [notifSendEmail, setNotifSendEmail] = useState(false);
  const [sending, setSending] = useState(false);

  const inputClass =
    'mt-1 h-10 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500';

  const handleSend = async () => {
    if (!notifTitle.trim() || !notifMessage.trim()) {
      toast.error('Fill in title and message');
      return;
    }
    setSending(true);
    try {
      const res = await fetch('/api/admin/notifications', {
        ...adminFetchOpts,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: notifTitle,
          message: notifMessage,
          targetRole: notifTargetRole,
          sendEmail: notifSendEmail,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        notificationsSent?: number;
        emailsSent?: number;
      };
      if (!res.ok) {
        toast.error(data.error ?? 'Failed to send');
        return;
      }
      toast.success(
        `Sent ${data.notificationsSent ?? 0} notifications` +
          (data.emailsSent ? `, ${data.emailsSent} emails` : ''),
      );
      setNotifTitle('');
      setNotifMessage('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-xl space-y-4">
      <p className="text-sm text-zinc-500">In-app broadcast, optionally via email.</p>
      <label className="block text-xs text-zinc-500">
        Title
        <input
          type="text"
          value={notifTitle}
          onChange={(e) => setNotifTitle(e.target.value)}
          className={inputClass}
        />
      </label>
      <label className="block text-xs text-zinc-500">
        Message
        <textarea
          value={notifMessage}
          onChange={(e) => setNotifMessage(e.target.value)}
          rows={4}
          className={`${inputClass} min-h-[100px] py-2`}
        />
      </label>
      <label className="block text-xs text-zinc-500">
        Recipients
        <select
          value={notifTargetRole}
          onChange={(e) => setNotifTargetRole(e.target.value)}
          className={inputClass}
        >
          <option value="all">Everyone</option>
          <option value="user">Users</option>
          <option value="partner">Partners</option>
          <option value="mentor">Mentors</option>
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm text-zinc-300">
        <input
          type="checkbox"
          checked={notifSendEmail}
          onChange={(e) => setNotifSendEmail(e.target.checked)}
          className="rounded border-zinc-600"
        />
        <Mail className="h-4 w-4" />
        Also send email
      </label>
      <Button type="button" disabled={sending} onClick={() => void handleSend()}>
        <Send className="mr-2 h-4 w-4" />
        {sending ? 'Sending…' : 'Send'}
      </Button>
    </div>
  );
}
