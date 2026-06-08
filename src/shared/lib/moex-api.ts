import { Dataset } from '@/entities/dataset'
import { getKaggleSampleData } from './kaggle-sample-data'

/**
 * Сервис для работы с Acme Exchange Algopack API
 * В продакшене здесь будут реальные запросы к API
 * Для демо используем статические примеры данных
 */

/**
 * Примеры sample данных для разных типов датасетов Acme Exchange Algopack
 * Структура данных соответствует реальному формату API Acme Exchange Algopack
 * Source: https://data.acme-exchange.com/products/algopack
 * Документация: https://acme-exchangealgo.github.io/
 */
export const acme-exchangeSampleData = {
  // Стандартные свечи OHLCV (Candles)
  candles: {
    columns: ['begin', 'end', 'open', 'high', 'low', 'close', 'volume', 'value'],
    data: [
      ['2024-01-15T10:00:00', '2024-01-15T10:59:59', 255.99, 258.19, 253.70, 255.99, 1000000, 255990000],
      ['2024-01-15T11:00:00', '2024-01-15T11:59:59', 256.10, 257.50, 255.20, 256.80, 850000, 217680000],
      ['2024-01-15T12:00:00', '2024-01-15T12:59:59', 256.80, 258.00, 256.00, 257.50, 920000, 236900000],
      ['2024-01-15T13:00:00', '2024-01-15T13:59:59', 257.50, 258.50, 256.80, 258.20, 1100000, 283520000],
      ['2024-01-15T14:00:00', '2024-01-15T14:59:59', 258.20, 259.00, 257.50, 258.80, 950000, 245610000],
    ],
  },
  // Стакан заявок (Orderbook)
  orderbook: {
    columns: ['price', 'quantity', 'orders'],
    bids: [
      [255.50, 1000, 5],
      [255.45, 2000, 8],
      [255.40, 1500, 3],
      [255.35, 1200, 4],
      [255.30, 800, 2],
    ],
    asks: [
      [255.60, 1200, 4],
      [255.65, 1800, 6],
      [255.70, 900, 2],
      [255.75, 1500, 5],
      [255.80, 1100, 3],
    ],
  },
  // Super Candles (AlgoPack) - расширенные свечи с метриками из TradeStats, OrderStats, OBStats
  superCandles: {
    columns: [
      'secid',      // Тикер инструмента
      'ts',         // Timestamp начала интервала
      'pr_open',    // Цена открытия
      'pr_high',    // Максимальная цена
      'pr_low',     // Минимальная цена
      'pr_close',  // Цена закрытия
      'vol',        // Объем в лотах
      'val',        // Объем в рублях
      'trades',    // Количество сделок
      'put_vol_b',  // Объем покупок по инициатору
      'put_vol_s',  // Объем продаж по инициатору
      'put_orders', // Количество выставленных заявок
      'cancel_orders', // Количество снятых заявок
      'spread_bbo', // Спред между лучшей ценой покупки и продажи
      'levels_b',   // Количество уровней в стакане на покупку
      'levels_s',   // Количество уровней в стакане на продажу
    ],
    data: [
      ['SBER', '2024-01-15T10:00:00', 255.99, 258.19, 253.70, 255.99, 1000000, 255990000, 1250, 550000, 450000, 3200, 1800, 0.10, 15, 12],
      ['SBER', '2024-01-15T11:00:00', 256.10, 257.50, 255.20, 256.80, 850000, 218280000, 980, 420000, 430000, 2800, 1500, 0.08, 14, 13],
      ['SBER', '2024-01-15T12:00:00', 256.80, 258.00, 256.00, 257.50, 920000, 236900000, 1100, 480000, 440000, 3100, 1700, 0.12, 16, 14],
      ['SBER', '2024-01-15T13:00:00', 257.50, 258.50, 256.80, 258.20, 1100000, 283520000, 1350, 580000, 520000, 3600, 2000, 0.15, 17, 15],
      ['SBER', '2024-01-15T14:00:00', 258.20, 259.00, 257.50, 258.80, 950000, 245610000, 1150, 500000, 450000, 3300, 1900, 0.11, 16, 14],
    ],
  },
  // История сделок (Trades)
  trades: {
    columns: ['trade_no', 'tradedate', 'tradetime', 'secid', 'price', 'quantity', 'value'],
    data: [
      [12345678, '2024-01-15', '10:15:30', 'SBER', 255.99, 100, 25599],
      [12345679, '2024-01-15', '10:15:32', 'SBER', 256.00, 200, 51200],
      [12345680, '2024-01-15', '10:15:35', 'SBER', 255.95, 150, 38392.5],
      [12345681, '2024-01-15', '10:15:38', 'SBER', 256.10, 300, 76830],
      [12345682, '2024-01-15', '10:15:42', 'SBER', 256.05, 250, 64012.5],
    ],
  },
  // Открытый интерес (Open Interest) для фьючерсов
  openInterest: {
    columns: ['tradedate', 'secid', 'open_interest', 'open_interest_change'],
    data: [
      ['2024-01-15', 'SBER', 1500000, 50000],
      ['2024-01-15', 'GAZP', 2000000, -30000],
      ['2024-01-15', 'LKOH', 800000, 20000],
      ['2024-01-15', 'YNDX', 1200000, 40000],
      ['2024-01-15', 'GMKN', 950000, -15000],
    ],
  },
}

