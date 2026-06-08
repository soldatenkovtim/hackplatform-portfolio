import { redirect } from 'next/navigation'

export default function AdminNewDatasetRedirectPage() {
  redirect('/admin/bug-bounty/platform/datasets/new')
}
