/**
 * Infrastructure Layer: Сервис для работы с Acme Exchange ISS API
 * Использует реальные публичные эндпоинты Acme Exchange с fallback на симуляцию
 * Source: https://acme-exchangealgo.github.io/des/realtime/#marketdata
 */

export interface MoexDataRequest {
  datasetId: string
  ticker?: string
  from?: string
  till?: string
  interval?: string
  limit?: number
}

export interface MoexDataResponse {
  success: boolean
  data?: any
  error?: string
  columns?: string[]
  source?: 'acme-exchange-api' | 'simulation'
}

/**
 * Получение данных из Acme Exchange ISS API
 * Пытается получить реальные данные, при ошибке использует симуляцию
 */
export async function fetchMoexData(request: MoexDataRequest): Promise<MoexDataResponse> {
  const { datasetId, ticker = 'SBER', from, till, interval, limit } = request

  // Пытаемся получить реальные данные с Acme Exchange ISS API
  try {
    const realData = await fetchRealMoexData(request)
    if (realData.success) {
      return { ...realData, source: 'acme-exchange-api' }
    }
  } catch (error) {
    console.log('Acme Exchange API недоступен, используем симуляцию:', error)
  }

  // Fallback на симуляцию
  await new Promise((resolve) => setTimeout(resolve, 800))

  if (datasetId.includes('candles')) {
    const data = generateCandlesData(ticker, from, till, interval)
    return {
      success: true,
      data: data.data,
      columns: data.columns,
      source: 'simulation',
    }
  }

  if (datasetId.includes('orderbook')) {
    const data = generateOrderbookData(ticker)
    return {
      success: true,
      data: data,
      columns: ['price', 'quantity', 'orders'],
      source: 'simulation',
    }
  }

  if (datasetId.includes('supercandles')) {
    const data = generateSuperCandlesData(ticker, from, till, interval)
    return {
      success: true,
      data: data.data,
      columns: data.columns,
      source: 'simulation',
    }
  }

  if (datasetId.includes('trades')) {
    const data = generateTradesData(ticker, from, till, limit)
    return {
      success: true,
      data: data.data,
      columns: data.columns,
      source: 'simulation',
    }
  }

  if (datasetId.includes('openinterest')) {
    const data = generateOpenInterestData(ticker, from)
    return {
      success: true,
      data: data.data,
      columns: data.columns,
      source: 'simulation',
    }
  }

  return {
    success: false,
    error: 'Unknown dataset type',
    source: 'simulation',
  }
}

/**
 * Получение реальных данных с Acme Exchange ISS API
 * Использует публичные эндпоинты согласно документации:
 * https://acme-exchangealgo.github.io/des/realtime/#marketdata
 */