// Примеры API запросов для разных типов датасетов
export const acme-exchangeApiExamples = {
  candles: {
    method: 'GET',
    endpoint: 'https://apim.acme-exchange.com/iss/engines/stock/markets/shares/boardgroups/TQBR/securities/{ticker}/candles.json',
    example: 'https://apim.acme-exchange.com/iss/engines/stock/markets/shares/boardgroups/TQBR/securities/SBER/candles.json?interval=60&from=2024-01-01&till=2024-01-31',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY',
      'Content-Type': 'application/json',
    },
    params: {
      interval: '60', // 1 minutesа, 60, 24, 7, 31, 4
      from: '2024-01-01',
      till: '2024-01-31',
      ticker: 'SBER',
    },
  },
  orderbook: {
    method: 'GET',
    endpoint: 'https://apim.acme-exchange.com/iss/engines/stock/markets/shares/boardgroups/TQBR/securities/{ticker}/orderbook.json',
    example: 'https://apim.acme-exchange.com/iss/engines/stock/markets/shares/boardgroups/TQBR/securities/SBER/orderbook.json?limit=20',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY',
      'Content-Type': 'application/json',
    },
    params: {
      limit: '20',
      ticker: 'SBER',
    },
  },
  superCandles: {
    method: 'GET',
    endpoint: 'https://apim.acme-exchange.com/iss/engines/stock/markets/shares/boardgroups/TQBR/securities/{ticker}/supercandles.json',
    example: 'https://apim.acme-exchange.com/iss/engines/stock/markets/shares/boardgroups/TQBR/securities/SBER/supercandles.json?interval=60&from=2024-01-01',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY',
      'Content-Type': 'application/json',
    },
    params: {
      interval: '60',
      from: '2024-01-01',
      ticker: 'SBER',
    },
  },
  trades: {
    method: 'GET',
    endpoint: 'https://apim.acme-exchange.com/iss/engines/stock/markets/shares/boardgroups/TQBR/securities/{ticker}/trades.json',
    example: 'https://apim.acme-exchange.com/iss/engines/stock/markets/shares/boardgroups/TQBR/securities/SBER/trades.json?from=2024-01-15&till=2024-01-15',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY',
      'Content-Type': 'application/json',
    },
    params: {
      from: '2024-01-15',
      till: '2024-01-15',
      ticker: 'SBER',
    },
  },
  openInterest: {
    method: 'GET',
    endpoint: 'https://apim.acme-exchange.com/iss/engines/futures/markets/forts/securities/{ticker}/openinterest.json',
    example: 'https://apim.acme-exchange.com/iss/engines/futures/markets/forts/securities/SI-3.24/openinterest.json?from=2024-01-01',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY',
      'Content-Type': 'application/json',
    },
    params: {
      from: '2024-01-01',
      ticker: 'SI-3.24',
    },
  },
}

/**
 * Получить метаданные о датасетах Acme Exchange Algopack
 * В продакшене здесь будет реальный запрос к API
 */
export function getMoexDatasets(): Dataset[] {
  // В реальном приложении здесь будет запрос к API
  // Для демо возвращаем статические данные
  return []
}

/**
 * Получить sample данные для датасета
 */
export function getSampleData(datasetId: string): object | null {
  // Сначала проверяем Acme Exchange датасеты
  const acme-exchangeDataMap: Record<string, object> = {
    'acme-exchange-candles-1min': acme-exchangeSampleData.candles,
    'acme-exchange-candles-1hour': acme-exchangeSampleData.candles,
    'acme-exchange-candles-1day': acme-exchangeSampleData.candles,
    'acme-exchange-orderbook': acme-exchangeSampleData.orderbook,
    'acme-exchange-supercandles': acme-exchangeSampleData.superCandles,
    'acme-exchange-trades': acme-exchangeSampleData.trades,
    'acme-exchange-openinterest': acme-exchangeSampleData.openInterest,
  }
  
  if (acme-exchangeDataMap[datasetId]) {
    return acme-exchangeDataMap[datasetId]
  }
  
  // Затем проверяем Kaggle датасеты
  const kaggleData = getKaggleSampleData(datasetId)
  if (kaggleData) {
    return kaggleData
  }
  
  return null
}

/**
 * Получить пример API запроса для датасета
 */
export function getApiExample(datasetId: string) {
  const exampleMap: Record<string, any> = {
    'acme-exchange-candles-1min': acme-exchangeApiExamples.candles,
    'acme-exchange-candles-1hour': acme-exchangeApiExamples.candles,
    'acme-exchange-candles-1day': acme-exchangeApiExamples.candles,
    'acme-exchange-orderbook': acme-exchangeApiExamples.orderbook,
    'acme-exchange-supercandles': acme-exchangeApiExamples.superCandles,
    'acme-exchange-trades': acme-exchangeApiExamples.trades,
    'acme-exchange-openinterest': acme-exchangeApiExamples.openInterest,
  }
  
  return exampleMap[datasetId] || null
}
