'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, Button, Badge } from '@/shared/ui'
import { X, Users, MessageSquare, Trophy, TrendingUp, Clock, Send, Search, ArrowLeft, Paperclip, FileText } from 'lucide-react'
import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface Student {
  id: string
  name: string
  username?: string
  avatar?: string
  email: string
  progress: {
    hackathonsParticipated: number
    hackathonsWon: number
    currentRank: number
    totalScore: number
    lastActivity: string
  }
  recentUpdates: Array<{
    id: string
    type: 'submission' | 'achievement' | 'progress'
    title: string
    description: string
    timestamp: string
  }>
}

// Моковые данные студентов
const mockStudents: Student[] = [
  {
    id: 'student-1',
    name: 'Иван Петров',
    username: 'ivan_petrov',
    email: 'ivan@example.com',
    progress: {
      hackathonsParticipated: 5,
      hackathonsWon: 1,
      currentRank: 12,
      totalScore: 2450,
      lastActivity: '2024-01-20T10:30:00',
    },
    recentUpdates: [
      {
        id: 'update-1',
        type: 'submission',
        title: 'Отправил решение',
        description: 'Отправил решение для хакатона "Предсказание цен на недвижимость". Результат: 0.85 точности',
        timestamp: '2024-01-20T10:30:00',
      },
      {
        id: 'update-2',
        type: 'progress',
        title: 'Улучшил результат',
        description: 'Улучшил точность модели на 5%. Новый результат: 0.90',
        timestamp: '2024-01-19T15:20:00',
      },
      {
        id: 'update-3',
        type: 'achievement',
        title: 'Получен бейдж',
        description: 'Получен бейдж "Первая победа" за победу в хакатоне',
        timestamp: '2024-01-18T12:00:00',
      },
      {
        id: 'update-4',
        type: 'submission',
        title: 'Отправил решение',
        description: 'Отправил новую версию решения для хакатона "Анализ клиентского поведения"',
        timestamp: '2024-01-17T14:30:00',
      },
    ],
  },
  {
    id: 'student-2',
    name: 'Мария Сидорова',
    username: 'maria_sidorova',
    email: 'maria@example.com',
    progress: {
      hackathonsParticipated: 8,
      hackathonsWon: 2,
      currentRank: 5,
      totalScore: 3800,
      lastActivity: '2024-01-20T09:15:00',
    },
    recentUpdates: [
      {
        id: 'update-3',
        type: 'achievement',
        title: 'Получен бейдж',
        description: 'Получен бейдж "Первая победа" за победу в хакатоне "Анализ клиентского поведения"',
        timestamp: '2024-01-20T09:15:00',
      },
      {
        id: 'update-4',
        type: 'submission',
        title: 'Отправил решение',
        description: 'Отправил решение для хакатона "Анализ клиентского поведения". Результат: 0.92 точности',
        timestamp: '2024-01-19T18:45:00',
      },
      {
        id: 'update-5',
        type: 'progress',
        title: 'Новый рекорд',
        description: 'Установил новый личный рекорд по точности: 0.95',
        timestamp: '2024-01-19T10:00:00',
      },
      {
        id: 'update-6',
        type: 'submission',
        title: 'Отправил решение',
        description: 'Отправил финальное решение для хакатона "Классификация изображений"',
        timestamp: '2024-01-18T16:20:00',
      },
    ],
  },
  {
    id: 'student-3',
    name: 'Алексей Козлов',
    username: 'alex_kozlov',
    email: 'alex@example.com',
    progress: {
      hackathonsParticipated: 3,
      hackathonsWon: 0,
      currentRank: 45,
      totalScore: 1200,
      lastActivity: '2024-01-19T14:00:00',
    },
    recentUpdates: [
      {
        id: 'update-5',
        type: 'progress',
        title: 'Новый рекорд',
        description: 'Установил новый личный рекорд по точности: 0.88. Улучшение на 3%',
        timestamp: '2024-01-19T14:00:00',
      },
      {
        id: 'update-6',
        type: 'submission',
        title: 'Отправил решение',
        description: 'Отправил решение для хакатона "Предсказание цен на недвижимость"',
        timestamp: '2024-01-18T11:30:00',
      },
      {
        id: 'update-7',
        type: 'achievement',
        title: 'Достижение',
        description: 'Участвовал в 3 хакатонах подряд',
        timestamp: '2024-01-17T09:00:00',
      },
    ],
  },
]