async function fetchRealMoexData(request: MoexDataRequest): Promise<MoexDataResponse> {
  const { datasetId, ticker = 'SBER', from, till, interval, limit } = request
  const tickerUpper = ticker.toUpperCase()

  try {
    if (datasetId.includes('candles')) {
      // Candles API: https://apim.acme-exchange.com/iss/engines/stock/markets/shares/boards/tqbr/securities/{ticker}/candles.json
      const intervalParam = interval === '1' ? '1' : interval === '60' ? '60' : '24'
      const fromParam = from || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      const tillParam = till || new Date().toISOString().split('T')[0]
      
      const url = `https://apim.acme-exchange.com/iss/engines/stock/markets/shares/boards/tqbr/securities/${tickerUpper}/candles.json?interval=${intervalParam}&from=${fromParam}&till=${tillParam}`
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const json = await response.json()
      
      // Acme Exchange возвращает данные в формате: { candles: { columns: [...], data: [...] } }
      if (json.candles && json.candles.data && json.candles.data.length > 0) {
        return {
          success: true,
          data: json.candles.data,
          columns: json.candles.columns,
        }
      }
    }

    if (datasetId.includes('trades')) {
      // Trades API: https://apim.acme-exchange.com/iss/engines/stock/markets/shares/boards/tqbr/securities/{ticker}/trades.json
      const fromParam = from || new Date().toISOString().split('T')[0]
      const tillParam = till || fromParam
      const limitParam = limit || 100
      
      const url = `https://apim.acme-exchange.com/iss/engines/stock/markets/shares/boards/tqbr/securities/${tickerUpper}/trades.json?from=${fromParam}&till=${tillParam}&limit=${limitParam}`
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const json = await response.json()
      
      if (json.trades && json.trades.data && json.trades.data.length > 0) {
        return {
          success: true,
          data: json.trades.data,
          columns: json.trades.columns,
        }
      }
    }

    if (datasetId.includes('orderbook')) {
      // OrderBook API: https://apim.acme-exchange.com/iss/engines/stock/markets/shares/boards/tqbr/securities/{ticker}/orderbook.json
      const url = `https://apim.acme-exchange.com/iss/engines/stock/markets/shares/boards/tqbr/securities/${tickerUpper}/orderbook.json`
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const json = await response.json()
      
      // Acme Exchange возвращает orderbook в формате: { orderbook: { columns: [...], data: [...] } }
      // Нужно разделить на bids и asks по полю BUYSELL
      if (json.orderbook && json.orderbook.data && json.orderbook.data.length > 0) {
        const bids: any[] = []
        const asks: any[] = []
        
        json.orderbook.data.forEach((row: any[]) => {
          const buySellIndex = json.orderbook.columns.indexOf('BUYSELL')
          const priceIndex = json.orderbook.columns.indexOf('PRICE')
          const quantityIndex = json.orderbook.columns.indexOf('QUANTITY')
          
          if (buySellIndex !== -1 && priceIndex !== -1 && quantityIndex !== -1) {
            const side = row[buySellIndex]
            const price = row[priceIndex]
            const quantity = row[quantityIndex]
            
            if (side === 'B') {
              bids.push([price, quantity, 1]) // B = Buy (bids)
            } else if (side === 'S') {
              asks.push([price, quantity, 1]) // S = Sell (asks)
            }
          }
        })
        
        // Сортируем: bids по убыванию цены, asks по возрастанию
        bids.sort((a, b) => b[0] - a[0])
        asks.sort((a, b) => a[0] - b[0])
        
        return {
          success: true,
          data: { bids: bids.slice(0, 20), asks: asks.slice(0, 20) },
          columns: ['price', 'quantity', 'orders'],
        }
      }
    }

    // Для supercandles и openinterest используем симуляцию
    // (эти данные требуют специального доступа ALGOPACK)
    return {
      success: false,
      error: 'ALGOPACK access required',
    }
  } catch (error) {
    // Error сети, CORS or парсинга
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Acme Exchange API request error',
    }
  }
}

/**
 * Генерация данных свечей
 */
function generateCandlesData(ticker: string, from?: string, till?: string, interval?: string) {
  const columns = ['begin', 'end', 'open', 'high', 'low', 'close', 'volume', 'value']
  const data: any[] = []
  
  const startDate = from ? new Date(from) : new Date('2024-01-15')
  const endDate = till ? new Date(till) : new Date('2024-01-20')
  const intervalMinutes = interval === '1' ? 1 : interval === '60' ? 60 : 1440
  
  let currentDate = new Date(startDate)
  let basePrice = 255.99
  
  while (currentDate <= endDate) {
    const open = basePrice + (Math.random() - 0.5) * 2
    const high = open + Math.random() * 3
    const low = open - Math.random() * 3
    const close = open + (Math.random() - 0.5) * 2
    const volume = Math.floor(Math.random() * 1000000) + 500000
    const value = volume * close
    
    const begin = new Date(currentDate)
    const end = new Date(currentDate.getTime() + intervalMinutes * 60000)
    
    data.push([
      begin.toISOString(),
      end.toISOString(),
      open.toFixed(2),
      high.toFixed(2),
      low.toFixed(2),
      close.toFixed(2),
      volume,
      Math.round(value),
    ])
    
    basePrice = close
    currentDate = new Date(currentDate.getTime() + intervalMinutes * 60000)
  }
  
  return { columns, data }
}

/**
 * Генерация данных стакана заявок
 */
