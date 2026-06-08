import { redirect } from 'next/navigation'

/** Competitions перенесены в админку багбаунти. */
export default function AdminCompetitionsRedirectPage() {
  redirect('/admin/bug-bounty?section=competitions')
}
