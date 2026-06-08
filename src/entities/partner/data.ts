import { Partner } from './types'

export const mockPartners: Partner[] = [
  {
    id: 'finam',
    name: 'Acme Capital',
    shortName: 'Acme Capital',
    logo: '/partners/finam.png',
    description: 'One of the largest full-service brokers, offering access to\nequity, FX, and derivatives markets. Acme Capital provides\nprofessional tools for trading and investing.',
    fullDescription: `Acme Capital is a leading broker with more than 25 years of history. The company offers a full range of services across global financial markets.

## About the company

Acme Capital is one of the largest brokers in its region and serves both retail and institutional investors. The company actively develops algorithmic trading technology and modern trading platforms.

## Core business areas

- **Brokerage services**: trading on equity, FX, and derivatives markets
- **Investment services**: asset management and discretionary portfolio management
- **Technology solutions**: trading platforms and APIs for algorithmic trading
- **Education**: courses and programs on trading and investing

## Technology and innovation

Acme Capital invests heavily in algorithmic trading, provides developer APIs, and supports innovative fintech projects.

## Partnership with the platform

Acme Capital is a HackPlatform partner and provides opportunities to build algorithmic trading skills and work with real market infrastructure.`,
    website: 'https://www.acmecapital.example',
    industry: 'Financial services',
    founded: '1994',
    headquarters: 'London, UK',
    employees: 'More than 1,000 employees',
    about: 'Acme Capital is not only a broker but also a technology company building innovative solutions for financial markets.',
    achievements: [
      'One of the largest brokers in its region',
      'More than 25 years in the market',
      'Modern trading platforms',
      'A broad office network',
      'Active investment in algorithmic trading technology',
    ],
    collaboration: 'Acme Capital provides access to trading tools and data to help participants develop algorithmic trading skills on HackPlatform.',
  },
  {
    id: 'finam-x',
    name: 'Acme Exchange',
    shortName: 'Acme Exchange',
    logo: '/assets/logos/core-platform.svg',
    description: 'An innovation unit of Acme Capital focused on advanced\ntrading technology, algorithmic strategies, and solutions\nfor professional traders.',
    fullDescription: `Acme Exchange is Acme Capital's innovation unit specializing in advanced trading technology and algorithmic solutions.

## About the company

Acme Exchange focuses on building and delivering cutting-edge technology for professional traders and algorithmic trading. The team combines capital-markets expertise with modern engineering.

## Core business areas

- **Algorithmic trading**: designing and deploying trading algorithms
- **Technology platforms**: advanced trading systems and APIs
- **Professional tools**: solutions for institutional clients
- **Research and development**: innovative fintech projects

## Technology and innovation

Acme Exchange builds next-generation algorithmic trading solutions using machine learning and modern data infrastructure.

## Partnership with the platform

Acme Exchange collaborates with HackPlatform on algorithmic trading initiatives and contributes expertise and technology to competitions.`,
    website: 'https://acmeexchange.example',
    industry: 'Financial technology',
    founded: '2026',
    headquarters: 'London, UK',
    about: 'Acme Exchange combines advanced technology and market expertise to build next-generation trading solutions.',
    achievements: [
      'Innovative algorithmic trading solutions',
      'Advanced technology and platforms',
      'Deep fintech expertise',
      'Support for professional traders',
    ],
    collaboration: 'Acme Exchange provides technology and expertise to help participants grow algorithmic trading skills on HackPlatform.',
  },
  {
    id: 'nordic-markets',
    name: 'Nordic Markets',
    shortName: 'Nordic Markets',
    logo: '/partners/nordic-markets.svg',
    description:
      'Nordic Markets is a professional service for implementing\narbitrage strategies and market making. More than 20 years of experience\nworking with traders, brokers, and investment firms.',
    fullDescription: `Nordic Markets is a leading provider of algorithmic trading and arbitrage solutions.

## About the company

For more than 20 years, Nordic Markets has helped traders, brokers, and investment firms capture arbitrage opportunities. The company provides a professional service for arbitrage strategies and market making.

## Core business areas

- **Arbitrage strategies**: deploying arbitrage bots in exchange colocation zones
- **Market making**: market-making services
- **Crypto API**: solutions for cryptocurrency trading
- **Fintech solutions**: building and deploying financial technology
- **Education**: training programs on algorithmic trading

## Technology and innovation

Arbitrage bots run in exchange colocation zones and connect directly to matching engines. A web interface handles operations, so no local desktop software is required.

## Partnership with the platform

Nordic Markets is a HackPlatform partner and contributes expertise in algorithmic trading and arbitrage while supporting educational initiatives.`,
    website: 'https://nordicmarkets.example',
    industry: 'Financial technology',
    founded: '2004',
    headquarters: 'Stockholm, Sweden',
    about: 'Nordic Markets is a team of professionals with more than 20 years of market experience, focused on algorithmic trading and arbitrage.',
    achievements: [
      'More than 20 years in the market',
      '#1 in arbitrage solutions in its region',
      'Professional service for arbitrage strategies',
      'Direct connectivity to exchange trading systems',
      'Active development of educational programs',
    ],
    collaboration: 'Nordic Markets provides expertise and technology to help participants develop algorithmic trading skills on HackPlatform and supports educational initiatives.',
  },
]

/** Slug + name for admin and selects */
export const PARTNER_SLUGS = mockPartners.map((p) => ({
  id: p.id,
  name: p.name,
}))

export const getPartnerById = (id: string): Partner | undefined => {
  return mockPartners.find(partner => partner.id === id)
}

export const getAllPartners = (): Partner[] => {
  return mockPartners
}
