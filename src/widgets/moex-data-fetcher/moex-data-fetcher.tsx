'use client'

import { useState, useEffect } from 'react'
import { Button, Input, Card } from '@/shared/ui'
import { useFetchMoexData } from '@/entities/dataset/hooks/use-fetch-acme-exchange-data'
import { getDatasetById } from '@/entities/dataset'
import { Download, Loader2, AlertCircle, CheckCircle2, Copy, Check } from 'lucide-react'

interface MoexDataFetcherProps {
  datasetId: string
}

export function MoexDataFetcher({ datasetId }: MoexDataFetcherProps) {
  const dataset = getDatasetById(datasetId)
  const { data, isLoading, error, fetchData, clearData } = useFetchMoexData()
  
  const [ticker, setTicker] = useState(dataset?.instruments?.[0] || 'SBER')
  const [from, setFrom] = useState(() => {
    const date = new Date()
    date.setDate(date.getDate() - 7)
    return date.toISOString().split('T')[0]
  })
  const [till, setTill] = useState(() => {
    const date = new Date()
    return date.toISOString().split('T')[0]
  })
  const [interval, setInterval] = useState(dataset?.timeframe === '1min' ? '1' : dataset?.timeframe === '1hour' ? '60' : '24')
  const [limit, setLimit] = useState('100')
  const [copied, setCopied] = useState(false)
  const [hasAutoLoaded, setHasAutoLoaded] = useState(false)

  // Автоматическая загрузка данных при монтировании
  useEffect(() => {
    if (!dataset || dataset.source !== 'acme-exchange') {
      return
    }
    if (!hasAutoLoaded && !isLoading && !data) {
      setHasAutoLoaded(true)
      const request = {
        datasetId,
        ticker,
        from,
        till: datasetId.includes('trades') || datasetId.includes('candles') ? till : undefined,
        interval: datasetId.includes('candles') || datasetId.includes('supercandles') ? interval : undefined,
        limit: datasetId.includes('trades') || datasetId.includes('orderbook') ? parseInt(limit) : undefined,
      }
      fetchData(request)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleFetch = () => {
    fetchData({
      datasetId,
      ticker,
      from,
      till: datasetId.includes('trades') || datasetId.includes('candles') ? till : undefined,
      interval: datasetId.includes('candles') || datasetId.includes('supercandles') ? interval : undefined,
      limit: datasetId.includes('trades') || datasetId.includes('orderbook') ? parseInt(limit) : undefined,
    })
  }

  const handleCopyData = () => {
    if (data?.data) {
      const jsonString = JSON.stringify(data.data, null, 2)
      navigator.clipboard.writeText(jsonString)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleDownloadCSV = () => {
    if (!data?.data || !data.columns) return

    let csvContent: string = ''
    
    // Заголовки
    csvContent = csvContent + data.columns.join(',') + '\n'
    
    // Данные
    if (Array.isArray(data.data)) {
      if (data.data.length > 0 && Array.isArray(data.data[0])) {
        // Массив массивов
        data.data.forEach((row: any[]) => {
          csvContent = csvContent + row.map(cell => `"${cell}"`).join(',') + '\n'
        })
      }
    } else if (typeof data.data === 'object' && data.data !== null && 'bids' in data.data && 'asks' in data.data) {
      // Orderbook
      csvContent = csvContent + 'side,price,quantity,orders\n'
      const orderbookData = data.data as any
      orderbookData.bids.forEach((row: any[]) => {
        csvContent = csvContent + `bid,${row.join(',')}\n`
      })
      orderbookData.asks.forEach((row: any[]) => {
        csvContent = csvContent + `ask,${row.join(',')}\n`
      })
    }
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${datasetId}-${ticker}-${from}.csv`
    link.click()
  }

  const renderDataTable = () => {
    if (!data?.data || !data.columns) return null

    const previewRows = 5 // Количество строк в предпросмотре

    if (typeof data.data === 'object' && 'bids' in data.data && 'asks' in data.data) {
      // Orderbook - показываем только предпросмотр
      const orderbookData = data.data as any
      const bidsToShow = orderbookData.bids.slice(0, previewRows)
      const asksToShow = orderbookData.asks.slice(0, previewRows)
      
      return (
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Заявки на покупку (Bids)</h4>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Цена</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Количество</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Заявок</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {bidsToShow.map((row: any[], idx: number) => (
                    <tr key={idx}>
                      <td className="px-4 py-2 text-sm text-gray-900">{row[0]}</td>
                      <td className="px-4 py-2 text-sm text-gray-600">{row[1]}</td>
                      <td className="px-4 py-2 text-sm text-gray-600">{row[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orderbookData.bids.length > previewRows && (
                <p className="mt-2 text-xs text-gray-500 text-center">
                  Показано {previewRows} из {orderbookData.bids.length} записей
                </p>
              )}
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Заявки на продажу (Asks)</h4>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Цена</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Количество</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Заявок</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {asksToShow.map((row: any[], idx: number) => (
                    <tr key={idx}>
                      <td className="px-4 py-2 text-sm text-gray-900">{row[0]}</td>
                      <td className="px-4 py-2 text-sm text-gray-600">{row[1]}</td>
                      <td className="px-4 py-2 text-sm text-gray-600">{row[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orderbookData.asks.length > previewRows && (
                <p className="mt-2 text-xs text-gray-500 text-center">
                  Показано {previewRows} из {orderbookData.asks.length} записей
                </p>
              )}
            </div>
          </div>
        </div>
      )
    }

    // Обычная таблица - показываем только предпросмотр
    if (Array.isArray(data.data) && data.data.length > 0 && Array.isArray(data.data[0])) {
      const rowsToShow = data.data.slice(0, previewRows)
      
      return (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {data.columns.map((col, idx) => (
                  <th key={idx} className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rowsToShow.map((row: any[], rowIdx: number) => (
                <tr key={rowIdx}>
                  {row.map((cell, cellIdx) => (
                    <td key={cellIdx} className="px-4 py-2 text-sm text-gray-900">
                      {typeof cell === 'string' && cell.length > 30 ? `${cell.substring(0, 30)}...` : cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {data.data.length > previewRows && (
            <p className="mt-2 text-sm text-gray-600 text-center">
              Показано {previewRows} из {data.data.length} записей. Скачайте данные для просмотра всех записей.
            </p>
          )}
        </div>
      )
    }

    return (
      <div className="bg-gray-50 rounded-lg p-4">
        <pre className="text-sm font-mono text-gray-800 overflow-x-auto">
          {JSON.stringify(data.data, null, 2)}
        </pre>
      </div>
    )
  }

  return (
    <Card>
      <div className="p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Получить данные</h3>
          <p className="text-sm text-gray-600">
            Данные загружаются автоматически. Вы можете изменить параметры запроса и обновить данные. 
            Система попытается получить реальные данные с Acme Exchange ISS API, при недоступности будут использованы демо-данные.
          </p>
        </div>
        
        {/* Форма запроса */}
        <div className="space-y-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Тикер
              </label>
              <select
                value={ticker}
                onChange={(e) => setTicker(e.target.value)}
                className="input w-full"
              >
                {dataset?.instruments?.map((inst) => (
                  <option key={inst} value={inst}>
                    {inst}
                  </option>
                ))}
              </select>
            </div>

            {(datasetId.includes('candles') || datasetId.includes('trades') || datasetId.includes('supercandles')) && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Дата начала
                  </label>
                  <Input
                    type="date"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Дата окончания
                  </label>
                  <Input
                    type="date"
                    value={till}
                    onChange={(e) => setTill(e.target.value)}
                  />
                </div>
              </>
            )}

            {(datasetId.includes('candles') || datasetId.includes('supercandles')) && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Интервал (минуты)
                </label>
                <select
                  value={interval}
                  onChange={(e) => setInterval(e.target.value)}
                  className="input w-full"
                >
                  <option value="1">1 минута</option>
                  <option value="60">1 час</option>
                  <option value="24">1 день</option>
                </select>
              </div>
            )}

            {(datasetId.includes('trades') || datasetId.includes('orderbook')) && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Лимит записей
                </label>
                <Input
                  type="number"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  min="1"
                  max="1000"
                />
              </div>
            )}

            {datasetId.includes('openinterest') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Дата начала
                </label>
                <Input
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              variant="primary"
              onClick={handleFetch}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Получить данные
                </>
              )}
            </Button>
            {data && (
              <Button
                variant="secondary"
                onClick={clearData}
              >
                Очистить
              </Button>
            )}
          </div>
        </div>

        {/* Результаты */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2 text-red-800">
              <AlertCircle className="w-5 h-5" />
              <span className="font-medium">Error: {error}</span>
            </div>
          </div>
        )}

        {data?.success && data.data && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <div>
                  <span className="font-medium text-green-800">Данные успешно получены</span>
                  {data.source === 'acme-exchange-api' && (
                    <p className="text-xs text-green-600 mt-1">
                      ✓ Реальные данные с Acme Exchange ISS API
                    </p>
                  )}
                  {data.source === 'simulation' && (
                    <p className="text-xs text-gray-500 mt-1">
                      ℹ Демо-данные (Acme Exchange API недоступен)
                    </p>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleCopyData}
                  className="flex items-center gap-1"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      Скопировано
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Копировать JSON
                    </>
                  )}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleDownloadCSV}
                  className="flex items-center gap-1"
                >
                  <Download className="w-4 h-4" />
                  Скачать CSV
                </Button>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-4">
              {renderDataTable()}
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
