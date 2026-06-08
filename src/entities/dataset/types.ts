export type DatasetCategory = 'Finance' | 'E-commerce' | 'Healthcare' | 'Social' | 'IoT' | 'Other'
export type DatasetFormat = 'CSV' | 'JSON' | 'Parquet' | 'SQL' | 'Excel'
export type DatasetSize = 'small' | 'medium' | 'large' | 'very-large'
export type DatasetSource = 'acme-exchange' | 'user' | 'external'

/** Уникальный тег датасета — привязан к датасету, часть его идентичности. Используется для привязки соревнования к датасету. */
export interface Dataset {
  id: string
  /** Уникальный тег датасета: привязка к соревнованию, часть названия/идентичности датасета. Если не задан, используется id. */
  datasetTag?: string
  title: string
  description: string
  shortDescription: string
  category: DatasetCategory
  format: DatasetFormat[]
  size: DatasetSize
  rows?: number
  columns?: number
  fileSize?: string
  downloadCount: number
  rating?: number
  tags: string[]
  uploadDate: string
  author: string
  downloadUrl?: string
  previewUrl?: string
  license?: string
  // Acme Exchange Algopack specific fields
  source?: DatasetSource
  apiEndpoint?: string
  apiKeyRequired?: boolean
  sampleData?: object
  timeframe?: string
  instruments?: string[]
  historyFrom?: string
  updateFrequency?: string
  // Видео инструкция по использованию инструмента
  videoUrl?: string
  videoTitle?: string
}
