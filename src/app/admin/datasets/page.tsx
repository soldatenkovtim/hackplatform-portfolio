import { redirect } from 'next/navigation'

export default function AdminDatasetsRedirectPage() {
  redirect('/admin/bug-bounty?section=tools')
}
