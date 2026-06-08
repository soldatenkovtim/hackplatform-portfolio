import { redirect } from 'next/navigation'

export default function AdminEditDatasetRedirectPage({
  params,
}: {
  params: { id: string };
}) {
  redirect(`/admin/bug-bounty/platform/datasets/${encodeURIComponent(params.id)}`);
}
