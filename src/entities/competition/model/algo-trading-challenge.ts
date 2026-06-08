import type { Competition } from '../types'

const ALGO_CHALLENGE_DESCRIPTION =
  'The HackPlatform Algo Trading Challenge is a hands-on competition to build and backtest trading strategies on real market data.\n\n' +
  'Participants design an algorithmic strategy that performs consistently on historical data and ranks competitively on the official metrics. ' +
  'The format mirrors industry conditions: financial time series, infrastructure constraints, and emphasis on practical results rather than academic benchmarks.\n\n' +
  'The challenge is aimed at:\n\n' +
  '- algo traders and quants\n' +
  '- ML and data specialists\n' +
  '- developers interested in fintech\n\n' +
  'Top performers receive prizes, public recognition, and opportunities to connect with HackPlatform industry teams.\n\n' +
  '## Data\n\n' +
  'The competition uses historical market data provided by HackPlatform.\n\n' +
  'The dataset includes:\n\n' +
  '- price time series (OHLC / trades / order book — depending on track),\n' +
  '- auxiliary features (volume, aggregated indicators),\n' +
  '- train/test splits.\n\n' +
  'Data is anonymized and prepared for the competition while preserving market structure and dynamics typical of live trading.\n\n' +
  '📌 External data sources are allowed\n\n' +
  '## Rules\n\n' +
  'Key rules:\n\n' +
  '- Individual or team participation (where the format allows).\n' +
  '- Limited submissions per day.\n' +
  '- Solutions must be reproducible.\n' +
  '- No insider information or data unavailable to other participants.\n' +
  '- Manipulation attempts lead to disqualification.\n\n' +
  'Scoring metrics, submission format, and technical requirements are described in the full competition rules.\n\n' +
  '📄 By participating, you agree to HackPlatform terms and conditions.'

const ALGO_CHALLENGE_VACANCY = {
  id: '1',
  title: 'Algorithmic Systems Developer Intern',
  description:
    'We are looking for an intern to help build algorithmic trading systems. A strong opportunity for early-career specialists to gain practical fintech experience.',
  tags: ['Open role', 'Internship'],
  requirements: [
    'Basic Python knowledge',
    'Understanding of algorithmic trading fundamentals',
    'Interest in growing within fintech',
    'Willingness to learn and collaborate in a team',
  ],
  responsibilities: [
    'Contributing to algorithmic trading system development',
    'Analyzing and testing trading strategies',
    'Working with financial datasets',
    'Learning and applying modern algo trading approaches',
  ],
  conditions: [
    'Flexible schedule',
    'Remote work option',
    'Mentorship from experienced specialists',
    'Potential full-time offer after the internship',
    'Work with real data and production-like systems',
  ],
  location: 'Remote / Hybrid',
  employmentType: 'full-time' as const,
}

/** Legacy algo challenge seed (ids `1` and `1-algo`) — expired demo fallback. */
export function createLegacyAlgoChallenge(id: string): Competition {
  return {
    id,
    title: 'HackPlatform Algo Trading Challenge',
    description: ALGO_CHALLENGE_DESCRIPTION,
    shortDescription:
      'A hands-on competition to build and backtest trading strategies on real market data',
    status: 'open',
    theme: 'Analytics',
    level: 'advanced',
    startDate: '2025-01-15',
    endDate: '2026-03-05',
    organizer: 'HackPlatform',
    prize: '200,000 RUB equivalent',
    participantsCount: 0,
    datasetUrl: '/datasets/hackplatform-challenge-mock.csv',
    imageUrl: '/competitions/finam-challenge.webp',
    iconUrl: '/competitions/unicorn.png',
    tags: ['algo trading', 'finance', 'trading', 'strategies', 'HackPlatform', 'OHLC', 'backtesting'],
    isHiring: true,
    category: 'algo',
    vacancies: [ALGO_CHALLENGE_VACANCY],
  }
}
