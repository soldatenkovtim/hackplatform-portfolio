import type { AppProps } from 'next/app'

/**
 * Минимальный корень Pages Router: нужен, чтобы существовал fallback `/_error`
 * для dev/prod, когда App Router не может отрендерить `app/error.tsx`.
 */
export default function PagesRoot({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />
}
