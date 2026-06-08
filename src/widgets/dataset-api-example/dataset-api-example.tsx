'use client'

import { useState } from 'react'
import { Button } from '@/shared/ui'
import { Copy, Check, ExternalLink } from 'lucide-react'

interface ApiExample {
  method: string
  endpoint: string
  example: string
  headers: Record<string, string>
  params: Record<string, string>
}

interface DatasetApiExampleProps {
  apiExample: ApiExample | null
  datasetId: string
}

export function DatasetApiExample({ apiExample, datasetId }: DatasetApiExampleProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  if (!apiExample) return null

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const fullExample = apiExample.example.replace('{ticker}', 'SBER')

  return (
    <div className="mt-4">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2"
      >
        {isOpen ? 'Скрыть' : 'Показать'} пример API запроса
      </Button>

      {isOpen && (
        <div className="mt-4 bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="space-y-4">
            {/* Метод и Endpoint */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Метод и Endpoint
              </label>
              <div className="bg-white rounded-lg p-3 border border-gray-300 font-mono text-sm">
                <span className="text-purple-600 font-semibold">{apiExample.method}</span>{' '}
                <span className="text-gray-700">{apiExample.endpoint}</span>
              </div>
            </div>

            {/* Пример запроса */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Пример запроса
                </label>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => copyToClipboard(fullExample)}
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
                      Копировать
                    </>
                  )}
                </Button>
              </div>
              <div className="bg-white rounded-lg p-3 border border-gray-300 font-mono text-sm overflow-x-auto">
                <code className="text-gray-800">{fullExample}</code>
              </div>
            </div>

            {/* Заголовки */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Заголовки
              </label>
              <div className="bg-white rounded-lg p-3 border border-gray-300 font-mono text-sm">
                <pre className="text-gray-800 whitespace-pre-wrap">
                  {Object.entries(apiExample.headers).map(([key, value]) => (
                    <div key={key}>
                      <span className="text-purple-600">{key}:</span> {value}
                    </div>
                  ))}
                </pre>
              </div>
            </div>

            {/* Параметры */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Параметры запроса
              </label>
              <div className="bg-white rounded-lg p-3 border border-gray-300 font-mono text-sm">
                <pre className="text-gray-800 whitespace-pre-wrap">
                  {Object.entries(apiExample.params).map(([key, value]) => (
                    <div key={key}>
                      <span className="text-green-600">{key}</span> = {value}
                    </div>
                  ))}
                </pre>
              </div>
            </div>

            {/* Ссылка на документацию */}
            <div className="pt-2 border-t border-gray-300">
              <a
                href="https://acme-exchangealgo.github.io/api/rest/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline flex items-center gap-1"
              >
                Полная документация API
                <ExternalLink className="w-3 h-3" />
              </a>
              <p className="text-xs text-gray-600 mt-1">
                Для доступа к API требуется регистрация и получение API ключа на{' '}
                <a
                  href="https://data.acme-exchange.com/products/algopack"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  data.acme-exchange.com
                </a>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
