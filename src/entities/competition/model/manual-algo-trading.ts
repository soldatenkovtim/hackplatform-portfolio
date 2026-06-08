import type { Competition } from '../types'
import { DEFAULT_TRADING_RULES_SECTIONS } from './default-rules-sections'

/** Featured competition: Manual and Algo Trading. */
export const MANUAL_ALGO_TRADING_ID = 'manual-algo-trading'

/** Legacy Figma showcase id — redirects to the current competition. */
export const LEGACY_SHOWCASE_ID = 'figma-featured-trader-diary'

export const DEFAULT_FEATURED_CARD_BG = '/competitions/featured-card-bg.png'

export const manualAlgoTradingSeed: Competition = {
  id: MANUAL_ALGO_TRADING_ID,
  slug: 'manual-algo-trading',
  showOnHomepage: true,
  title: 'Manual and Algo Trading',
  shortDescription:
    'A competition for manual and algo traders on Russian and US markets',
  description:
    'Test the new HackPlatform service in real scenarios: from finding entry points to analyzing trades and managing risk.\n\n' +
    'A competition for manual and algorithmic traders on Russian and US markets. ' +
    'Participants demonstrate strategies, risk management, and execution quality.',
  status: 'open',
  theme: 'Analytics',
  level: 'intermediate',
  startDate: '2026-05-11T00:00:00',
  endDate: '2026-06-11T23:59:59',
  organizer: 'HackPlatform Collab',
  prize: '500,000 RUB equivalent',
  participantsCount: 0,
  isHiring: true,
  category: 'featured',
  featuredCardImageUrl: DEFAULT_FEATURED_CARD_BG,
  imageUrl: DEFAULT_FEATURED_CARD_BG,
  tags: ['trading', 'algo trading', 'manual trading', 'HackPlatform'],
  scoringMode: 'profit_loss',
  registrationCriteria: [
    {
      id: 'market',
      label: 'Choose your preferred market',
      options: [
        { id: 'ru', label: 'Russian market (Acme Exchange)' },
        { id: 'us', label: 'US market' },
      ],
    },
    {
      id: 'style',
      label: 'Your trading style',
      options: [
        { id: 'manual', label: 'Manual trading' },
        { id: 'algo', label: 'Algo trading' },
      ],
    },
  ],
  rulesSections: DEFAULT_TRADING_RULES_SECTIONS,
}

export function resolveCompetitionId(id: string): string {
  return id === LEGACY_SHOWCASE_ID ? MANUAL_ALGO_TRADING_ID : id
}
