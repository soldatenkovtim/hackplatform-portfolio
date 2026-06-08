import { redirect } from 'next/navigation'

type Props = { searchParams: { email?: string } }

/** Code from email не используем без SMTP — сразу atедём на устаноatку пароля. */
export default function VerifyEmailPage({ searchParams }: Props) {
  const raw = searchParams.email
  const email = Array.isArray(raw) ? raw[0]?.trim() ?? '' : typeof raw === 'string' ? raw.trim() : ''
  if (email) {
    redirect(`/auth/set-password?email=${encodeURIComponent(email)}`)
  }
  redirect('/auth?mode=register')
}
