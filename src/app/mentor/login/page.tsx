'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/shared/ui'
import { Input } from '@/shared/ui'
import { GraduationCap } from 'lucide-react'

export default function MentorLoginPage() {
  const [secretKey, setSecretKey] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleMentorLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // В NextAuth для CredentialsProvider credentials передаются напрямую
      const result = await signIn('mentor', {
        secretKey: secretKey || '', // Передаем секретный ключ
        redirect: false, // Не редиректим сразу, чтобы обработать ошибки
        callbackUrl: '/mentor/dashboard',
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
        router.push('/mentor/dashboard')
      }
    } catch (err: any) {
      console.error('Error ментор-входа:', err)
      setError('Error при входе как ментор')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-xl">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-purple-100 mb-4">
            <GraduationCap className="h-8 w-8 text-purple-600" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900">
            Вход ментора
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Панель управления для менторов платформы
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleMentorLogin} className="space-y-4">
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
              <p>В development режиме секретный ключ не требуется. В продакшене установите переменную окружения MENTOR_SECRET.</p>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center gap-2"
            disabled={loading}
          >
            <GraduationCap className="w-5 h-5" />
            {loading ? 'Вход...' : 'Log in как ментор'}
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

        <div className="bg-purple-50 border border-purple-200 text-purple-700 px-4 py-3 rounded text-sm">
          <p className="font-semibold mb-1">Безопасность:</p>
          <p className="text-xs">
            Для дополнительной защиты установите переменную окружения{' '}
            <code className="bg-purple-100 px-1 rounded">MENTOR_SECRET</code> или{' '}
            <code className="bg-purple-100 px-1 rounded">NEXT_PUBLIC_MENTOR_SECRET</code> в продакшене.
            Рекомендуется использовать <code className="bg-purple-100 px-1 rounded">MENTOR_SECRET</code> (серверная переменная).
          </p>
        </div>
      </div>
    </div>
  )
}
