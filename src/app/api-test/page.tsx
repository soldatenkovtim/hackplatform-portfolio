'use client'

import { useState } from 'react'
import { apiClient } from '@/lib/api-client'

export default function ApiTestPage() {
  const [status, setStatus] = useState<string>('')
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string>('')

  const testHealthCheck = async () => {
    setStatus('Проверка подключения...')
    setError('')
    setResult(null)
    
    try {
      const response = await apiClient.healthCheck()
      setResult(response)
      setStatus('✅ Подключение успешно!')
    } catch (err: any) {
      setError(err.message || 'Error подключения')
      setStatus('❌ Error подключения')
    }
  }

  const testCreateUser = async () => {
    setStatus('Создание пользователя...')
    setError('')
    setResult(null)
    
    try {
      const user = await apiClient.createUser({
        email: `test-${Date.now()}@example.com`,
        username: `testuser-${Date.now()}`,
        name: 'Test User',
      })
      setResult(user)
      setStatus('✅ Пользователь создан!')
    } catch (err: any) {
      setError(err.message || 'Error создания пользователя')
      setStatus('❌ Error')
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Тест подключения к FastAPI Backend</h1>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
        <div className="mb-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            API URL: {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            Полный URL: {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1
          </p>
          <p className="text-xs text-red-600 dark:text-red-400 font-semibold">
            ⚠️ Убедитесь, что Backend сервер запущен на порту 8000!
          </p>
        </div>

        <div className="flex gap-4 mb-6">
          <button
            onClick={testHealthCheck}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
          >
            Проверить Health Check
          </button>
          
          <button
            onClick={testCreateUser}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
          >
            Создать тестового пользователя
          </button>
        </div>

        {status && (
          <div className={`p-4 rounded mb-4 ${
            status.includes('✅') 
              ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200' 
              : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200'
          }`}>
            {status}
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200 rounded mb-4">
            <strong>Error:</strong> {error}
            {error.includes('Failed to fetch') && (
              <div className="mt-2 text-sm">
                <p className="font-semibold">Возможные причины:</p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Backend сервер не запущен</li>
                  <li>Сервер запущен на другом порту</li>
                  <li>Проблема с CORS</li>
                </ul>
                <p className="mt-2 font-semibold">Решение:</p>
                <code className="block mt-1 p-2 bg-gray-100 dark:bg-gray-900 rounded text-xs">
                  cd backend && source venv/bin/activate && uvicorn app.main:app --reload --port 8000
                </code>
              </div>
            )}
          </div>
        )}

        {result && (
          <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded">
            <h3 className="font-semibold mb-2">Результат:</h3>
            <pre className="text-sm overflow-auto">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>

      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
        <h3 className="font-semibold mb-2">Инструкции:</h3>
        <ol className="list-decimal list-inside space-y-1 text-sm">
          <li>Убедитесь, что FastAPI сервер запущен на порту 8000</li>
          <li>Проверьте, что PostgreSQL и Redis запущены через Docker</li>
          <li>Нажмите &quot;Проверить Health Check&quot; для проверки подключения</li>
          <li>Если подключение успешно, попробуйте создать тестового пользователя</li>
        </ol>
      </div>
    </div>
  )
}
