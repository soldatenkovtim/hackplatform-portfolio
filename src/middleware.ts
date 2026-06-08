import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const HIDDEN_ROUTE_PATTERNS: RegExp[] = [
  /^\/auth\/onboarding\/?$/,
  /^\/settings\/?$/,
  /^\/progress\/?$/,
  /^\/rating\/?$/,
  /^\/blog(?:\/[^/]+)?\/?$/,
  /^\/datasets(?:\/[^/]+)?\/?$/,
  /^\/groups(?:\/.*)?$/,
  /^\/tools(?:\/.*)?$/,
  /^\/competitions\/partner\/?$/,
  /^\/partner\/(?:login|dashboard)\/?$/,
  /^\/mentor\/(?:login|dashboard|goals|materials|sessions|students)\/?$/,
  /^\/judge\/(?:login|dashboard)\/?$/,
  /^\/works\/?$/,
]

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  if (HIDDEN_ROUTE_PATTERNS.some((pattern) => pattern.test(pathname))) {
    return NextResponse.rewrite(new URL('/404', request.url))
  }

  const response = NextResponse.next()
  
  // Добавляем текущий pathname в заголовок для использования в layout
  response.headers.set('x-pathname', pathname)
  
  return response
}

export const config = {
  matcher: [
    // Исключаем /_next/*, /api/*, служебные пути Vercel и favicon — иначе в dev ломается
    // подгрузка чанков / flight → «missing required error components, refreshing...».
    '/((?!api/|_next/|_vercel/|favicon.ico).*)',
  ],
}
