import { redirect } from 'next/navigation'

export default function AdminModerateRedirectPage() {
  redirect('/admin/bug-bounty?section=moderate')
}
