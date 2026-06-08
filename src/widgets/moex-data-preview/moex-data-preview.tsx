'use client'

import { useState, type CSSProperties } from 'react'
import { getDatasetById } from '@/entities/dataset'
import { Download, Copy, Check } from 'lucide-react'
import { formatNumber } from '@/shared/lib/utils'

interface MoexDataPreviewProps {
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

export function MoexDataPreview({ datasetId }: MoexDataPreviewProps) {
  const dataset = getDatasetById(datasetId)
  const [copied, setCopied] = useState(false)

  if (!dataset || !dataset.sampleData) return null

  const handleCopyData = () => {
    if (dataset.sampleData) {
      const jsonString = JSON.stringify(dataset.sampleData, null, 2)
      navigator.clipboard.writeText(jsonString)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleDownloadCSV = () => {
    if (!dataset.sampleData) return

    let csvContent: string = ''

    if (typeof dataset.sampleData === 'object' && 'columns' in dataset.sampleData && 'data' in dataset.sampleData) {
      const { columns, data } = dataset.sampleData as { columns: string[], data: any[][] }

      csvContent = csvContent + columns.join(',') + '\n'

      if (Array.isArray(data)) {
        data.forEach((row: any[]) => {
          csvContent = csvContent + row.map(cell => {
            const cellStr = String(cell)
            if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
              return `"${cellStr.replace(/"/g, '""')}"`
            }
            return cellStr
          }).join(',') + '\n'
        })
      }
    } else if (Array.isArray(dataset.sampleData)) {
      if (dataset.sampleData.length > 0 && Array.isArray(dataset.sampleData[0])) {
        dataset.sampleData.forEach((row: any[]) => {
          csvContent = csvContent + row.map(cell => {
            const cellStr = String(cell)
            if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
              return `"${cellStr.replace(/"/g, '""')}"`
            }
            return cellStr
          }).join(',') + '\n'
        })
      }
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${datasetId}-data.csv`
    link.click()
  }

  const renderDataTable = () => {
    if (!dataset.sampleData) return null

    const previewRows = 5

    if (typeof dataset.sampleData === 'object' && 'columns' in dataset.sampleData && 'data' in dataset.sampleData) {
      const { columns, data } = dataset.sampleData as { columns: string[], data: any[][] }

      if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0])) {
        const rowsToShow = data.slice(0, previewRows)

        return (
          <>
            <GridTable columns={columns} rows={rowsToShow} />
            {data.length > previewRows && (
              <p className="acme-exchange-data-footer">
                Показано {previewRows} из {data.length} записей. Скачайте данные для просмотра всех записей.
              </p>
            )}
          </>
        )
      }
    }

    if (Array.isArray(dataset.sampleData) && dataset.sampleData.length > 0 && Array.isArray(dataset.sampleData[0])) {
      const firstRow = dataset.sampleData[0] as any[]
      const columns = Array.from({ length: firstRow.length }, (_, idx) => `Column ${idx + 1}`)
      const rowsToShow = dataset.sampleData.slice(0, previewRows) as any[][]

      return (
        <>
          <GridTable columns={columns} rows={rowsToShow} />
          {dataset.sampleData.length > previewRows && (
            <p className="acme-exchange-data-footer">
              Показано {previewRows} из {dataset.sampleData.length} записей. Скачайте данные для просмотра всех записей.
            </p>
          )}
        </>
      )
    }

    if (typeof dataset.sampleData === 'object' && 'bids' in dataset.sampleData && 'asks' in dataset.sampleData) {
      const orderbookData = dataset.sampleData as any
      const bidsToShow: any[][] = orderbookData.bids?.slice(0, previewRows) || []
      const asksToShow: any[][] = orderbookData.asks?.slice(0, previewRows) || []
      const orderbookColumns = ['Цена', 'Количество', 'Заявок']

      return (
        <div className="acme-exchange-data-orderbook">
          <div>
            <h4 className="acme-exchange-data-subtitle">Заявки на покупку (Bids)</h4>
            <GridTable columns={orderbookColumns} rows={bidsToShow} />
          </div>
          <div>
            <h4 className="acme-exchange-data-subtitle">Заявки на продажу (Asks)</h4>
            <GridTable columns={orderbookColumns} rows={asksToShow} />
          </div>
        </div>
      )
    }

    return (
      <div className="acme-exchange-data-json">
        <pre>{JSON.stringify(dataset.sampleData, null, 2)}</pre>
      </div>
    )
  }

  return (
    <div className="acme-exchange-data-card">
      <div className="acme-exchange-data-header">
        <div className="acme-exchange-data-heading">
          <h3 className="acme-exchange-data-title">Данные успешно получены</h3>
          <p className="acme-exchange-data-subtitle-muted">Демо-данные (Acme Exchange API недоступен)</p>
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
    </div>
  )
}
