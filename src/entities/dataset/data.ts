import { Dataset } from './types'
import { acme-exchangeDatasets } from '@/shared/lib/acme-exchange-datasets'

/**
 * Получить все датасеты (только Acme Exchange)
 */
export function getAllDatasets(): Dataset[] {
  return acme-exchangeDatasets
}

/**
 * Получить датасет по ID
 */
export function getDatasetById(id: string): Dataset | undefined {
  const allDatasets = getAllDatasets()
  return allDatasets.find((dataset) => dataset.id === id)
}

/**
 * Получить похожие датасеты (по категории)
 */
export function getRelatedDatasets(currentId: string, category: string, limit: number = 3): Dataset[] {
  const allDatasets = getAllDatasets()
  return allDatasets
    .filter((dataset) => dataset.id !== currentId && dataset.category === category)
    .slice(0, limit)
}

/** Тег датасета для привязки к соревнованию (уникален на датасет). */
export function getDatasetTag(dataset: Dataset): string {
  return dataset.datasetTag ?? dataset.id
}
