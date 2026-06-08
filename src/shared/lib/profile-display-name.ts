/** First name в шапке профиля и меню: полное имя → username → локальная hourть почты. */
export function getProfileDisplayName(user: {
  name?: string | null
  username?: string | null
  email?: string | null
}): string {
  const name = user.name?.trim()
  if (name) return name

  const username = user.username?.trim()
  if (username) return username

  const email = user.email?.trim()
  if (email) {
    const local = email.split('@')[0]?.trim()
    if (local) return local
  }

  return 'User'
}
