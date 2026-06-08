/**
 * Application Layer: Хук для получения данных Acme Exchange
 * Использует Infrastructure Layer сервис для работы с API
 */

import { useState } from 'react'
import { fetchMoexData, MoexDataRequest, MoexDataResponse } from '@/shared/lib/acme-exchange-data-service'

export interface UseFetchMoexDataReturn {
  data: MoexDataResponse | null
  isLoading: boolean
  error: string | null
  fetchData: (request: MoexDataRequest) => Promise<void>
  clearData: () => void
}

export function useFetchMoexData(): UseFetchMoexDataReturn {
  const [data, setData] = useState<MoexDataResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async (request: MoexDataRequest) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await fetchMoexData(request)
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
