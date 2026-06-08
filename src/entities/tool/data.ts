import { Tool, ToolCategory } from './types'

// Tool data
const tools: Tool[] = [
  {
    id: 'tradeapi',
    title: 'Trade API',
    description: `When manual trading can no longer keep up with market speed, automation takes over. If you build algo strategies, want to test ideas, or launch your own fintech service, Acme Capital already has the infrastructure to make it straightforward.

Trade API is built for traders and fintech teams that need direct access to trading operations, positions, and market data. It is a reliable bridge between your algorithms and the Acme Capital brokerage platform.`,
    shortDescription: 'A solution for traders and fintech companies with direct API access to trading operations, positions, and market data',
    targetAudience: `• Algo traders developing and testing their own strategies.
• Manual traders ready to automate execution.
• Fintech companies building services on broker infrastructure: from analytics and PnL calculation to portfolio management.`,
    useCases: `• Arbitrage 1 — cross-exchange (Acme Exchange ↔ CME): trading futures on Natural Gas, Crude Oil, Gold, Silver, and CNY/USD with expected returns up to 30% annually in USD. Liquidity gaps and currency barriers are offset through API automation.

• Arbitrage 2 — intra-exchange (Acme Exchange): pair trading SBER/SBER-pref, TATN/TATN-pref with returns around two central-bank key rates. Simple implementation without conversion or complex infrastructure.

• Fintech cases: Snowball — automated PnL and client income calculation via API; Intelinvest — multi-broker analytics and data consolidation; discretionary management: automated calculations and analytics across many client portfolios.`,
    advantages: `• Exclusive access to international markets: US equities (9,000 tickers), futures (10 most liquid), options (2,000 underlyings).
• Access to futures options in local markets.
• Among the lowest futures commissions — 30–50% below market average.
• Telegram community @acme_trade_api — developer discussions, feedback, and user ideas that become new features.

What's new:

• An Algo Orders module (HFTorder) is rolling out — improving execution across market caps by 20%+ on average.`,
    gettingStarted: `1. Open a brokerage account with Acme Capital. API access requires an active account.
2. Generate an access token. Go to the Trade API portal and create your token to make the first API request.
3. Make your first call. Use ready-made examples in the Postman Workspace to test connectivity quickly.
4. Join the community. In our Telegram community you will find guides, discussions, and support from developers and traders.`,
    category: 'API',
    type: 'API',
    downloadCount: 0,
    rating: undefined,
    tags: ['API', 'trading', 'Acme Exchange', 'Python', 'REST', 'WebSocket', 'Acme Capital', 'algo trading', 'arbitrage', 'fintech', 'HFT'],
    uploadDate: '2026-03-19',
    author: 'Acme Capital',
    documentationUrl: 'https://tradeapi.acmecapital.example/docs/guides/',
    apiEndpoint: 'https://trade-api.acmecapital.example',
    apiKeyRequired: true,
    license: 'Proprietary',
    version: '2.1.0',
    language: ['Python', 'JavaScript', 'TypeScript'],
  },
  {
    id: 'ai-scanner',
    title: 'AI Screener',
    description: `When there is too much data, traders drown in numbers, metrics, and news. Mistakes and uncertainty become routine. AI Screener offers a different path: the market is analyzed for you, and you make the decision.

Acme Capital AI Screener is a next-generation tool for investors and traders that combines analytics, artificial intelligence, and a transparent approach to investing. It helps you find ideas faster, assess risk, and understand the real drivers behind asset moves.`,
    shortDescription: 'A next-generation tool for investors and traders that combines analytics, artificial intelligence, and a transparent approach to investing',
    targetAudience: `Thousands of instruments and factors exist in the market — AI Screener aggregates what matters in one place.
Beginners get a safer entry through virtual portfolios.
Experienced traders save time with smart filters and AI ranking.`,
    targetAudienceTitle: 'Why it matters',
    advantages: `AI price forecast for the year ahead: the model considers history, macroeconomics, multiples, and earnings.
AI influence factors: which events, news, or social signals affect an asset in real time.
"Stocks-360": dual ratings for investment appeal and risk with automatic interpretations.
Trader sentiment: real client activity at Acme Capital shows where the market is moving.
Earnings interpretation: AI explains complex financial metrics in plain language.
Insights and anomalies: more than 10 market signal types — from price divergences to volume spikes.
Virtual portfolios: test strategies without risk, save templates, and track return dynamics.

Product philosophy:

Acme Capital does not give advice or sell illusions. The screener is an honest assistant that filters noise, highlights key risks, and helps you think like an investor.`,
    advantagesTitle: 'Key features',
    useCases: `A trader used AI influence factors to review a portfolio and avoided a drawdown in a volatile market.
A beginner built a virtual portfolio and understood real expectations without financial losses.`,
    useCasesTitle: 'Real-world cases',
    gettingStarted: `1. Go to ai.acmecapital.example and sign in.
2. Open AI Screener from the home page or menu.
3. Define your goal: growth assets, stable dividends, low risk, new ideas, or side-by-side comparison.
4. Choose a preset (for example, "Growth Leaders", "AI Forecasts", "Stocks 360") or configure the screener for your strategy.
5. Review results: click any asset to open a profile with analytics, forecasts, and analysis.
6. Add instruments you want to track or test in a strategy to your portfolio.
7. Read analytics and forecasts to support better decisions.
8. Want to learn more? Visit the help section or sign up for a free training course.`,
    gettingStartedTitle: 'How to get started with Acme Capital AI Screener',
    category: 'Analysis',
    type: 'Screener',
    downloadCount: 0,
    rating: undefined,
    tags: ['AI', 'ML', 'screener', 'trading', 'analysis', 'Python', 'Acme Capital', 'investing', 'screener'],
    uploadDate: '2026-03-19',
    author: 'Acme Capital',
    documentationUrl: 'https://ai.acmecapital.example',
    license: 'Proprietary',
    version: '1.5.2',
    language: ['Python'],
  },
  {
    id: 'strategy-lab',
    title: 'StrategyLab',
    description: `When your strategy looks perfect on paper but breaks in live markets, the problem is usually not you — it is the tooling. In quantitative trading, a small data or backtest mistake can cost months of false confidence and losses.

StrategyLab is for builders of algorithmic strategies who want AI to improve outcomes instead of hallucinating. It is an open-source platform that combines AI with rigorous backtesting — a place where classic quant mistakes are harder to make.`,
    shortDescription: 'An open-source platform combining AI and rigorous backtesting for algorithmic strategy development',
    targetAudience: `Full strategy lifecycle: from idea to testing and live deployment.
Accurate historical simulation (tick/OHLCV) with commissions, liquidity, and slippage.
Compatibility with brokers and modern APIs.
Visualization, monitoring, alerts, and scalability.
AI that does not replace the trader but acts as a mentor — helping form hypotheses, optimize parameters, and surface risks before they hit the book.
StrategyLab keeps growing: the team connects more data, making AI smarter and easier to use. You do not need to reinvent the wheel — take a proven tool and reach your goal faster.`,
    targetAudienceTitle: 'Why it exists',
    gettingStarted: `Source code and documentation are available on the site → https://strategy.demo.hackplatform.dev/about

Install it, test it, integrate with your broker, and see how your ideas behave in real market conditions without self-deception.`,
    gettingStartedTitle: 'How to get started',
    category: 'Data Processing',
    type: 'Library',
    downloadCount: 0,
    rating: undefined,
    tags: ['data processing', 'compression', 'OHLCV', 'performance', 'Python', 'C++', 'backtesting', 'AI', 'algo trading', 'Limex'],
    uploadDate: '2026-03-19',
    author: 'Limex',
    documentationUrl: 'https://strategy.demo.hackplatform.dev/about',
    license: 'MIT',
    version: '3.0.1',
    language: ['Python', 'C++'],
  },
  {
    id: 'algopack',
    title: 'AlgoPack',
    description: `When strategies get more complex and capital becomes real, approximate data is no longer enough. Algo trading, research, and backtesting need complete, accurate, exchange-synchronized market data — exactly as the exchange saw it.

Acme Exchange Algopack is a professional historical data package from the Moscow Exchange: trades, order books, orders, trading sessions, and reference data. It is built for teams that model markets, build algorithms, and make decisions from facts rather than averages.

In short: Algopack is the raw truth of the Acme Exchange market, without smoothing or loss.`,
    shortDescription: 'A professional historical Acme Exchange data package for algo trading, research, and backtesting',
    targetAudience: `• Algo traders and quant developers who need ticks, order books, and market microstructure.
• Funds and prop desks building strategies with strict data-quality requirements.
• Fintech teams building analytics platforms, risk models, and trading simulators.
• Researchers and data scientists analyzing liquidity, spreads, and order flow.`,
    targetAudienceTitle: 'Who it is for',
    advantages: `Depending on package and market, available data includes:

• Tick-by-tick trade data
• Order book history with time-stamped changes
• Orders and cancellations for microstructure analysis
• OHLCV data for classic research
• Instrument reference data (equities, futures, options)
• Trading calendar and session schedules

Data is delivered in a structured format suitable for Python, C++, Java, databases, and backtesting engines.

Competitive advantages:

• Official Moscow Exchange data — no resampling or distortion
• Maximum granularity (ticks, books, events)
• A single data standard across Acme Exchange markets
• Suitable for professional research and regulatory use cases
• Ability to replay the market as it was, not as retail terminals show it

This is the data tier used by banks, funds, and exchange teams.

Important considerations:

• Algopack is data, not a trading API
• Requires your own infrastructure: storage, parsing, backtesting
• Not plug-and-play — a tool for teams that understand why they need ticks and books`,
    advantagesTitle: 'What is included in Algopack',
    useCases: `• Algo strategy backtesting

Testing HFT, market making, stat arb, and intraday strategies on real order books, not synthetic data. Correct handling of slippage, queue priority, and liquidity.

• Market microstructure analysis

Research into:

spread behavior

price response to order flow

impact models

bid/ask asymmetry

Critical for HFT and execution algorithms.

• Arbitrage and pairs trading

Historical validation of ideas such as:

SBER / SBERP

futures ↔ underlying

cross-contract relationships within Acme Exchange

With real execution assumptions, not idealized prices.

• Fintech and analytics services

Using data for:

trading simulators

risk models

ML model training

market depth visualization`,
    useCasesTitle: 'Top user cases',
    gettingStarted: `1. Choose the market and data type you need (equities, futures, options, ticks, order books).
2. Request access to Acme Exchange Algopack through the Moscow Exchange portal.
3. Receive the data and integrate it into your stack (Python / C++ / DB / backtester).
4. Run research, backtests, and strategy validation on real market history.`,
    gettingStartedTitle: 'How to get started',
    category: 'Trading',
    type: 'Platform',
    downloadCount: 0,
    rating: undefined,
    tags: ['trading', 'backtesting', 'strategy', 'platform', 'Acme Exchange', 'Python', 'data', 'ticks', 'order books', 'algo trading'],
    uploadDate: '2026-03-19',
    author: 'Acme Exchange',
    documentationUrl: 'https://data.acme-exchange.com/products/algopack',
    license: 'Proprietary',
    version: '4.2.0',
    language: ['Python', 'C++', 'Java'],
  },
]

export function getAllTools(): Tool[] {
  return tools
}

export function getToolById(id: string): Tool | undefined {
  return tools.find((tool) => tool.id === id)
}

export function getToolsByCategory(category: ToolCategory): Tool[] {
  return tools.filter((tool) => tool.category === category)
}

export function getRelatedTools(toolId: string, category: ToolCategory, limit: number = 3): Tool[] {
  return tools
    .filter((tool) => tool.id !== toolId && tool.category === category)
    .slice(0, limit)
}