export default function StudentsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [messageText, setMessageText] = useState('')
  const [attachedFiles, setAttachedFiles] = useState<File[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [messages, setMessages] = useState<Record<string, Array<{
    id: string
    text: string
    sender: 'mentor' | 'student'
    timestamp: string
    files?: Array<{
      id: string
      name: string
      size: number
      url: string
    }>
  }>>>({})
  const [isAuthorized, setIsAuthorized] = useState(false)
  const initialized = useRef(false)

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

  const filteredStudents = mockStudents.filter(student =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleSendMessage = (studentId: string) => {
    if (!messageText.trim() && attachedFiles.length === 0) return

    const files = attachedFiles.map((file, index) => ({
      id: `file-${Date.now()}-${index}`,
      name: file.name,
      size: file.size,
      url: URL.createObjectURL(file), // В реальном приложении файл должен быть загружен на сервер
    }))

    const newMessage = {
      id: `msg-${Date.now()}`,
      text: messageText || '(файлы)',
      sender: 'mentor' as const,
      timestamp: new Date().toISOString(),
      files: files.length > 0 ? files : undefined,
    }

    setMessages(prev => ({
      ...prev,
      [studentId]: [...(prev[studentId] || []), newMessage],
    }))

    setMessageText('')
    setAttachedFiles([])
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(hours / 24)

    if (days > 0) return `${days} дн. назад`
    if (hours > 0) return `${hours} ч. назад`
    return 'Только что'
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
            <div className="flex items-center gap-3 mb-4">
              <img src="/new-icons/students-icon.png" alt="" className="w-14 h-14 object-contain" style={{ mixBlendMode: 'lighten' }} />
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
                  Управление студентами
                </h1>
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
              Просмотр списка студентов, отслеживание их прогресса и помощь в обучении
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Левая панель - список студентов */}
            <div className="lg:col-span-1">
              <div 
                className="sticky top-4 rounded-xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                {/* Search */}
                <div className="p-4 border-b" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                    <input
                      type="text"
                      placeholder="Search студентов..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2"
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
                </div>

                {/* Список студентов */}
                <div className="max-h-[calc(100vh-250px)] overflow-y-auto">
                  {filteredStudents.map((student) => (
                    <div
                      key={student.id}
                      onClick={() => setSelectedStudent(student)}
                      className="p-4 border-b cursor-pointer transition-colors"
                      style={{
                        borderColor: selectedStudent?.id === student.id 
                          ? 'rgba(168, 85, 247, 0.3)' 
                          : 'rgba(255, 255, 255, 0.1)',
                        backgroundColor: selectedStudent?.id === student.id 
                          ? 'rgba(168, 85, 247, 0.1)' 
                          : 'transparent',
                      }}
                      onMouseEnter={(e) => {
                        if (selectedStudent?.id !== student.id) {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (selectedStudent?.id !== student.id) {
                          e.currentTarget.style.backgroundColor = 'transparent'
                        }
                      }}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: 'rgba(168, 85, 247, 0.2)' }}
                        >
                          {student.avatar ? (
                            <img
                              src={student.avatar}
                              alt={student.name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <span className="font-semibold" style={{ color: '#A855F7' }}>
                              {student.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold truncate" style={{ color: '#FFF' }}>{student.name}</p>
                          {student.username && (
                            <p className="text-sm truncate" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>@{student.username}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs mt-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                        <div className="flex items-center gap-1">
                          <Trophy className="w-3 h-3" />
                          <span>Ранг: {student.progress.currentRank}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          <span>{student.progress.totalScore} баллов</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Правая панель - детали студента */}
            <div className="lg:col-span-2">
              {selectedStudent ? (
                <div className="space-y-6">
                  {/* Информация о студенте */}
                  <div 
                    className="p-6 rounded-xl"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    <div className="flex items-center gap-4 mb-6">
                      <div 
                        className="w-20 h-20 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: 'rgba(168, 85, 247, 0.2)' }}
                      >
                        {selectedStudent.avatar ? (
                          <img
                            src={selectedStudent.avatar}
                            alt={selectedStudent.name}
                            className="w-20 h-20 rounded-full object-cover"
                          />
                        ) : (
                          <span className="font-bold text-2xl" style={{ color: '#A855F7' }}>
                            {selectedStudent.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold" style={{ color: '#FFF' }}>{selectedStudent.name}</h2>
                        {selectedStudent.username && (
                          <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>@{selectedStudent.username}</p>
                        )}
                        <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{selectedStudent.email}</p>
                      </div>
                    </div>

                    {/* Прогресс на хакатонах */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div 
                        className="p-4 rounded-lg"
                        style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
                      >
                        <p className="text-xs mb-1" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Участий</p>
                        <p className="text-3xl font-bold" style={{ color: '#3B82F6' }}>
                          {selectedStudent.progress.hackathonsParticipated}
                        </p>
                      </div>
                      <div 
                        className="p-4 rounded-lg"
                        style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}
                      >
                        <p className="text-xs mb-1" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Побед</p>
                        <p className="text-3xl font-bold" style={{ color: '#10B981' }}>
                          {selectedStudent.progress.hackathonsWon}
                        </p>
                      </div>
                      <div 
                        className="p-4 rounded-lg"
                        style={{ backgroundColor: 'rgba(168, 85, 247, 0.1)' }}
                      >
                        <p className="text-xs mb-1" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Ранг</p>
                        <p className="text-3xl font-bold" style={{ color: '#A855F7' }}>
                          #{selectedStudent.progress.currentRank}
                        </p>
                      </div>
                      <div 
                        className="p-4 rounded-lg"
                        style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}
                      >
                        <p className="text-xs mb-1" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Баллы</p>
                        <p className="text-3xl font-bold" style={{ color: '#F59E0B' }}>
                          {selectedStudent.progress.totalScore}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Последние обновления */}
                  <div 
                    className="p-6 rounded-xl"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-semibold flex items-center gap-2" style={{ color: '#FFF' }}>
                        <Clock className="w-6 h-6" />
                        Последние обновления
                      </h3>
                      <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                        {selectedStudent.recentUpdates.length} обновлений
                      </span>
                    </div>
                    {selectedStudent.recentUpdates.length > 0 ? (
                      <div className="space-y-4">
                        {selectedStudent.recentUpdates.map((update) => (
                          <div
                            key={update.id}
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
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  className="text-xs px-2 py-1 rounded-full font-medium"
                                  style={{
                                    backgroundColor: update.type === 'achievement'
                                      ? 'rgba(168, 85, 247, 0.2)'
                                      : update.type === 'submission'
                                      ? 'rgba(16, 185, 129, 0.2)'
                                      : 'rgba(255, 255, 255, 0.1)',
                                    color: update.type === 'achievement'
                                      ? '#A855F7'
                                      : update.type === 'submission'
                                      ? '#10B981'
                                      : 'rgba(255, 255, 255, 0.72)',
                                  }}
                                >
                                  {update.type === 'achievement'
                                    ? 'Достижение'
                                    : update.type === 'submission'
                                    ? 'Решение'
                                    : 'Прогресс'}
                                </span>
                                <span className="text-base font-semibold" style={{ color: '#FFF' }}>
                                  {update.title}
                                </span>
                              </div>
                              <span className="text-xs whitespace-nowrap ml-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                                {formatTime(update.timestamp)}
                              </span>
                            </div>
                            <p className="text-sm mt-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{update.description}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                        <p className="text-sm">Нет обновлений</p>
                      </div>
                    )}
                  </div>

                  {/* Чат */}
                  <div 
                    className="p-6 rounded-xl"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    <h3 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: '#FFF' }}>
                      <MessageSquare className="w-6 h-6" />
                      Чат с {selectedStudent.name}
                    </h3>
                    <div className="border rounded-lg flex flex-col" style={{ height: '400px', borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                      <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                        {messages[selectedStudent.id]?.length > 0 ? (
                          messages[selectedStudent.id].map((msg) => (
                            <div
                              key={msg.id}
                              className={`flex ${msg.sender === 'mentor' ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className="max-w-[70%] p-3 rounded-lg"
                                style={{
                                  backgroundColor: msg.sender === 'mentor'
                                    ? 'rgba(168, 85, 247, 0.3)'
                                    : 'rgba(255, 255, 255, 0.1)',
                                  color: '#FFF',
                                  border: msg.sender === 'mentor' ? 'none' : '1px solid rgba(255, 255, 255, 0.1)',
                                }}
                              >
                                <p className="text-sm">{msg.text}</p>
                                {msg.files && msg.files.length > 0 && (
                                  <div className="mt-2 space-y-1">
                                    {msg.files.map((file) => (
                                      <a
                                        key={file.id}
                                        href={file.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 p-2 rounded text-sm transition-colors"
                                        style={{
                                          backgroundColor: msg.sender === 'mentor'
                                            ? 'rgba(255, 255, 255, 0.2)'
                                            : 'rgba(255, 255, 255, 0.05)',
                                          color: '#FFF',
                                        }}
                                        onMouseEnter={(e) => {
                                          e.currentTarget.style.backgroundColor = msg.sender === 'mentor'
                                            ? 'rgba(255, 255, 255, 0.3)'
                                            : 'rgba(255, 255, 255, 0.1)'
                                        }}
                                        onMouseLeave={(e) => {
                                          e.currentTarget.style.backgroundColor = msg.sender === 'mentor'
                                            ? 'rgba(255, 255, 255, 0.2)'
                                            : 'rgba(255, 255, 255, 0.05)'
                                        }}
                                      >
                                        <FileText className="w-4 h-4" />
                                        <span className="truncate">{file.name}</span>
                                        <span className="text-xs opacity-75">
                                          ({(file.size / 1024).toFixed(1)} KB)
                                        </span>
                                      </a>
                                    ))}
                                  </div>
                                )}
                                <p
                                  className="text-xs mt-1"
                                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                                >
                                  {formatTime(msg.timestamp)}
                                </p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="flex items-center justify-center h-full" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                            <p className="text-sm">Начните общение со студентом</p>
                          </div>
                        )}
                      </div>
                      <div className="p-4 border-t rounded-b-lg" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
                        {/* Прикрепленные файлы */}
                        {attachedFiles.length > 0 && (
                          <div className="mb-3 flex flex-wrap gap-2">
                            {attachedFiles.map((file, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm"
                                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
                              >
                                <FileText className="w-4 h-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                                <span className="truncate max-w-[150px]" style={{ color: '#FFF' }}>{file.name}</span>
                                <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                                  ({(file.size / 1024).toFixed(1)} KB)
                                </span>
                                <button
                                  onClick={() => {
                                    setAttachedFiles(prev => prev.filter((_, i) => i !== index))
                                  }}
                                  className="ml-1 p-0.5 rounded transition-colors"
                                  style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent'
                                  }}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-2">
                          <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files) {
                                const newFiles = Array.from(e.target.files)
                                setAttachedFiles(prev => [...prev, ...newFiles])
                              }
                            }}
                          />
                          <button
                            onClick={() => fileInputRef.current?.click()}
                            className="px-3 py-2 rounded-lg transition-colors flex items-center gap-2"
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
                            <Paperclip className="w-4 h-4" />
                          </button>
                          <input
                            type="text"
                            value={messageText}
                            onChange={(e) => setMessageText(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                handleSendMessage(selectedStudent.id)
                              }
                            }}
                            placeholder="Введите сообщение..."
                            className="flex-1 px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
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
                          <button
                            onClick={() => handleSendMessage(selectedStudent.id)}
                            disabled={!messageText.trim() && attachedFiles.length === 0}
                            className="px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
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
                            <Send className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
              </div>
              ) : (
                <div 
                  className="p-12 text-center rounded-xl"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <Users className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                  <p className="text-lg" style={{ color: '#FFF' }}>Выберите студента из списка</p>
                  <p className="text-sm mt-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Выберите студента слева, чтобы просмотреть его детали и обновления</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
