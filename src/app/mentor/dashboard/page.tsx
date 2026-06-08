'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button, Card } from '@/shared/ui'
import { GraduationCap, Users, BookOpen, MessageSquare, TrendingUp, ArrowLeft, Award, Target, HelpCircle } from 'lucide-react'
import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface MentorStats {
  totalStudents: number
  activeSessions: number
  completedSessions: number
  averageRating: number
  totalHelpProvided: number
}

export default function MentorDashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<MentorStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isAuthorized, setIsAuthorized] = useState(false)
  const initialized = useRef(false)

  // Проверка авторизации и загрузка данных
  useEffect(() => {
    if (initialized.current) return
    
    if (status === 'loading') return
    
    if (status === 'unauthenticated') {
      initialized.current = true
      router.push('/mentor/login')
      return
    }

    if (status === 'authenticated' && session?.user) {
      initialized.current = true
      
      const userRole = (session.user as any)?.role
      const userId = (session.user as any)?.id || session.user.email
      const userEmail = session.user.email
      
      const isMentor = userRole === 'mentor' || userId === 'mentor-1' || userEmail === 'mentor@example.com'
      
      if (isMentor) {
        setIsAuthorized(true)
        // Загружаем данные (пока используем моковые данные)
        setStats({
          totalStudents: 24,
          activeSessions: 8,
          completedSessions: 156,
          averageRating: 4.8,
          totalHelpProvided: 342,
        })
        setLoading(false)
      } else {
        router.push('/')
      }
    }
  }, [status, session, router])

  if (status === 'loading' || !isAuthorized || loading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <section 
          className="py-20"
          style={{
            backgroundColor: '#0D0512',
            marginTop: '35px',
          }}
        >
          <div 
            className="page-container"
          >
            <div className="text-center" style={{ color: '#FFF' }}>Loading...</div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      <section 
        className="py-20"
        style={{
          backgroundColor: '#0D0512',
          marginTop: '35px',
        }}
      >
        <div 
          className="page-container"
        >
          {/* Заголовок */}
          <div className="mb-12">
            <div className="flex items-center gap-4 mb-6">
              <Link href="/profile">
                <button
                  className="px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    color: '#FFF',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                  }}
                >
                  <ArrowLeft className="w-4 h-4" />
                  В личный кабинет
                </button>
              </Link>
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div>
                <h1 
                  className={`${interTight.className} text-3xl md:text-4xl letter-spacing-hero-title`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                    fontStyle: 'normal',
                    fontWeight: 400,
                    lineHeight: '1.15',
                    marginBottom: '0.5rem',
                  }}
                >
                  Панель ментора
                </h1>
                <p 
                  className="text-sm"
                  style={{
                    color: 'rgba(255, 255, 255, 0.72)',
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  {session?.user?.name || 'Mentor'}
                </p>
              </div>
            </div>
            <p 
              className="text-lg max-w-2xl"
              style={{
                color: 'rgba(255, 255, 255, 0.72)',
                fontFamily: 'Inter, sans-serif',
                fontSize: '1.125rem',
                fontStyle: 'normal',
                fontWeight: 400,
                lineHeight: '1.5rem',
                letterSpacing: '-0.17px',
              }}
            >
              Управление наставничеством и помощь участникам
            </p>
          </div>

          {error && (
            <div 
              className="px-4 py-3 rounded-lg mb-6"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#FCA5A5',
              }}
            >
              {error}
            </div>
          )}

          {/* Статистика */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              <div 
                className="p-6 rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p 
                      className="text-sm mb-1"
                      style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                    >
                      Всего студентов
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#FFF' }}
                    >
                      {stats.totalStudents}
                    </p>
                  </div>
                  <div 
                    className="p-3 rounded-full"
                    style={{
                      backgroundColor: 'rgba(168, 85, 247, 0.2)',
                    }}
                  >
                    <Users className="w-6 h-6" style={{ color: '#A855F7' }} />
                  </div>
                </div>
              </div>

              <div 
                className="p-6 rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p 
                      className="text-sm mb-1"
                      style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                    >
                      Активных сессий
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#10B981' }}
                    >
                      {stats.activeSessions}
                    </p>
                  </div>
                  <div 
                    className="p-3 rounded-full"
                    style={{
                      backgroundColor: 'rgba(16, 185, 129, 0.2)',
                    }}
                  >
                    <MessageSquare className="w-6 h-6" style={{ color: '#10B981' }} />
                  </div>
                </div>
              </div>

              <div 
                className="p-6 rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p 
                      className="text-sm mb-1"
                      style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                    >
                      Завершено сессий
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#FFF' }}
                    >
                      {stats.completedSessions}
                    </p>
                  </div>
                  <div 
                    className="p-3 rounded-full"
                    style={{
                      backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    }}
                  >
                    <BookOpen className="w-6 h-6" style={{ color: '#3B82F6' }} />
                  </div>
                </div>
              </div>

              <div 
                className="p-6 rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p 
                      className="text-sm mb-1"
                      style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                    >
                      Средняя оценка
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#F59E0B' }}
                    >
                      {stats.averageRating.toFixed(1)}
                    </p>
                  </div>
                  <div 
                    className="p-3 rounded-full"
                    style={{
                      backgroundColor: 'rgba(245, 158, 11, 0.2)',
                    }}
                  >
                    <Award className="w-6 h-6" style={{ color: '#F59E0B' }} />
                  </div>
                </div>
              </div>

              <div 
                className="p-6 rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p 
                      className="text-sm mb-1"
                      style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                    >
                      Помощь оказана
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#FFF' }}
                    >
                      {stats.totalHelpProvided}
                    </p>
                  </div>
                  <div 
                    className="p-3 rounded-full"
                    style={{
                      backgroundColor: 'rgba(99, 102, 241, 0.2)',
                    }}
                  >
                    <HelpCircle className="w-6 h-6" style={{ color: '#6366F1' }} />
                  </div>
                </div>
              </div>

              <div 
                className="p-6 rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p 
                      className="text-sm mb-1"
                      style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                    >
                      Прогресс
                    </p>
                    <p 
                      className="text-3xl font-bold"
                      style={{ color: '#A855F7' }}
                    >
                      {((stats.completedSessions / (stats.completedSessions + stats.activeSessions)) * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div 
                    className="p-3 rounded-full"
                    style={{
                      backgroundColor: 'rgba(168, 85, 247, 0.2)',
                    }}
                  >
                    <TrendingUp className="w-6 h-6" style={{ color: '#A855F7' }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Основные функции */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div 
              className="p-6 rounded-xl"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex items-center gap-3 mb-4">
                <img src="/new-icons/students-icon.png" alt="" className="w-12 h-12 object-contain" style={{ mixBlendMode: 'lighten' }} />
                <h2 
                  className="text-xl font-semibold"
                  style={{ color: '#FFF' }}
                >
                  Мои студенты
                </h2>
              </div>
              <p 
                className="mb-4"
                style={{
                  color: 'rgba(255, 255, 255, 0.72)',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                Просмотр списка студентов, отслеживание их прогресса и помощь в обучении.
              </p>
              <Link href="/mentor/students" className="w-full">
                <button
                  className="w-full px-6 py-3 rounded-lg font-medium transition-all"
                  style={{
                    background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                    color: '#FFF',
                    border: 'none',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.9'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1'
                  }}
                >
                  Управление студентами
                </button>
              </Link>
            </div>

            <div 
              className="p-6 rounded-xl"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex items-center gap-3 mb-4">
                <img src="/new-icons/sessions-icon.png" alt="" className="w-12 h-12 object-contain" style={{ mixBlendMode: 'lighten' }} />
                <h2 
                  className="text-xl font-semibold"
                  style={{ color: '#FFF' }}
                >
                  Сессии наставничества
                </h2>
              </div>
              <p 
                className="mb-4"
                style={{
                  color: 'rgba(255, 255, 255, 0.72)',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                Планирование и проведение сессий наставничества с участниками платформы.
              </p>
              <Link href="/mentor/sessions" className="w-full">
                <button
                  className="w-full px-6 py-3 rounded-lg font-medium transition-all"
                  style={{
                    background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                    color: '#FFF',
                    border: 'none',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.9'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1'
                  }}
                >
                  Управление сессиями
                </button>
              </Link>
            </div>

            <div 
              className="p-6 rounded-xl"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex items-center gap-3 mb-4">
                <img src="/new-icons/materials-icon.png" alt="" className="w-12 h-12 object-contain" style={{ mixBlendMode: 'lighten' }} />
                <h2 
                  className="text-xl font-semibold"
                  style={{ color: '#FFF' }}
                >
                  Материалы обучения
                </h2>
              </div>
              <p 
                className="mb-4"
                style={{
                  color: 'rgba(255, 255, 255, 0.72)',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                Создание и управление учебными материалами, гайдами и ресурсами для студентов.
              </p>
              <Link href="/mentor/materials" className="w-full">
                <button
                  className="w-full px-6 py-3 rounded-lg font-medium transition-all"
                  style={{
                    background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                    color: '#FFF',
                    border: 'none',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.9'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1'
                  }}
                >
                  Управление материалами
                </button>
              </Link>
            </div>

            <div 
              className="p-6 rounded-xl"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex items-center gap-3 mb-4">
                <img src="/new-icons/goals-icon.png" alt="" className="w-12 h-12 object-contain" style={{ mixBlendMode: 'lighten' }} />
                <h2 
                  className="text-xl font-semibold"
                  style={{ color: '#FFF' }}
                >
                  Цели и задачи
                </h2>
              </div>
              <p 
                className="mb-4"
                style={{
                  color: 'rgba(255, 255, 255, 0.72)',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                Постановка целей для студентов и отслеживание их выполнения.
              </p>
              <Link href="/mentor/goals" className="w-full">
                <button
                  className="w-full px-6 py-3 rounded-lg font-medium transition-all"
                  style={{
                    background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                    color: '#FFF',
                    border: 'none',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.9'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1'
                  }}
                >
                  Управление целями
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
