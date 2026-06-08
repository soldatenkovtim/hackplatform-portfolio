'use client'

import { useState } from 'react'
import { Button } from '@/shared/ui'
import { Copy, Check, Eye, EyeOff } from 'lucide-react'
import { formatNumber } from '@/shared/lib/utils'

interface DatasetSamplePreviewProps {
  sampleData: object | null
  datasetId: string
}

export function DatasetSamplePreview({ sampleData, datasetId }: DatasetSamplePreviewProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  if (!sampleData) return null

  const copyToClipboard = () => {
    const jsonString = JSON.stringify(sampleData, null, 2)
    navigator.clipboard.writeText(jsonString)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatData = (data: any): string => {
    if (Array.isArray(data)) {
      // Если это массив массивов (как в candles)
      if (data.length > 0 && Array.isArray(data[0])) {
        return JSON.stringify(data.slice(0, 5), null, 2) + '\n  ...'
      }
      return JSON.stringify(data.slice(0, 5), null, 2) + '\n  ...'
    }
    // Если это объект с columns и data
    if (data && typeof data === 'object' && 'columns' in data && 'data' in data) {
      return JSON.stringify(data, null, 2)
    }
    return JSON.stringify(data, null, 2)
  }

  const renderDataTable = () => {
    if (!sampleData || typeof sampleData !== 'object') return null

    // Проверяем, есть ли структура с columns и data
    if ('columns' in sampleData && 'data' in sampleData && Array.isArray((sampleData as any).data)) {
      const { columns, data } = sampleData as { columns: string[], data: any[][] }
      const rowsToShow = data.slice(0, 10) // Показываем первые 10 строк

      return (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {columns.map((col, idx) => (
                  <th key={idx} className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rowsToShow.map((row: any[], rowIdx: number) => (
                <tr key={rowIdx} className={rowIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  {row.map((cell, cellIdx) => (
                    <td key={cellIdx} className="px-4 py-2 text-sm text-gray-900">
                      {typeof cell === 'string' && cell.length > 50 
                        ? `${cell.substring(0, 50)}...` 
                        : typeof cell === 'number'
                        ? formatNumber(cell)
                        : String(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {data.length > 10 && (
            <p className="mt-2 text-xs text-gray-600 text-center">
              Показано 10 из {data.length} записей. Скачайте полный датасет для просмотра всех данных.
            </p>
          )}
        </div>
      )
    }

    return null
  }

  return (
    <div className="mt-4">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2"
      >
        {isOpen ? (
          <>
            <EyeOff className="w-4 h-4" />
            Скрыть sample
          </>
        ) : (
          <>
            <Eye className="w-4 h-4" />
            Показать sample
          </>
        )}
      </Button>

      {isOpen && (
        <div className="mt-4 bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-gray-700">
                Пример данных (JSON)
              </label>
              <Button
                variant="secondary"
                size="sm"
                onClick={copyToClipboard}
                className="flex items-center gap-1 text-xs"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3" />
                    Скопировано
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Копировать JSON
                  </>
                )}
              </Button>
            </div>
            
            {/* Пытаемся отобразить как таблицу, если есть структура columns/data */}
            {renderDataTable() || (
              <div className="bg-white rounded-lg p-4 border border-gray-300 overflow-x-auto max-h-96 overflow-y-auto">
                <pre className="text-xs font-mono text-gray-800 whitespace-pre-wrap">
                  <code>{formatData(sampleData)}</code>
                </pre>
              </div>
            )}

            <p className="text-xs text-gray-600 mt-3">
              Это пример данных из датасета. Для получения полного доступа к данным перейдите на страницу датасета на Kaggle.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
