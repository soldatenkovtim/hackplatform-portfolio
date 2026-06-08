import type { Competition } from '../types'
import { DEFAULT_TRADING_RULES_SECTIONS } from './default-rules-sections'

/** Соревнование «Ручной и Алго трейдинг» — основное избранное. */
export const MANUAL_ALGO_TRADING_ID = 'manual-algo-trading'

/** Старый id из Figma-макета — редирект на актуальное соревнование. */
export const LEGACY_SHOWCASE_ID = 'figma-featured-trader-diary'

export const DEFAULT_FEATURED_CARD_BG = '/competitions/featured-card-bg.png'

export const manualAlgoTradingSeed: Competition = {
  id: MANUAL_ALGO_TRADING_ID,
  slug: 'manual-algo-trading',
  showOnHomepage: true,
  title: 'Ручной и Алго трейдинг',
  shortDescription:
    'Соревнование для ручных и алго трейдеров на российских и американских рынках',
  description:
    'Проверьте новый сервис HackPlatformа в реальных сценариях: от поиска точки входа до анализа сделок и контроля рисков.\n\n' +
    'Соревнование для ручных и алгоритмических трейдеров на российских и американских рынках. ' +
    'Участники демонстрируют стратегии, управление рисками и качество исполнения.',
  status: 'open',
  theme: 'Analytics',
  level: 'intermediate',
  startDate: '2026-05-11T00:00:00',
  endDate: '2026-06-11T23:59:59',
  organizer: 'HackPlatform Коллаб',
  prize: '500 000 рублей',
  participantsCount: 0,
  isHiring: true,
  category: 'featured',
  featuredCardImageUrl: DEFAULT_FEATURED_CARD_BG,
  imageUrl: DEFAULT_FEATURED_CARD_BG,
  tags: ['трейдинг', 'алготрейдинг', 'ручной трейдинг', 'HackPlatform'],
  scoringMode: 'profit_loss',
  registrationCriteria: [
    {
      id: 'market',
      label: 'Выберите предпочитаемый рынок',
      options: [
        { id: 'ru', label: 'Российский рынок (Acme Exchange)' },
        { id: 'us', label: 'Американский рынок' },
      ],
    },
    {
      id: 'style',
      label: 'Ваш стиль торговли',
      options: [
        { id: 'manual', label: 'Ручной трейдинг' },
        { id: 'algo', label: 'Алготрейдинг' },
      ],
    },
  ],
  rulesSections: DEFAULT_TRADING_RULES_SECTIONS,
}

export function resolveCompetitionId(id: string): string {
  return id === LEGACY_SHOWCASE_ID ? MANUAL_ALGO_TRADING_ID : id
}
