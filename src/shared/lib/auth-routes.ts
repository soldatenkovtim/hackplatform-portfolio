type AuthMode = 'login' | 'register'

export function buildAuthHref(options?: {
  mode?: AuthMode
  callbackUrl?: string
}): string {
  const params = new URLSearchParams()

  if (options?.mode === 'register') {
    params.set('mode', 'register')
  }

  const callbackUrl = options?.callbackUrl?.trim()
  if (callbackUrl?.startsWith('/') && !callbackUrl.startsWith('//')) {
    params.set('callbackUrl', callbackUrl)
  }

  const query = params.toString()
  return query ? `/auth?${query}` : '/auth'
}
