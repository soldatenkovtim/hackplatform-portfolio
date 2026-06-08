'use client'

import { useState, useEffect, type CSSProperties } from 'react'
import { useFetchKaggleData } from '@/entities/dataset/hooks/use-fetch-kaggle-data'
import { getDatasetById } from '@/entities/dataset'
import { Download, AlertCircle, Copy, Check, Loader2 } from 'lucide-react'
import { formatNumber } from '@/shared/lib/utils'

interface KaggleDataFetcherProps {
  datasetId: string
}

function formatCell(cell: unknown) {
  if (typeof cell === 'string' && cell.length > 50) return `${cell.substring(0, 50)}...`
  if (typeof cell === 'number') return formatNumber(cell)
  return String(cell)
}

function GridTable({ columns, rows }: { columns: string[], rows: any[][] }) {
  const colCount = columns.length
  const gridStyle = { ['--cols' as string]: colCount } as CSSProperties

  return (
    <div className="acme-exchange-data-grid" style={gridStyle}>
      {columns.map((col, idx) => {
        const isLast = idx === colCount - 1
        return (
          <div
            key={`h-${idx}`}
            className={`acme-exchange-data-grid-cell acme-exchange-data-grid-cell--header${isLast ? ' acme-exchange-data-grid-cell--last' : ''}`}
          >
            {col}
          </div>
        )
      })}
      {rows.map((row, rowIdx) =>
        row.map((cell, cellIdx) => {
          const isLastRow = rowIdx === rows.length - 1
          const isLastCol = cellIdx === colCount - 1
          const classes = [
            'acme-exchange-data-grid-cell',
            isLastCol ? 'acme-exchange-data-grid-cell--last' : '',
            isLastRow ? 'acme-exchange-data-grid-cell--last-row' : '',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <div key={`c-${rowIdx}-${cellIdx}`} className={classes}>
              {formatCell(cell)}
            </div>
          )
        })
      )}
    </div>
  )
}

export function KaggleDataFetcher({ datasetId }: KaggleDataFetcherProps) {
  const dataset = getDatasetById(datasetId)
  const { data, isLoading, error, fetchData } = useFetchKaggleData()

  const [copied, setCopied] = useState(false)
  const [hasAutoLoaded, setHasAutoLoaded] = useState(false)

  useEffect(() => {
    if (!dataset || dataset.source !== 'external') {
      return
    }
    if (!hasAutoLoaded && !isLoading && !data) {
      setHasAutoLoaded(true)
      fetchData({ datasetId })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleCopyData = () => {
    if (data?.data) {
      const jsonString = JSON.stringify(data.data, null, 2)
      navigator.clipboard.writeText(jsonString)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleDownloadCSV = () => {
    if (!data?.data || !data.data.columns) return

    let csvContent: string = ''

    csvContent = csvContent + data.data.columns.join(',') + '\n'

    if (Array.isArray(data.data.data)) {
      data.data.data.forEach((row: any[]) => {
        csvContent = csvContent + row.map(cell => {
          const cellStr = String(cell)
          if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
            return `"${cellStr.replace(/"/g, '""')}"`
          }
          return cellStr
        }).join(',') + '\n'
      })
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${datasetId}-data.csv`
    link.click()
  }

  const renderDataTable = () => {
    if (!data?.data || !data.data.columns) return null

    const previewRows = 5

    if (Array.isArray(data.data.data) && data.data.data.length > 0 && Array.isArray(data.data.data[0])) {
      const rowsToShow = data.data.data.slice(0, previewRows) as any[][]

      return (
        <>
          <GridTable columns={data.data.columns} rows={rowsToShow} />
          {data.data.data.length > previewRows && (
            <p className="acme-exchange-data-footer">
              Показано {previewRows} из {data.data.data.length} записей. Скачайте данные для просмотра всех записей.
            </p>
          )}
        </>
      )
    }

    return (
      <div className="acme-exchange-data-json">
        <pre>{JSON.stringify(data.data, null, 2)}</pre>
      </div>
    )
  }

  if (!dataset) return null

  const subtitle = data?.source === 'kaggle-api'
    ? 'Реальные данные с Kaggle API'
    : data?.source === 'sample'
    ? 'Демо-данные (Kaggle API недоступен)'
    : null

  return (
    <div className="acme-exchange-data-card">
      {isLoading && !data && (
        <div className="acme-exchange-data-status">
          <Loader2 size={20} className="acme-exchange-data-spinner" />
          <span>Загружаем данные…</span>
        </div>
      )}

      {error && (
        <div className="acme-exchange-data-error">
          <AlertCircle size={20} />
          <span>Error: {error}</span>
        </div>
      )}

      {data?.success && data.data && (
        <>
          <div className="acme-exchange-data-header">
            <div className="acme-exchange-data-heading">
              <h3 className="acme-exchange-data-title">Данные успешно получены</h3>
              {subtitle && <p className="acme-exchange-data-subtitle-muted">{subtitle}</p>}
            </div>
            <div className="acme-exchange-data-actions">
              <button type="button" onClick={handleCopyData} className="acme-exchange-data-btn">
                {copied ? (
                  <>
                    <Check size={20} />
                    <span>Скопировано</span>
                  </>
                ) : (
                  <>
                    <Copy size={20} />
                    <span>Копировать JSON</span>
                  </>
                )}
              </button>
              <button type="button" onClick={handleDownloadCSV} className="acme-exchange-data-btn">
                <Download size={20} />
                <span>Скачать CSV</span>
              </button>
            </div>
          </div>

          <div className="acme-exchange-data-body">
            {renderDataTable()}
          </div>
        </>
      )}
    </div>
  )
}