function generateOrderbookData(ticker: string) {
  const bids: any[] = []
  const asks: any[] = []
  const basePrice = 255.50
  
  for (let i = 0; i < 10; i++) {
    bids.push([
      (basePrice - i * 0.05).toFixed(2),
      Math.floor(Math.random() * 5000) + 1000,
      Math.floor(Math.random() * 10) + 1,
    ])
    asks.push([
      (basePrice + 0.10 + i * 0.05).toFixed(2),
      Math.floor(Math.random() * 5000) + 1000,
      Math.floor(Math.random() * 10) + 1,
    ])
  }
  
  return { bids, asks }
}

/**
 * Генерация данных super candles
 */
function generateSuperCandlesData(ticker: string, from?: string, till?: string, interval?: string) {
  const columns = ['begin', 'end', 'open', 'high', 'low', 'close', 'volume', 'trades_count', 'vwap', 'spread']
  const data: any[] = []
  
  const startDate = from ? new Date(from) : new Date('2024-01-15')
  const endDate = till ? new Date(till) : new Date('2024-01-20')
  const intervalMinutes = interval === '1' ? 1 : interval === '60' ? 60 : 1440
  
  let currentDate = new Date(startDate)
  let basePrice = 255.99
  
  while (currentDate <= endDate) {
    const open = basePrice + (Math.random() - 0.5) * 2
    const high = open + Math.random() * 3
    const low = open - Math.random() * 3
    const close = open + (Math.random() - 0.5) * 2
    const volume = Math.floor(Math.random() * 1000000) + 500000
    const tradesCount = Math.floor(Math.random() * 2000) + 500
    const vwap = ((open + high + low + close) / 4).toFixed(2)
    const spread = (high - low).toFixed(2)
    
    const begin = new Date(currentDate)
    const end = new Date(currentDate.getTime() + intervalMinutes * 60000)
    
    data.push([
      begin.toISOString(),
      end.toISOString(),
      open.toFixed(2),
      high.toFixed(2),
      low.toFixed(2),
      close.toFixed(2),
      volume,
      tradesCount,
      vwap,
      spread,
    ])
    
    basePrice = close
    currentDate = new Date(currentDate.getTime() + intervalMinutes * 60000)
  }
  
  return { columns, data }
}

/**
 * Генерация данных сделок
 */
function generateTradesData(ticker: string, from?: string, till?: string, limit: number = 100) {
  const columns = ['trade_no', 'tradedate', 'tradetime', 'secid', 'price', 'quantity', 'value']
  const data: any[] = []
  
  const startDate = from ? new Date(from) : new Date('2024-01-15')
  const endDate = till ? new Date(till) : new Date('2024-01-15')
  const basePrice = 255.99
  
  let tradeNo = 12345678
  let currentTime = new Date(startDate)
  currentTime.setHours(10, 0, 0, 0)
  
  for (let i = 0; i < Math.min(limit, 100); i++) {
    const price = (basePrice + (Math.random() - 0.5) * 2).toFixed(2)
    const quantity = Math.floor(Math.random() * 500) + 50
    const value = (parseFloat(price) * quantity).toFixed(2)
    
    const hours = currentTime.getHours()
    const minutes = currentTime.getMinutes() + Math.floor(Math.random() * 5)
    const seconds = Math.floor(Math.random() * 60)
    
    const tradeTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    
    data.push([
      tradeNo++,
      startDate.toISOString().split('T')[0],
      tradeTime,
      ticker,
      price,
      quantity,
      value,
    ])
    
    currentTime = new Date(currentTime.getTime() + Math.random() * 60000)
  }
  
  return { columns, data }
}

/**
 * Генерация данных открытого интереса
 */
function generateOpenInterestData(ticker: string, from?: string) {
  const columns = ['tradedate', 'secid', 'open_interest', 'open_interest_change']
  const data: any[] = []
  
  const startDate = from ? new Date(from) : new Date('2024-01-01')
  const endDate = new Date('2024-01-31')
  let currentDate = new Date(startDate)
  let baseInterest = 1500000
  
  while (currentDate <= endDate) {
    const change = Math.floor((Math.random() - 0.5) * 100000)
    const interest = baseInterest + change
    
    data.push([
      currentDate.toISOString().split('T')[0],
      ticker,
      interest,
      change,
    ])
    
    baseInterest = interest
    currentDate = new Date(currentDate.getTime() + 24 * 60 * 60 * 1000)
  }
  
  return { columns, data }
}
