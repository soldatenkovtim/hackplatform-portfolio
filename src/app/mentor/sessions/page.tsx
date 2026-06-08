'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, Button, Badge } from '@/shared/ui'
import { 
  MessageSquare, 
  Calendar as CalendarIcon, 
  Clock, 
  Users, 
  ArrowLeft, 
  Plus, 
  X, 
  Check,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import Link from 'next/link'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, startOfWeek, endOfWeek, addMonths, subMonths } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface Student {
  id: string
  name: string
  username?: string
  avatar?: string
  email: string
}

interface MentoringSession {
  id: string
  studentId: string
  studentName: string
  date: string
  time: string
  duration: number // в минутах
  status: 'scheduled' | 'completed' | 'cancelled'
  description?: string
  createdAt: string
}

// Моковые данные студентов
const mockStudents: Student[] = [
  {
    id: 'student-1',
    name: 'Иван Петров',
    username: 'ivan_petrov',
    email: 'ivan@example.com',
  },
  {
    id: 'student-2',
    name: 'Мария Сидорова',
    username: 'maria_sidorova',
    email: 'maria@example.com',
  },
  {
    id: 'student-3',
    name: 'Алексей Козлов',
    username: 'alex_kozlov',
    email: 'alex@example.com',
  },
]

// Моковые данные сессий
const mockSessions: MentoringSession[] = [
  {
    id: 'session-1',
    studentId: 'student-1',
    studentName: 'Иван Петров',
    date: '2024-01-25',
    time: '14:00',
    duration: 60,
    status: 'scheduled',
    description: 'Обсуждение прогресса по хакатону',
    createdAt: '2024-01-20T10:00:00',
  },
  {
    id: 'session-2',
    studentId: 'student-2',
    studentName: 'Мария Сидорова',
    date: '2024-01-26',
    time: '16:00',
    duration: 45,
    status: 'scheduled',
    description: 'Разбор решения задачи',
    createdAt: '2024-01-21T11:00:00',
  },
]

