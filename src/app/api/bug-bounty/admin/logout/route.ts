import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import {
  BB_ADMIN_ACCOUNT_COOKIE_NAME,
  BB_ADMIN_COOKIE_NAME,
} from '@/shared/lib/bug-bounty/admin-session-cookie'

export const dynamic = 'force-dynamic'

/**
 * Сбрасывает обе cookie сразу: и root, и дочернюю. Один кнопочный «Log out» в UI.
 */
export async function POST() {
  const cookieStore = await cookies()
  cookieStore.set(BB_ADMIN_COOKIE_NAME, '', { path: '/', maxAge: 0 })
  cookieStore.set(BB_ADMIN_ACCOUNT_COOKIE_NAME, '', { path: '/', maxAge: 0 })
  return NextResponse.json({ ok: true })
}
