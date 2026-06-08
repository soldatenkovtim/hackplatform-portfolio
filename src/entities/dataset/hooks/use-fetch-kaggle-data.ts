/**
 * Application Layer: Хук для получения данных Kaggle
 * Использует Infrastructure Layer сервис для работы с API
 */

import { useState } from 'react'
import { fetchKaggleData, KaggleDataRequest, KaggleDataResponse } from '@/shared/lib/kaggle-data-service'

export interface UseFetchKaggleDataReturn {
  data: KaggleDataResponse | null
  isLoading: boolean
  error: string | null
  fetchData: (request: KaggleDataRequest) => Promise<void>
  clearData: () => void
}

export function useFetchKaggleData(): UseFetchKaggleDataReturn {
  const [data, setData] = useState<KaggleDataResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async (request: KaggleDataRequest) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await fetchKaggleData(request)
      setData(response)
      if (!response.success) {
        setError(response.error || 'Error при получении данных')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Неизвестная ошибка'
      setError(errorMessage)
      setData({
        success: false,
        error: errorMessage,
      })
    } finally {
      setIsLoading(false)
    }
  }

  const clearData = () => {
    setData(null)
    setError(null)
  }

  return {
    data,
    isLoading,
    error,
    fetchData,
    clearData,
  }
}
