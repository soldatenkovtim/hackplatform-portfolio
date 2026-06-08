import type { BugBounty } from './types'

export const bugBounties: BugBounty[] = [
  {
    id: 'core-platform',
    title: 'Acme Exchange',
    heroTitle: 'Acme Exchange',
    subtitle:
      'A personal AI workspace for financial markets. Markets move fast: trading patterns grow more complex, information volume increases, and the cost of a late decision rises.',
    description:
      'We are looking for critical and high-severity vulnerabilities in REST and WebSocket APIs, the web portal, and integrations: auth bypass, IDOR, account and order data leaks, XSS, and CSRF.',
    category: 'Platform Security',
    reward: 'up to $5,000',
    endDate: '2026-08-31',
    participantsCount: 124,
    maxSeverity: 'Critical',
    status: 'active',
    scope: [
      'api.acmeexchange.example — production endpoints',
      'OAuth and refresh-token flows',
      'WebSocket market data channels',
      'portal.acmeexchange.example — staging environment',
    ],
    rules: [
      'Do not perform DoS/DDoS or social engineering',
      'Do not access other users\' data without prior approval',
      'The first valid report receives the reward',
    ],
  },
  {
    id: 'strategy-lab',
    title: 'StrategyLab',
    heroTitle: 'StrategyLab',
    subtitle:
      'When your trading strategy looks perfect on paper but falls apart in live markets, the problem is usually not you. It is the tooling. In quantitative trading, a small data or backtest mistake can cost months of false confidence and losses.',
    description:
      'A researcher program focused on vulnerabilities in backtesting APIs, user strategy isolation, key and data storage, sandbox bypass, and market data leaks.',
    category: 'Platform Security',
    reward: 'up to $3,000',
    endDate: '2026-09-30',
    participantsCount: 56,
    maxSeverity: 'High',
    status: 'active',
    scope: [
      'strategy.demo.hackplatform.dev — production and staging',
      'Strategy upload and execution API',
      'Market data integrations',
    ],
    rules: [
      'Use only test accounts provided in the brief',
      'Do not publish a PoC before the issue is fixed',
      'Reports may be submitted in English',
    ],
  },
]

export function getActiveBugBounties(): BugBounty[] {
  return bugBounties.filter((b) => b.status === 'active')
}

export function getBugBountyById(id: string): BugBounty | undefined {
  return bugBounties.find((b) => b.id === id)
}
