'use client'

import { useState } from 'react'
import { Card, Button, Badge } from '@/shared/ui'
import { X, Users, MessageSquare, Trophy, TrendingUp, Clock, Send, Search } from 'lucide-react'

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

interface StudentsManagementModalProps {
  isOpen: boolean
  onClose: () => void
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

export function StudentsManagementModal({ isOpen, onClose }: StudentsManagementModalProps) {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [messageText, setMessageText] = useState('')
  const [messages, setMessages] = useState<Record<string, Array<{
    id: string
    text: string
    sender: 'mentor' | 'student'
    timestamp: string
  }>>>({})

  if (!isOpen) return null

  const filteredStudents = mockStudents.filter(student =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleSendMessage = (studentId: string) => {
    if (!messageText.trim()) return

    const newMessage = {
      id: `msg-${Date.now()}`,
      text: messageText,
      sender: 'mentor' as const,
      timestamp: new Date().toISOString(),
    }

    setMessages(prev => ({
      ...prev,
      [studentId]: [...(prev[studentId] || []), newMessage],
    }))

    setMessageText('')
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <Card
        className="w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Заголовок */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-purple-600" />
            <h2 className="text-2xl font-bold text-gray-900">Управление студентами</h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Контент */}
        <div className="flex-1 overflow-hidden flex">
          {/* Левая панель - список студентов */}
          <div className="w-1/3 border-r border-gray-200 flex flex-col">
            {/* Search */}
            <div className="p-4 border-b border-gray-200">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search студентов..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            {/* Список студентов */}
            <div className="flex-1 overflow-y-auto">
              {filteredStudents.map((student) => (
                <div
                  key={student.id}
                  onClick={() => setSelectedStudent(student)}
                  className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                    selectedStudent?.id === student.id ? 'bg-purple-50 border-purple-200' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                      {student.avatar ? (
                        <img
                          src={student.avatar}
                          alt={student.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-purple-600 font-semibold">
                          {student.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{student.name}</p>
                      {student.username && (
                        <p className="text-sm text-gray-500 truncate">@{student.username}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-600 mt-2">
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

          {/* Правая панель - детали студента */}
          <div className="flex-1 flex flex-col min-h-0">
            {selectedStudent ? (
              <>
                {/* Информация о студенте */}
                <div className="flex-shrink-0 p-6 border-b border-gray-200">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                      {selectedStudent.avatar ? (
                        <img
                          src={selectedStudent.avatar}
                          alt={selectedStudent.name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-purple-600 font-bold text-xl">
                          {selectedStudent.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{selectedStudent.name}</h3>
                      {selectedStudent.username && (
                        <p className="text-sm text-gray-500">@{selectedStudent.username}</p>
                      )}
                      <p className="text-sm text-gray-600">{selectedStudent.email}</p>
                    </div>
                  </div>

                  {/* Прогресс на хакатонах */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Участий</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {selectedStudent.progress.hackathonsParticipated}
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Побед</p>
                      <p className="text-2xl font-bold text-green-600">
                        {selectedStudent.progress.hackathonsWon}
                      </p>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Ранг</p>
                      <p className="text-2xl font-bold text-purple-600">
                        #{selectedStudent.progress.currentRank}
                      </p>
                    </div>
                    <div className="p-3 bg-yellow-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Баллы</p>
                      <p className="text-2xl font-bold text-yellow-600">
                        {selectedStudent.progress.totalScore}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Последние обновления */}
                <div className="flex-1 min-h-0 overflow-y-auto p-6 border-b border-gray-200 bg-white">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      Последние обновления
                    </h4>
                    <span className="text-xs text-gray-500">
                      {selectedStudent.recentUpdates.length} обновлений
                    </span>
                  </div>
                  {selectedStudent.recentUpdates.length > 0 ? (
                    <div className="space-y-3">
                      {selectedStudent.recentUpdates.map((update) => (
                        <div
                          key={update.id}
                          className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge
                                variant={
                                  update.type === 'achievement'
                                    ? 'primary'
                                    : update.type === 'submission'
                                    ? 'success'
                                    : 'secondary'
                                }
                                className="text-xs"
                              >
                                {update.type === 'achievement'
                                  ? 'Достижение'
                                  : update.type === 'submission'
                                  ? 'Решение'
                                  : 'Прогресс'}
                              </Badge>
                              <span className="text-sm font-semibold text-gray-900">
                                {update.title}
                              </span>
                            </div>
                            <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                              {formatTime(update.timestamp)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{update.description}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <p className="text-sm">Нет обновлений</p>
                    </div>
                  )}
                </div>

                {/* Чат */}
                <div className="flex-shrink-0 p-6 border-t border-gray-200 flex flex-col" style={{ height: '300px' }}>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Чат с {selectedStudent.name}
                  </h4>
                  <div className="flex-1 overflow-y-auto mb-4 space-y-3">
                    {messages[selectedStudent.id]?.length > 0 ? (
                      messages[selectedStudent.id].map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex ${msg.sender === 'mentor' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[70%] p-3 rounded-lg ${
                              msg.sender === 'mentor'
                                ? 'bg-purple-600 text-white'
                                : 'bg-gray-100 text-gray-900'
                            }`}
                          >
                            <p className="text-sm">{msg.text}</p>
                            <p
                              className={`text-xs mt-1 ${
                                msg.sender === 'mentor' ? 'text-purple-200' : 'text-gray-500'
                              }`}
                            >
                              {formatTime(msg.timestamp)}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500 text-center py-8">
                        Начните общение со студентом
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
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
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <Button
                      variant="primary"
                      onClick={() => handleSendMessage(selectedStudent.id)}
                      disabled={!messageText.trim()}
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                <p>Выберите студента из списка</p>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
