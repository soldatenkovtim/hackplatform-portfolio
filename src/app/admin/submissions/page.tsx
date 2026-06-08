import { redirect } from 'next/navigation'

export default function AdminSubmissionsRedirectPage() {
  redirect('/admin/bug-bounty?section=submissions')
}
