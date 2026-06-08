'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/shared/ui'
import { Input } from '@/shared/ui'
import { Scale } from 'lucide-react'

export default function JudgeLoginPage() {
  const [secretKey, setSecretKey] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleJudgeLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // В NextAuth для CredentialsProvider credentials передаются напрямую
      const result = await signIn('judge', {
        secretKey: secretKey || '', // Передаем секретный ключ
        redirect: false, // Не редиректим сразу, чтобы обработать ошибки
        callbackUrl: '/judge/dashboard',
      })
      
      // Если есть ошибка
      if (result?.error) {
        if (result.error === 'CredentialsSignin') {
          setError('Неверный секретный ключ или недостаточно прав')
        } else {
          setError('Error при входе: ' + result.error)
        }
        setLoading(false)
      } else if (result?.ok) {
        // Успешный вход - редиректим
        router.push('/judge/dashboard')
      }
    } catch (err: any) {
      console.error('Error судья-входа:', err)
      setError('Error при входе как судья')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-xl">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-amber-100 mb-4">
            <Scale className="h-8 w-8 text-amber-600" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900">
            Вход судьи
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Панель оценки работ участников соревнований
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleJudgeLogin} className="space-y-4">
          {/* Secret key - всегда показываем поле, но требуем только в продакшене */}
          <Input
            label="Secret key"
            type="password"
            value={secretKey}
            onChange={(e) => setSecretKey(e.target.value)}
            placeholder={process.env.NODE_ENV === 'development' ? 'Необязательно в dev режиме' : 'Введите секретный ключ'}
            required={process.env.NODE_ENV !== 'development'}
          />

          {process.env.NODE_ENV === 'development' && (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded text-sm">
              <p className="font-semibold mb-1">Режим разработки</p>
              <p>В development режиме секретный ключ не требуется. В продакшене установите переменную окружения JUDGE_SECRET.</p>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full bg-amber-600 hover:bg-amber-700 text-white flex items-center justify-center gap-2"
            disabled={loading}
          >
            <Scale className="w-5 h-5" />
            {loading ? 'Вход...' : 'Log in как судья'}
          </Button>
        </form>

        <div className="text-center">
          <a
            href="/auth"
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            ← Вернуться к обычному входу
          </a>
        </div>

        <div className="bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded text-sm">
          <p className="font-semibold mb-1">Безопасность:</p>
          <p className="text-xs">
            Для дополнительной защиты установите переменную окружения{' '}
            <code className="bg-amber-100 px-1 rounded">JUDGE_SECRET</code> или{' '}
            <code className="bg-amber-100 px-1 rounded">NEXT_PUBLIC_JUDGE_SECRET</code> в продакшене.
            Рекомендуется использовать <code className="bg-amber-100 px-1 rounded">JUDGE_SECRET</code> (серверная переменная).
          </p>
        </div>
      </div>
    </div>
  )
}
