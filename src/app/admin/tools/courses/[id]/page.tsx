import { redirect } from 'next/navigation'

export default function AdminEditCourseRedirectPage({
  params,
}: {
  params: { id: string };
}) {
  redirect(`/admin/bug-bounty/platform/courses/${encodeURIComponent(params.id)}`);
}
