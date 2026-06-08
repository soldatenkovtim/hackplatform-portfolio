'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, Button, Badge, Input } from '@/shared/ui'
import { 
  Target, 
  ArrowLeft, 
  Plus, 
  X, 
  Calendar, 
  User, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Search,
  Edit,
  Trash2,
  Filter
} from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface Goal {
  id: string
  studentId: string
  studentUsername: string
  studentName: string
  title: string
  description: string
  deadline: string
  status: 'pending' | 'in_progress' | 'completed' | 'overdue'
  createdAt: string
  completedAt?: string
}

// Моковые данные студентов для поиска
const mockStudentsForSearch = [
  { id: 'student-1', username: 'ivan_petrov', name: 'Иван Петров', email: 'ivan@example.com' },
  { id: 'student-2', username: 'maria_sidorova', name: 'Мария Сидорова', email: 'maria@example.com' },
  { id: 'student-3', username: 'alex_ivanov', name: 'Алексей Иванов', email: 'alex@example.com' },
  { id: 'student-4', username: 'anna_kuznetsova', name: 'Анна Кузнецова', email: 'anna@example.com' },
  { id: 'student-5', username: 'dmitry_smirnov', name: 'Дмитрий Смирнов', email: 'dmitry@example.com' },
]

export default function GoalsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const initialized = useRef(false)
  const [goals, setGoals] = useState<Goal[]>([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null)
  const [searchUsername, setSearchUsername] = useState('')
  const [searchResults, setSearchResults] = useState<typeof mockStudentsForSearch>([])
  const [selectedStudent, setSelectedStudent] = useState<typeof mockStudentsForSearch[0] | null>(null)
  const [goalTitle, setGoalTitle] = useState('')
  const [goalDescription, setGoalDescription] = useState('')
  const [goalDeadline, setGoalDeadline] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'in_progress' | 'completed' | 'overdue'>('all')
  const [filterStudent, setFilterStudent] = useState<string>('all')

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

  // Search студента по username
  const handleSearchStudent = useCallback((username: string) => {
    setSearchUsername(username)
    if (username.trim().length < 2) {
      setSearchResults([])
      return
    }
    
    const results = mockStudentsForSearch.filter(
      student => student.username.toLowerCase().includes(username.toLowerCase()) ||
                 student.name.toLowerCase().includes(username.toLowerCase())
    )
    setSearchResults(results)
  }, [])

  // Выбор студента
  const handleSelectStudent = (student: typeof mockStudentsForSearch[0]) => {
    setSelectedStudent(student)
    setSearchUsername(student.username)
    setSearchResults([])
  }

  // Определение статуса цели
  const getGoalStatus = (goal: Goal): Goal['status'] => {
    // Если уже выполнено или просрочено, возвращаем как есть
    if (goal.status === 'completed' || goal.status === 'overdue') {
      return goal.status
    }
    
    // Проверяем, не просрочена ли цель
    const now = new Date()
    const deadline = new Date(goal.deadline)
    
    if (deadline < now) {
      return 'overdue'
    }
    
    return goal.status
  }

  // Обновление статусов целей
  useEffect(() => {
    const interval = setInterval(() => {
      setGoals(prev => prev.map(goal => {
        const status = getGoalStatus(goal)
        if (status !== goal.status) {
          return { ...goal, status }
        }
        return goal
      }))
    }, 60000) // Проверка каждую минуту

    return () => clearInterval(interval)
  }, [])

  // Создание цели
  const handleCreateGoal = () => {
    if (!selectedStudent || !goalTitle.trim() || !goalDeadline) {
      alert('Заполните все обязательные поля')
      return
    }

    const newGoal: Goal = {
      id: `goal-${Date.now()}`,
      studentId: selectedStudent.id,
      studentUsername: selectedStudent.username,
      studentName: selectedStudent.name,
      title: goalTitle.trim(),
      description: goalDescription.trim(),
      deadline: goalDeadline,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }

    setGoals(prev => [...prev, newGoal])
    handleResetForm()
    setShowCreateModal(false)
  }

  // Редактирование цели
  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal)
    setSelectedStudent({
      id: goal.studentId,
      username: goal.studentUsername,
      name: goal.studentName,
      email: '',
    })
    setGoalTitle(goal.title)
    setGoalDescription(goal.description)
    setGoalDeadline(goal.deadline.split('T')[0])
    setShowEditModal(true)
  }

  // Сохранение изменений
  const handleSaveEdit = () => {
    if (!editingGoal || !selectedStudent || !goalTitle.trim() || !goalDeadline) {
      alert('Заполните все обязательные поля')
      return
    }

    setGoals(prev => prev.map(goal => 
      goal.id === editingGoal.id
        ? {
            ...goal,
            studentId: selectedStudent.id,
            studentUsername: selectedStudent.username,
            studentName: selectedStudent.name,
            title: goalTitle.trim(),
            description: goalDescription.trim(),
            deadline: goalDeadline,
          }
        : goal
    ))
    handleResetForm()
    setShowEditModal(false)
    setEditingGoal(null)
  }

  // Удаление цели
  const handleDeleteGoal = (id: string) => {
    if (confirm('Вы уверены, что хотите удалить эту цель?')) {
      setGoals(prev => prev.filter(goal => goal.id !== id))
    }
  }

  // Изменение статуса цели
  const handleChangeStatus = (id: string, newStatus: Goal['status']) => {
    setGoals(prev => prev.map(goal => 
      goal.id === id
        ? {
            ...goal,
            status: newStatus,
            completedAt: newStatus === 'completed' ? new Date().toISOString() : undefined,
          }
        : goal
    ))
  }

  // Сброс формы
  const handleResetForm = () => {
    setSelectedStudent(null)
    setSearchUsername('')
    setGoalTitle('')
    setGoalDescription('')
    setGoalDeadline('')
    setSearchResults([])
  }

  // Filterация целей
  const filteredGoals = goals.filter(goal => {
    const statusMatch = filterStatus === 'all' || getGoalStatus(goal) === filterStatus
    const studentMatch = filterStudent === 'all' || goal.studentId === filterStudent
    return statusMatch && studentMatch
  })

  // Получение уникальных студентов из целей
  const uniqueStudents = Array.from(
    new Map(goals.map(goal => [goal.studentId, { id: goal.studentId, username: goal.studentUsername, name: goal.studentName }])).values()
  )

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

  const getStatusBadge = (status: Goal['status']) => {
    const configs = {
      pending: { 
        label: 'Ожидает', 
        style: { backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.72)' }, 
        icon: Clock 
      },
      in_progress: { 
        label: 'В процессе', 
        style: { backgroundColor: 'rgba(59, 130, 246, 0.2)', color: '#3B82F6' }, 
        icon: AlertCircle 
      },
      completed: { 
        label: 'Выполнено', 
        style: { backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#10B981' }, 
        icon: CheckCircle 
      },
      overdue: { 
        label: 'Просрочено', 
        style: { backgroundColor: 'rgba(239, 68, 68, 0.2)', color: '#EF4444' }, 
        icon: AlertCircle 
      },
    }
    const config = configs[status]
    const Icon = config.icon
    return (
      <span className="text-xs flex items-center gap-1 px-2 py-1 rounded-full font-medium" style={config.style}>
        <Icon className="w-3 h-3" />
        {config.label}
      </span>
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
                <img src="/new-icons/goals-icon.png" alt="" className="w-14 h-14 object-contain" style={{ mixBlendMode: 'lighten' }} />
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
                    Цели и задачи
                  </h1>
                  <p 
                    className="text-sm"
                    style={{
                      color: 'rgba(255, 255, 255, 0.72)',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    Постановка целей для студентов и отслеживание их выполнения
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  handleResetForm()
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
                Новая цель
              </button>
            </div>
          </div>

          {/* Filterы */}
          {goals.length > 0 && (
            <div 
              className="p-4 mb-6 rounded-xl"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                  <span className="text-sm font-medium" style={{ color: '#FFF' }}>Filterы:</span>
                </div>
                <div>
                  <label className="text-sm mr-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Статус:</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
                    className="px-3 py-1.5 rounded-lg text-sm focus:outline-none focus:ring-2"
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
                    <option value="all" style={{ backgroundColor: '#0D0512', color: '#FFF' }}>Все</option>
                    <option value="pending" style={{ backgroundColor: '#0D0512', color: '#FFF' }}>Ожидает</option>
                    <option value="in_progress" style={{ backgroundColor: '#0D0512', color: '#FFF' }}>В процессе</option>
                    <option value="completed" style={{ backgroundColor: '#0D0512', color: '#FFF' }}>Выполнено</option>
                    <option value="overdue" style={{ backgroundColor: '#0D0512', color: '#FFF' }}>Просрочено</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm mr-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Студент:</label>
                  <select
                    value={filterStudent}
                    onChange={(e) => setFilterStudent(e.target.value)}
                    className="px-3 py-1.5 rounded-lg text-sm focus:outline-none focus:ring-2"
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
                    <option value="all" style={{ backgroundColor: '#0D0512', color: '#FFF' }}>Все студенты</option>
                    {uniqueStudents.map(student => (
                      <option key={student.id} value={student.id} style={{ backgroundColor: '#0D0512', color: '#FFF' }}>
                        {student.name} (@{student.username})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Список целей */}
          {filteredGoals.length > 0 ? (
            <div className="space-y-4">
              {filteredGoals.map((goal) => {
                const status = getGoalStatus(goal)
                const deadline = new Date(goal.deadline)
                const isOverdue = status === 'overdue'
                
                return (
                  <div 
                    key={goal.id} 
                    className="p-6 rounded-xl"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-semibold" style={{ color: '#FFF' }}>{goal.title}</h3>
                          {getStatusBadge(status)}
                        </div>
                        <div className="flex items-center gap-4 text-sm mb-3" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            <span className="font-medium">{goal.studentName}</span>
                            <span style={{ color: 'rgba(255, 255, 255, 0.5)' }}>(@{goal.studentUsername})</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>Дедлайн: {format(deadline, 'dd MMMM yyyy', { locale: ru })}</span>
                            {isOverdue && (
                              <span className="font-medium ml-2" style={{ color: '#EF4444' }}>
                                (Просрочено на {Math.ceil((Date.now() - deadline.getTime()) / (1000 * 60 * 60 * 24))} дн.)
                              </span>
                            )}
                          </div>
                        </div>
                        {goal.description && (
                          <p className="mb-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{goal.description}</p>
                        )}
                        <div className="flex items-center gap-2">
                          <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                            Создано: {format(new Date(goal.createdAt), 'dd MMM yyyy', { locale: ru })}
                          </span>
                          {goal.completedAt && (
                            <span className="text-xs" style={{ color: '#10B981' }}>
                              Выполнено: {format(new Date(goal.completedAt), 'dd MMM yyyy', { locale: ru })}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        {status !== 'completed' && (
                          <select
                            value={goal.status}
                            onChange={(e) => handleChangeStatus(goal.id, e.target.value as Goal['status'])}
                            className="px-3 py-1.5 rounded-lg text-sm focus:outline-none focus:ring-2"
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
                            <option value="pending" style={{ backgroundColor: '#0D0512', color: '#FFF' }}>Ожидает</option>
                            <option value="in_progress" style={{ backgroundColor: '#0D0512', color: '#FFF' }}>В процессе</option>
                            <option value="completed" style={{ backgroundColor: '#0D0512', color: '#FFF' }}>Выполнено</option>
                          </select>
                        )}
                        <button
                          onClick={() => handleEditGoal(goal)}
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
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteGoal(goal.id)}
                          className="p-2 rounded-lg transition-colors"
                          style={{ color: '#EF4444' }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent'
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div 
              className="p-12 text-center rounded-xl"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <Target className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
              <p className="text-lg mb-2" style={{ color: '#FFF' }}>
                {goals.length === 0 ? 'Нет целей' : 'Нет целей по выбранным фильтрам'}
              </p>
              <p className="text-sm mb-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                {goals.length === 0 
                  ? 'Начните ставить цели для ваших студентов'
                  : 'Попробуйте изменить фильтры'}
              </p>
              {goals.length === 0 && (
                <button
                  onClick={() => {
                    handleResetForm()
                    setShowCreateModal(true)
                  }}
                  className="px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2 mx-auto"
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
                  Создать первую цель
                </button>
              )}
            </div>
          )}

          {/* Модальное окно создания цели */}
          {showCreateModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
              style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setShowCreateModal(false)
                  handleResetForm()
                }
              }}
            >
              <div 
                className="w-full max-w-2xl rounded-xl"
                style={{
                  backgroundColor: 'rgba(13, 5, 18, 0.95)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold" style={{ color: '#FFF' }}>Создать новую цель</h3>
                    <button
                      onClick={() => {
                        setShowCreateModal(false)
                        handleResetForm()
                      }}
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

                  <div className="space-y-6">
                    {/* Search студента */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Студент (поиск по username) *
                      </label>
                      <div className="relative">
                        <div className="flex items-center gap-2">
                          <Search className="w-4 h-4 absolute left-3" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                          <input
                            type="text"
                            value={searchUsername}
                            onChange={(e) => handleSearchStudent(e.target.value)}
                            placeholder="Введите username студента..."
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
                        {searchResults.length > 0 && (
                          <div 
                            className="absolute z-10 w-full mt-1 rounded-lg shadow-lg max-h-48 overflow-y-auto"
                            style={{
                              backgroundColor: 'rgba(13, 5, 18, 0.98)',
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                            }}
                          >
                            {searchResults.map((student) => (
                              <button
                                key={student.id}
                                onClick={() => handleSelectStudent(student)}
                                className="w-full px-4 py-2 text-left flex items-center gap-2 transition-colors"
                                style={{
                                  color: '#FFF',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = 'transparent'
                                }}
                              >
                                <User className="w-4 h-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                                <div>
                                  <p className="font-medium">{student.name}</p>
                                  <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>@{student.username}</p>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                        {selectedStudent && (
                          <div 
                            className="mt-2 p-3 rounded-lg flex items-center justify-between"
                            style={{
                              backgroundColor: 'rgba(16, 185, 129, 0.1)',
                              border: '1px solid rgba(16, 185, 129, 0.3)',
                            }}
                          >
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4" style={{ color: '#10B981' }} />
                              <span className="font-medium" style={{ color: '#10B981' }}>
                                {selectedStudent.name} (@{selectedStudent.username})
                              </span>
                            </div>
                            <button
                              onClick={() => setSelectedStudent(null)}
                              className="p-1 rounded transition-colors"
                              style={{ color: '#10B981' }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.2)'
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent'
                              }}
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Название цели */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Название цели *
                      </label>
                      <input
                        type="text"
                        value={goalTitle}
                        onChange={(e) => setGoalTitle(e.target.value)}
                        placeholder="Например: Изучить основы машинного обучения"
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

                    {/* Описание */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Описание (необязательно)
                      </label>
                      <textarea
                        value={goalDescription}
                        onChange={(e) => setGoalDescription(e.target.value)}
                        placeholder="Подробное описание цели, что нужно сделать..."
                        rows={4}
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

                    {/* Дедлайн */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Дедлайн *
                      </label>
                      <input
                        type="datetime-local"
                        value={goalDeadline}
                        onChange={(e) => setGoalDeadline(e.target.value)}
                        min={new Date().toISOString().slice(0, 16)}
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

                    <div className="flex gap-3 pt-4">
                      <button
                        onClick={handleCreateGoal}
                        disabled={!selectedStudent || !goalTitle.trim() || !goalDeadline}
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
                        <Plus className="w-4 h-4" />
                        Создать цель
                      </button>
                      <button
                        onClick={() => {
                          setShowCreateModal(false)
                          handleResetForm()
                        }}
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

          {/* Модальное окно редактирования цели */}
          {showEditModal && editingGoal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
              style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setShowEditModal(false)
                  handleResetForm()
                  setEditingGoal(null)
                }
              }}
            >
              <div 
                className="w-full max-w-2xl rounded-xl"
                style={{
                  backgroundColor: 'rgba(13, 5, 18, 0.95)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold" style={{ color: '#FFF' }}>Edit цель</h3>
                    <button
                      onClick={() => {
                        setShowEditModal(false)
                        handleResetForm()
                        setEditingGoal(null)
                      }}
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

                  <div className="space-y-6">
                    {/* Search студента */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Студент (поиск по username) *
                      </label>
                      <div className="relative">
                        <div className="flex items-center gap-2">
                          <Search className="w-4 h-4 absolute left-3" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                          <input
                            type="text"
                            value={searchUsername}
                            onChange={(e) => handleSearchStudent(e.target.value)}
                            placeholder="Введите username студента..."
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
                        {searchResults.length > 0 && (
                          <div 
                            className="absolute z-10 w-full mt-1 rounded-lg shadow-lg max-h-48 overflow-y-auto"
                            style={{
                              backgroundColor: 'rgba(13, 5, 18, 0.98)',
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                            }}
                          >
                            {searchResults.map((student) => (
                              <button
                                key={student.id}
                                onClick={() => handleSelectStudent(student)}
                                className="w-full px-4 py-2 text-left flex items-center gap-2 transition-colors"
                                style={{
                                  color: '#FFF',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = 'transparent'
                                }}
                              >
                                <User className="w-4 h-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                                <div>
                                  <p className="font-medium">{student.name}</p>
                                  <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>@{student.username}</p>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                        {selectedStudent && (
                          <div 
                            className="mt-2 p-3 rounded-lg flex items-center justify-between"
                            style={{
                              backgroundColor: 'rgba(16, 185, 129, 0.1)',
                              border: '1px solid rgba(16, 185, 129, 0.3)',
                            }}
                          >
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4" style={{ color: '#10B981' }} />
                              <span className="font-medium" style={{ color: '#10B981' }}>
                                {selectedStudent.name} (@{selectedStudent.username})
                              </span>
                            </div>
                            <button
                              onClick={() => setSelectedStudent(null)}
                              className="p-1 rounded transition-colors"
                              style={{ color: '#10B981' }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(16, 185, 129, 0.2)'
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent'
                              }}
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Название цели */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Название цели *
                      </label>
                      <input
                        type="text"
                        value={goalTitle}
                        onChange={(e) => setGoalTitle(e.target.value)}
                        placeholder="Например: Изучить основы машинного обучения"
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

                    {/* Описание */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Описание (необязательно)
                      </label>
                      <textarea
                        value={goalDescription}
                        onChange={(e) => setGoalDescription(e.target.value)}
                        placeholder="Подробное описание цели, что нужно сделать..."
                        rows={4}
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

                    {/* Дедлайн */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Дедлайн *
                      </label>
                      <input
                        type="datetime-local"
                        value={goalDeadline}
                        onChange={(e) => setGoalDeadline(e.target.value)}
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

                    <div className="flex gap-3 pt-4">
                      <button
                        onClick={handleSaveEdit}
                        disabled={!selectedStudent || !goalTitle.trim() || !goalDeadline}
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
                        <CheckCircle className="w-4 h-4" />
                        Save изменения
                      </button>
                      <button
                        onClick={() => {
                          setShowEditModal(false)
                          handleResetForm()
                          setEditingGoal(null)
                        }}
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
