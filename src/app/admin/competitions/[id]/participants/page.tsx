import { redirect } from 'next/navigation'

export default function AdminCompetitionParticipantsRedirectPage() {
  redirect('/admin/bug-bounty?section=competitions')
}
