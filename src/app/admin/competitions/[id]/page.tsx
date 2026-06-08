import { redirect } from 'next/navigation'

export default function AdminEditCompetitionRedirectPage() {
  redirect('/admin/bug-bounty?section=competitions')
}
