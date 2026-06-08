import type { CompetitionRuleSection } from '../types'

/** Default rules template (editable in admin). */
export const DEFAULT_TRADING_RULES_SECTIONS: CompetitionRuleSection[] = [
  {
    title: '1. Participants',
    body: 'All users who complete registration for the competition.',
  },
  {
    title: '2. Competition format',
    body:
      'Participants trade on Russian and US markets under the organizer rules. Results (profit/loss) are entered by the organizer based on trading terminal data.',
  },
  {
    title: '3. Scoring',
    body:
      'Leaderboard placement is determined by profit/loss over the tournament period. Organizers may adjust values with justification.',
  },
  {
    title: '4. Prize pool',
    body: 'Prizes and the number of winners are listed on the competition page.',
  },
  {
    title: '5. Timeline and organizer decisions',
    body:
      'Dates are listed on the competition page. Organizer decisions are final.',
  },
]
