/**
 * Globalе событие обновления профиля.
 *
 * Шапка (`Header`) держит собственный кэш профиля (имя/username), поэтому при
 * изменении имени or ника на странице профиля нужно сообщить ей об этом сразу,
 * не дожидаясь перезагрузки страницы.
 */
export const PROFILE_UPDATED_EVENT = 'profile-updated'

export interface ProfileUpdatedDetail {
  name?: string | null
  username?: string | null
  avatar?: string | null
}

/** Сообщить всем подписчикам (в т.ч. шапке), что профиль был обновлён. */
export function emitProfileUpdated(detail: ProfileUpdatedDetail): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<ProfileUpdatedDetail>(PROFILE_UPDATED_EVENT, { detail }))
}

/** Подписаться на обновления профиля. Возвращает функцию отписки. */
export function onProfileUpdated(handler: (detail: ProfileUpdatedDetail) => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const listener = (event: Event) => {
    handler((event as CustomEvent<ProfileUpdatedDetail>).detail || {})
  }
  window.addEventListener(PROFILE_UPDATED_EVENT, listener)
  return () => window.removeEventListener(PROFILE_UPDATED_EVENT, listener)
}
