/**
 * Infrastructure Layer: Сервис для работы с Kaggle данными
 * В продакшене здесь будут реальные запросы к Kaggle API
 * Для демо используем sample данные из kaggle-sample-data
 */

import { getKaggleSampleData } from './kaggle-sample-data'

export interface KaggleDataRequest {
  datasetId: string
  symbol?: string // Для S&P 500, Yahoo Stocks
  from?: string // Дата начала
  till?: string // Дата окончания
  limit?: number // Лимит записей
}

export interface KaggleDataResponse {
  success: boolean
  data?: {
    columns: string[]
    data: any[][]
  }
  source?: 'kaggle-api' | 'sample'
  error?: string
  message?: string
}

/**
 * Симуляция загрузки данных с Kaggle
 * В реальном приложении здесь будет запрос к Kaggle API
 */
async function fetchFromKaggleAPI(request: KaggleDataRequest): Promise<KaggleDataResponse> {
  // В реальном приложении здесь будет:
  // 1. Получение Kaggle API токена из переменных окружения
  // 2. Запрос к Kaggle Datasets API
  // 3. Парсинг CSV данных
  // 4. Возврат структурированных данных
  
  // Для демо возвращаем ошибку, чтобы использовать sample данные
  throw new Error('Kaggle API недоступен (требуется API токен)')
}

/**
 * Получить все данные из sample данных без фильтрации
 */
function getFilteredSampleData(
  request: KaggleDataRequest
): KaggleDataResponse {
  const sampleData = getKaggleSampleData(request.datasetId)
  
  if (!sampleData || typeof sampleData !== 'object' || !('columns' in sampleData) || !('data' in sampleData)) {
    return {
      success: false,
      error: 'Sample данные не найдены для данного датасета',
    }
  }

  const { columns, data } = sampleData as { columns: string[], data: any[][] }

  // Возвращаем все данные без фильтрации
  return {
    success: true,
    data: {
      columns,
      data: [...data],
    },
    source: 'sample',
    message: 'Демо-данные (Kaggle API недоступен)',
  }
}

/**
 * Получить данные с Kaggle
 */
export async function fetchKaggleData(request: KaggleDataRequest): Promise<KaggleDataResponse> {
  try {
    // Пытаемся получить данные с Kaggle API
    return await fetchFromKaggleAPI(request)
  } catch (error) {
    // Если API недоступен, используем sample данные
    console.warn('Kaggle API недоступен, используются sample данные:', error)
    return getFilteredSampleData(request)
  }
}
