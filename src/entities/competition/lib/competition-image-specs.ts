/** Слоты изображений соревнования (кадрирование и подсказки в админке). */
export type CompetitionImageSlot =
  | 'heroMobile'
  | 'heroDesktop'
  | 'carouselMobile'
  | 'homepageMobile'
  | 'homepageDesktop'
  | 'featuredDesktop'
  | 'profileMobile'
  | 'profileDesktop'

export type CompetitionImageFieldKey =
  | 'imageUrl'
  | 'heroMobileImageUrl'
  | 'heroDesktopImageUrl'
  | 'iconUrl'
  | 'featuredCardImageUrl'
  | 'homepageMobileImageUrl'
  | 'homepageDesktopImageUrl'
  | 'profileMobileImageUrl'
  | 'profileDesktopImageUrl'

export interface CompetitionImageSpec {
  slot: CompetitionImageSlot
  label: string
  width: number
  height: number
  imageField: CompetitionImageFieldKey
  platform: 'mobile' | 'desktop'
  whereOnSite: string
  /** Нужен чекбокс «Показывать на главной» */
  requiresHomepage?: boolean
}

export const MOBILE_IMAGE_SLOTS: CompetitionImageSlot[] = [
  'heroMobile',
  'carouselMobile',
  'homepageMobile',
  'profileMobile',
]

export const DESKTOP_IMAGE_SLOTS: CompetitionImageSlot[] = [
  'heroDesktop',
  'homepageDesktop',
  'featuredDesktop',
  'profileDesktop',
]

export const COMPETITION_IMAGE_SPECS: CompetitionImageSpec[] = [
  {
    slot: 'heroMobile',
    label: 'Hero страницы соревнования',
    width: 376,
    height: 350,
    imageField: 'heroMobileImageUrl',
    platform: 'mobile',
    whereOnSite:
      'Страница /competitions/… — иллюстрация под заголовком и кнопкой «Участвовать» (мобильная вёрстка)',
  },
  {
    slot: 'heroDesktop',
    label: 'Hero страницы соревнования',
    width: 1440,
    height: 796,
    imageField: 'heroDesktopImageUrl',
    platform: 'desktop',
    whereOnSite:
      'Страница /competitions/… — фоновая картинка справа в шапке (десктоп и планшет)',
  },
  {
    slot: 'carouselMobile',
    label: 'Карусель «Активные соревнования»',
    width: 368,
    height: 350,
    imageField: 'iconUrl',
    platform: 'mobile',
    whereOnSite:
      'Страница /competitions — карусель «Активные соревнования», картинка в карточке слева',
  },
  {
    slot: 'homepageMobile',
    label: 'Постер на главной',
    width: 260,
    height: 345,
    imageField: 'homepageMobileImageUrl',
    platform: 'mobile',
    whereOnSite:
      'Home / — блок «Competitions и задачи», вертикальный постер (мобилка)',
    requiresHomepage: true,
  },
  {
    slot: 'homepageDesktop',
    label: 'Карточка на главной',
    width: 1130,
    height: 432,
    imageField: 'homepageDesktopImageUrl',
    platform: 'desktop',
    whereOnSite:
      'Home / — блок «Competitions и задачи», широкая карточка (ПК)',
    requiresHomepage: true,
  },
  {
    slot: 'featuredDesktop',
    label: 'Избранное соревнование',
    width: 1130,
    height: 432,
    imageField: 'featuredCardImageUrl',
    platform: 'desktop',
    whereOnSite:
      'Страница /competitions — блок «Избранные соревнования», большая карточка вверху',
  },
  {
    slot: 'profileMobile',
    label: 'Карточка участия в профиле',
    width: 296,
    height: 240,
    imageField: 'profileMobileImageUrl',
    platform: 'mobile',
    whereOnSite:
      'Личный кабинет /profile — вкладка «Competitions», фон карточки (мобилка)',
  },
  {
    slot: 'profileDesktop',
    label: 'Карточка участия в профиле',
    width: 1130,
    height: 268,
    imageField: 'profileDesktopImageUrl',
    platform: 'desktop',
    whereOnSite:
      'Личный кабинет /profile — вкладка «Competitions», баннер в карточке (ПК)',
  },
]

export function getImageSpec(slot: CompetitionImageSlot): CompetitionImageSpec {
  const spec = COMPETITION_IMAGE_SPECS.find((s) => s.slot === slot)
  if (!spec) throw new Error(`Unknown image slot: ${slot}`)
  return spec
}

export function formatImageDimensions(spec: CompetitionImageSpec): string {
  return `${spec.width}×${spec.height} px`
}

export function platformLabel(platform: CompetitionImageSpec['platform']): string {
  return platform === 'mobile' ? 'Мобилка' : 'ПК'
}

export function getSpecsForImageField(
  field: CompetitionImageFieldKey,
  slotsFilter?: CompetitionImageSlot[],
): CompetitionImageSpec[] {
  const byField = COMPETITION_IMAGE_SPECS.filter((s) => s.imageField === field)
  if (!slotsFilter?.length) return byField
  return byField.filter((s) => slotsFilter.includes(s.slot))
}

export function getSpecsForPlatform(
  platform: 'mobile' | 'desktop',
): CompetitionImageSpec[] {
  return COMPETITION_IMAGE_SPECS.filter((s) => s.platform === platform)
}
