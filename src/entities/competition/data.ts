import { Competition } from './types'

const finamChallengeDescription = `The Acme Capital Algo Trading Challenge is a hands-on competition for building and testing trading strategies on real market data.

Participants design an algorithmic strategy that performs consistently on historical data and delivers competitive results against the defined metrics.
The format mirrors industry conditions: financial time series, infrastructure constraints, and a focus on practical outcomes rather than academic metrics.

The competition is designed for:

- algo traders and quants
- ML and data specialists
- developers interested in fintech

Top participants receive prizes, public recognition, and opportunities to engage with Acme Capital industry teams.

## Data

The competition uses historical market data provided by Acme Capital.

The dataset includes:

- price time series (OHLC / trades / order book — depending on the track),
- auxiliary features (volume, aggregated indicators),
- train and test splits.

Data is anonymized and prepared specifically for the competition while preserving the market structure and dynamics of real trading.

📌 Use of external data is allowed

## Rules

Core competition rules:

- You may participate individually or in teams (if the format allows it).
- A limited number of submissions per day is allowed.
- Solutions must be reproducible.
- Insider information and data unavailable to other participants are prohibited.
- Any attempt to manipulate results leads to disqualification.

The evaluation metric, submission format, and technical requirements are described in the full competition rules.

📄 By participating, you agree to Acme Capital's competition terms and conditions.`

const finamChallengeBase = {
  title: 'Acme Capital Algo Trading Challenge',
  description: finamChallengeDescription,
  shortDescription: 'A hands-on competition for building and testing trading strategies on real market data',
  status: 'open' as const,
  theme: 'Analytics' as const,
  level: 'advanced' as const,
  startDate: '2025-01-15',
  endDate: '2026-03-05',
  organizer: 'Acme Capital',
  prize: '$2,500',
  participantsCount: 0,
  datasetUrl: '/datasets/hackplatform-challenge-mock.csv',
  imageUrl: '/competitions/finam-challenge.webp',
  iconUrl: '/competitions/unicorn.png',
  tags: ['algo trading', 'finance', 'trading', 'strategies', 'Acme Capital', 'OHLC', 'backtesting'],
  isHiring: true,
  vacancies: [
    {
      id: '1',
      title: 'Algorithmic Systems Developer Intern',
      description: 'We are looking for an intern to help build algorithmic trading systems. A strong opportunity for early-career specialists to gain practical fintech experience.',
      tags: ['Vacancy', 'Internship'],
      requirements: [
        'Basic Python knowledge',
        'Understanding of algorithmic trading fundamentals',
        'Interest in growing in fintech',
        'Willingness to learn and work in a team',
      ],
      responsibilities: [
        'Contributing to the development of algorithmic trading systems',
        'Analyzing and testing trading strategies',
        'Working with financial data',
        'Learning and applying modern algo trading approaches',
      ],
      conditions: [
        'Flexible schedule',
        'Remote work option',
        'Mentorship from experienced specialists',
        'Potential full-time offer after the internship',
        'Work with real data and production systems',
      ],
      location: 'London / Remote',
      employmentType: 'full-time' as const,
    },
  ],
}

export const mockCompetitions: Competition[] = [
  {
    ...finamChallengeBase,
    id: '1',
    category: 'featured',
  },
  {
    ...finamChallengeBase,
    id: '1-algo',
    category: 'algo',
  },
]

export function getCompetitionById(id: string): Competition | undefined {
  return mockCompetitions.find(competition => competition.id === id)
}