export default function SessionsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const initialized = useRef(false)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedStudent, setSelectedStudent] = useState<string>('')
  const [selectedTime, setSelectedTime] = useState<string>('')
  const [duration, setDuration] = useState<number>(60)
  const [description, setDescription] = useState('')
  const [isCreatingSession, setIsCreatingSession] = useState(false)
  const [sessions, setSessions] = useState<MentoringSession[]>(mockSessions)
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Проверка авторизации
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
      } else {
        router.push('/')
      }
    }
  }, [status, session, router])

  if (status === 'loading' || !isAuthorized) {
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

  // Вычисляем дни месяца
  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd })

  const goToPreviousMonth = () => {
    setCurrentDate(subMonths(currentDate, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  const getDaySessions = (day: Date) => {
    const dayStr = format(day, 'yyyy-MM-dd')
    return sessions.filter(s => s.date === dayStr && s.status === 'scheduled')
  }

  const handleDayClick = (day: Date) => {
    setSelectedDate(day)
    setShowCreateModal(true)
  }

  const handleCreateSession = () => {
    if (!selectedDate || !selectedStudent || !selectedTime) {
      alert('Заполните все обязательные поля')
      return
    }

    const student = mockStudents.find(s => s.id === selectedStudent)
    if (!student) return

    const newSession: MentoringSession = {
      id: `session-${Date.now()}`,
      studentId: selectedStudent,
      studentName: student.name,
      date: format(selectedDate, 'yyyy-MM-dd'),
      time: selectedTime,
      duration,
      status: 'scheduled',
      description: description || undefined,
      createdAt: new Date().toISOString(),
    }

    setSessions(prev => [...prev, newSession])
    setShowCreateModal(false)
    setSelectedDate(null)
    setSelectedStudent('')
    setSelectedTime('')
    setDuration(60)
    setDescription('')
  }

  const availableTimeSlots = [
    '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'
  ]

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
              <Link href="/mentor/dashboard">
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
                  Back к панели
                </button>
              </Link>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src="/new-icons/sessions-icon.png" alt="" className="w-14 h-14 object-contain" style={{ mixBlendMode: 'lighten' }} />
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
                    Сессии наставничества
                  </h1>
                  <p 
                    className="text-sm"
                    style={{
                      color: 'rgba(255, 255, 255, 0.72)',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    Планирование и управление встречами со студентами
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedDate(new Date())
                  setShowCreateModal(true)
                }}
                className="px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2"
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
                <Plus className="w-4 h-4" />
                Новая сессия
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Календарь */}
            <div className="lg:col-span-2">
              <div 
                className="p-6 rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                {/* Навигация по месяцам */}
                <div className="flex items-center justify-between mb-6">
                  <button
                    onClick={goToPreviousMonth}
                    className="px-3 py-2 rounded-lg transition-colors"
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
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-semibold" style={{ color: '#FFF' }}>
                      {format(currentDate, 'MMMM yyyy', { locale: ru })}
                    </h2>
                    <button
                      onClick={goToToday}
                      className="px-3 py-2 rounded-lg transition-colors text-sm"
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
                      Сегодня
                    </button>
                  </div>
                  <button
                    onClick={goToNextMonth}
                    className="px-3 py-2 rounded-lg transition-colors"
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
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Календарная сетка */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day) => (
                    <div key={day} className="text-center text-sm font-semibold py-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                      {day}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {days.map((day, dayIdx) => {
                    const daySessions = getDaySessions(day)
                    const isCurrentMonth = isSameMonth(day, currentDate)
                    const isToday = isSameDay(day, new Date())
                    const isSelected = selectedDate && isSameDay(day, selectedDate)

                    return (
                      <button
                        key={dayIdx}
                        onClick={() => handleDayClick(day)}
                        className="min-h-[80px] p-2 border rounded-lg text-left transition-colors"
                        style={{
                          backgroundColor: !isCurrentMonth
                            ? 'rgba(255, 255, 255, 0.02)'
                            : isToday
                            ? 'rgba(168, 85, 247, 0.2)'
                            : isSelected
                            ? 'rgba(168, 85, 247, 0.15)'
                            : 'rgba(255, 255, 255, 0.05)',
                          borderColor: isToday
                            ? 'rgba(168, 85, 247, 0.5)'
                            : isSelected
                            ? 'rgba(168, 85, 247, 0.3)'
                            : 'rgba(255, 255, 255, 0.1)',
                          color: !isCurrentMonth
                            ? 'rgba(255, 255, 255, 0.3)'
                            : '#FFF',
                        }}
                        onMouseEnter={(e) => {
                          if (!isToday && !isSelected) {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isToday && !isSelected) {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                          }
                        }}
                      >
                        <div className="text-sm font-medium mb-1">
                          {format(day, 'd')}
                        </div>
                        {daySessions.length > 0 && (
                          <div className="space-y-1">
                            {daySessions.slice(0, 2).map((session) => (
                              <div
                                key={session.id}
                                className="text-xs px-1.5 py-0.5 rounded truncate"
                                style={{
                                  backgroundColor: 'rgba(168, 85, 247, 0.2)',
                                  color: '#A855F7',
                                }}
                                title={`${session.time} - ${session.studentName}`}
                              >
                                {session.time}
                              </div>
                            ))}
                            {daySessions.length > 2 && (
                              <div className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                                +{daySessions.length - 2}
                              </div>
                            )}
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Список сессий */}
              <div 
                className="mt-6 p-6 rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <h3 className="text-xl font-semibold mb-4" style={{ color: '#FFF' }}>Предстоящие сессии</h3>
                {sessions.filter(s => s.status === 'scheduled').length > 0 ? (
                  <div className="space-y-3">
                    {sessions
                      .filter(s => s.status === 'scheduled')
                      .sort((a, b) => {
                        const dateA = new Date(`${a.date}T${a.time}`)
                        const dateB = new Date(`${b.date}T${b.time}`)
                        return dateA.getTime() - dateB.getTime()
                      })
                      .map((session) => (
                        <div
                          key={session.id}
                          className="p-4 rounded-lg border transition-colors"
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            borderColor: 'rgba(255, 255, 255, 0.1)',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                          }}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <Users className="w-5 h-5" style={{ color: '#A855F7' }} />
                                <h4 className="font-semibold" style={{ color: '#FFF' }}>{session.studentName}</h4>
                                <span
                                  className="text-xs px-2 py-1 rounded-full font-medium"
                                  style={{
                                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                                    color: '#3B82F6',
                                  }}
                                >
                                  Запланировано
                                </span>
                              </div>
                              <div className="flex items-center gap-4 text-sm mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                                <div className="flex items-center gap-1">
                                  <CalendarIcon className="w-4 h-4" />
                                  <span>
                                    {format(new Date(session.date), 'd MMMM yyyy', { locale: ru })}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  <span>{session.time} ({session.duration} мин.)</span>
                                </div>
                              </div>
                              {session.description && (
                                <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{session.description}</p>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  const updatedSessions = sessions.map(s =>
                                    s.id === session.id ? { ...s, status: 'completed' as const } : s
                                  )
                                  setSessions(updatedSessions)
                                }}
                                className="px-3 py-2 rounded-lg transition-colors"
                                style={{
                                  backgroundColor: 'rgba(16, 185, 129, 0.2)',
                                  color: '#10B981',
                                  border: '1px solid rgba(16, 185, 129, 0.3)',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.3)'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.2)'
                                }}
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  const updatedSessions = sessions.map(s =>
                                    s.id === session.id ? { ...s, status: 'cancelled' as const } : s
                                  )
                                  setSessions(updatedSessions)
                                }}
                                className="px-3 py-2 rounded-lg transition-colors"
                                style={{
                                  backgroundColor: 'rgba(239, 68, 68, 0.2)',
                                  color: '#EF4444',
                                  border: '1px solid rgba(239, 68, 68, 0.3)',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.3)'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)'
                                }}
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-8" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                    <CalendarIcon className="w-12 h-12 mx-auto mb-3" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                    <p className="text-sm">Нет запланированных сессий</p>
                    <p className="text-xs mt-1">Создайте новую сессию, нажав на кнопку выше</p>
                  </div>
                )}
              </div>
            </div>

            {/* Боковая панель - статистика */}
            <div className="space-y-6">
              <div 
                className="p-6 rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <h3 className="text-lg font-semibold mb-4" style={{ color: '#FFF' }}>Статистика</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Запланировано</p>
                    <p className="text-2xl font-bold" style={{ color: '#3B82F6' }}>
                      {sessions.filter(s => s.status === 'scheduled').length}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Завершено</p>
                    <p className="text-2xl font-bold" style={{ color: '#10B981' }}>
                      {sessions.filter(s => s.status === 'completed').length}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Отменено</p>
                    <p className="text-2xl font-bold" style={{ color: '#EF4444' }}>
                      {sessions.filter(s => s.status === 'cancelled').length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Модальное окно создания сессии */}
          {showCreateModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
              style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setShowCreateModal(false)
                }
              }}
            >
              <div 
                className="w-full max-w-md rounded-xl"
                style={{
                  backgroundColor: 'rgba(13, 5, 18, 0.95)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold" style={{ color: '#FFF' }}>Новая сессия</h3>
                    <button
                      onClick={() => setShowCreateModal(false)}
                      className="p-2 rounded-lg transition-colors"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        color: '#FFF',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                      }}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {/* Выбор студента */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Студент *
                      </label>
                      <select
                        value={selectedStudent}
                        onChange={(e) => setSelectedStudent(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#FFF',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                        }}
                      >
                        <option value="" style={{ backgroundColor: '#0D0512', color: '#FFF' }}>Выберите студента</option>
                        {mockStudents.map((student) => (
                          <option key={student.id} value={student.id} style={{ backgroundColor: '#0D0512', color: '#FFF' }}>
                            {student.name} {student.username && `(@${student.username})`}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Выбор даты */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Дата *
                      </label>
                      <input
                        type="date"
                        value={selectedDate ? format(selectedDate, 'yyyy-MM-dd') : ''}
                        onChange={(e) => {
                          if (e.target.value) {
                            setSelectedDate(new Date(e.target.value))
                          }
                        }}
                        min={format(new Date(), 'yyyy-MM-dd')}
                        className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#FFF',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                        }}
                      />
                    </div>

                    {/* Выбор времени */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Время *
                      </label>
                      <select
                        value={selectedTime}
                        onChange={(e) => setSelectedTime(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#FFF',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                        }}
                      >
                        <option value="" style={{ backgroundColor: '#0D0512', color: '#FFF' }}>Выберите время</option>
                        {availableTimeSlots.map((time) => (
                          <option key={time} value={time} style={{ backgroundColor: '#0D0512', color: '#FFF' }}>
                            {time}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Длительность */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Длительность (минуты)
                      </label>
                      <select
                        value={duration}
                        onChange={(e) => setDuration(Number(e.target.value))}
                        className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#FFF',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                        }}
                      >
                        <option value={30} style={{ backgroundColor: '#0D0512', color: '#FFF' }}>30 минут</option>
                        <option value={45} style={{ backgroundColor: '#0D0512', color: '#FFF' }}>45 минут</option>
                        <option value={60} style={{ backgroundColor: '#0D0512', color: '#FFF' }}>1 час</option>
                        <option value={90} style={{ backgroundColor: '#0D0512', color: '#FFF' }}>1.5 часа</option>
                        <option value={120} style={{ backgroundColor: '#0D0512', color: '#FFF' }}>2 часа</option>
                      </select>
                    </div>

                    {/* Описание */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Описание (необязательно)
                      </label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Тема встречи, вопросы для обсуждения..."
                        rows={3}
                        className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2 resize-none"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#FFF',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                        }}
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        onClick={handleCreateSession}
                        disabled={!selectedDate || !selectedStudent || !selectedTime}
                        className="flex-1 px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                          background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                          color: '#FFF',
                          border: 'none',
                        }}
                        onMouseEnter={(e) => {
                          if (!e.currentTarget.disabled) {
                            e.currentTarget.style.opacity = '0.9'
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.opacity = '1'
                        }}
                      >
                        <Check className="w-4 h-4" />
                        Создать сессию
                      </button>
                      <button
                        onClick={() => setShowCreateModal(false)}
                        className="px-6 py-3 rounded-lg font-medium transition-all"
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
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
