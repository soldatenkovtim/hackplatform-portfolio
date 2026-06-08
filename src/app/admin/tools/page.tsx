import { redirect } from 'next/navigation'

export default function AdminToolsRedirectPage() {
  redirect('/admin/bug-bounty?section=tools')
}
