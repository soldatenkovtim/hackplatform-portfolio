import { redirect } from 'next/navigation'

/** Платформенная админка перенесена в bug bounty. */
export default function AdminPageRedirect() {
  redirect('/admin/bug-bounty?section=platform')
}
