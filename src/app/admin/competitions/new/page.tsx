import { redirect } from 'next/navigation'

export default function AdminNewCompetitionRedirectPage() {
  redirect('/admin/bug-bounty?section=competitions')
}
