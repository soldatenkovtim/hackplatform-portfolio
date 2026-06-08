import { redirect } from 'next/navigation'

/** Панель competitions перенесена в админку багбаунти. */
export default function AdminDashboardRedirectPage() {
  redirect('/admin/bug-bounty?section=competitions')
}
