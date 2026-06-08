type UserAvatarProps = {
  src?: string | null
  alt?: string
  /** Для `<img>` — обычно `size-full object-cover`; для плейсхолдера — размеры контейнера. */
  className?: string
}

/**
 * `aspect-square w-full` — аватар всегда квадратный по ширине родителя,
 * не зависит от глобального `img { height:auto; max-width:100%; }` в `globals.css`.
 */
const MEDIA_CLASS =
  'block aspect-square w-full max-w-none shrink-0 object-cover'

const FALLBACK_CLASS =
  'flex aspect-square w-full max-w-none shrink-0 items-center justify-center bg-[#2c2c33] font-[family-name:var(--font-inter)] text-lg font-semibold leading-none text-white/40 select-none'

/** Аватар пользователя; без фото — нейтральный плейсхолдер «?» (как в Steam). */
export function UserAvatar({ src, alt = '', className }: UserAvatarProps) {
  const url = src?.trim()
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- внешние URL аватаров
      <img src={url} alt={alt} className={className ?? MEDIA_CLASS} />
    )
  }

  return (
    <span className={[FALLBACK_CLASS, className].filter(Boolean).join(' ')} aria-hidden>
      ?
    </span>
  )
}
