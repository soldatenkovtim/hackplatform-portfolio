import { redirect } from 'next/navigation'

export default function AdminNewCourseRedirectPage() {
  redirect('/admin/bug-bounty/platform/courses/new')
}
