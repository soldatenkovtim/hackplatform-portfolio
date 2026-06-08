'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, Badge, Button } from '@/shared/ui'
import {
  Award,
  Trophy,
  Target,
  Star,
  Zap,
  Flame,
  Crown,
  Medal,
  Shield,
  CheckCircle2,
  Circle,
  ArrowLeft,
  TrendingUp,
} from 'lucide-react'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface BadgeItem {
  id: string
  name: string
  description: string
  icon: React.ReactNode
  gradient: string
  earned: boolean
  earnedDate?: string
}

export default function ProgressPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [earnedBadges, setEarnedBadges] = useState<string[]>([])
  const [activeTab, setActiveTab] = useState<'badges' | 'competitions'>('badges')

  useEffect(() => {
    if (status === 'loading') return
    
    if (status === 'unauthenticated') {
      router.push('/auth')
      return
    }

    // Загружаем полученные бейджи пользователя
    // TODO: Заменить на реальный API
    const loadEarnedBadges = async () => {
      try {
        // Пока используем mock данные
        // В будущем: const response = await fetch('/api/profile/badges')
        setEarnedBadges(['first-win', '10-competitions'])
      } catch (error) {
        console.error('Error loading badges:', error)
      }
    }

    loadEarnedBadges()
  }, [status, router])

  const allBadges: BadgeItem[] = [
    {
      id: 'first-win',
      name: 'Первая победа',
      description: 'Получен за первую победу в соревновании',
      icon: <Award className="w-8 h-8 text-white" />,
      gradient: 'from-yellow-400 to-yellow-600',
      earned: earnedBadges.includes('first-win'),
      earnedDate: '15 янв 2024',
    },
    {
      id: '10-competitions',
      name: '10 соревнований',
      description: 'Получен за участие в 10 соревнованиях',
      icon: <Trophy className="w-8 h-8 text-white" />,
      gradient: 'from-blue-400 to-blue-600',
      earned: earnedBadges.includes('10-competitions'),
      earnedDate: '10 янв 2024',
    },
    {
      id: 'top-3',
      name: 'Топ-3',
      description: 'Займите место в топ-3 любого соревнования',
      icon: <Medal className="w-8 h-8 text-white" />,
      gradient: 'from-purple-400 to-purple-600',
      earned: false,
    },
    {
      id: '100-solutions',
      name: '100 решений',
      description: 'Отправьте 100 решений в соревнованиях',
      icon: <Target className="w-8 h-8 text-white" />,
      gradient: 'from-green-400 to-green-600',
      earned: false,
    },
    {
      id: 'perfect-score',
      name: 'Идеальный результат',
      description: 'Получите максимальный балл в соревновании',
      icon: <Star className="w-8 h-8 text-white" />,
      gradient: 'from-pink-400 to-pink-600',
      earned: false,
    },
    {
      id: 'speed-demon',
      name: 'Скоростной демон',
      description: 'Победите в соревновании в первые 24 часа',
      icon: <Zap className="w-8 h-8 text-white" />,
      gradient: 'from-orange-400 to-orange-600',
      earned: false,
    },
    {
      id: 'streak-7',
      name: 'Неделя активности',
      description: 'Участвуйте в соревнованиях 7 дней подряд',
      icon: <Flame className="w-8 h-8 text-white" />,
      gradient: 'from-red-400 to-red-600',
      earned: false,
    },
    {
      id: 'champion',
      name: 'Чемпион',
      description: 'Выиграйте 5 соревнований',
      icon: <Crown className="w-8 h-8 text-white" />,
      gradient: 'from-amber-400 to-amber-600',
      earned: false,
    },
    {
      id: 'mentor',
      name: 'Mentor',
      description: 'Помогите 10 пользователям в сообществе',
      icon: <Shield className="w-8 h-8 text-white" />,
      gradient: 'from-indigo-400 to-indigo-600',
      earned: false,
    },
    {
      id: 'early-bird',
      name: 'Ранняя пташка',
      description: 'Присоединитесь к платформе в первые 100 дней',
      icon: <Star className="w-8 h-8 text-white" />,
      gradient: 'from-cyan-400 to-cyan-600',
      earned: false,
    },
  ]

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0D0512' }}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: '#FFF' }}></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      <section 
        className="py-20 page-section"
        style={{
          backgroundColor: '#0D0512',
          
        }}
      >
        <div className="page-container">
          {/* Кнопка возврата в профиль */}
          <div className="mb-6">
            <button
              onClick={() => router.push('/profile')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                color: 'rgba(255, 255, 255, 0.72)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                e.currentTarget.style.color = '#FFF'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
              }}
            >
              <ArrowLeft className="w-4 h-4" />
              Вернуться в профиль
            </button>
          </div>

          {/* Заголовок и описание */}
          <div className="mb-12">
            <h1 
              className={`${interTight.className} text-3xl md:text-4xl letter-spacing-hero-title`}
              style={{
                color: '#FFF',
                fontFamily: 'Inter Tight, sans-serif',
                fontStyle: 'normal',
                fontWeight: 400,
                lineHeight: '1.15',
                marginBottom: '1rem',
              }}
            >
              Прогресс
            </h1>
          </div>

          {/* Табы */}
          <div className="flex border-b mb-6" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
            <button
              onClick={() => setActiveTab('badges')}
              className="px-6 py-3 font-medium transition-colors relative"
              style={{
                color: activeTab === 'badges' ? '#FFF' : 'rgba(255, 255, 255, 0.72)',
              }}
            >
              {activeTab === 'badges' && (
                <div
                  className="absolute bottom-0 left-0 right-0 h-0.5"
                  style={{
                    background: '#FFF',
                  }}
                />
              )}
              Бейджи
            </button>
            <button
              onClick={() => setActiveTab('competitions')}
              className="px-6 py-3 font-medium transition-colors relative"
              style={{
                color: activeTab === 'competitions' ? '#FFF' : 'rgba(255, 255, 255, 0.72)',
              }}
            >
              {activeTab === 'competitions' && (
                <div
                  className="absolute bottom-0 left-0 right-0 h-0.5"
                  style={{
                    background: '#FFF',
                  }}
                />
              )}
              Competitions
            </button>
          </div>

          {/* Контент табов */}
          {activeTab === 'badges' && (
            <div
              className="rounded-xl p-6"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <h2 className="text-2xl font-semibold mb-6" style={{ color: '#FFF' }}>Доступные бейджи</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {allBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className={`relative group ${
                      badge.earned ? 'opacity-100' : 'opacity-60'
                    }`}
                  >
                    {/* Бейдж */}
                    <div
                      className={`w-20 h-20 bg-gradient-to-br ${badge.gradient} rounded-full flex items-center justify-center shadow-lg transition-transform ${
                        badge.earned ? 'hover:scale-110 cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      {badge.icon}
                    </div>
                    
                    {/* Индикатор полученного бейджа */}
                    {badge.earned && (
                      <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center border-2 border-white shadow-md">
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      </div>
                    )}

                    {/* Информация о бейдже */}
                    <div className="mt-3">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm" style={{ color: '#FFF' }}>{badge.name}</h3>
                        {badge.earned && (
                          <span
                            className="px-2 py-1 rounded-full text-xs font-medium"
                            style={{
                              backgroundColor: 'rgba(34, 197, 94, 0.2)',
                              color: '#22C55E',
                            }}
                          >
                            Получен
                          </span>
                        )}
                      </div>
                      <p className="text-xs mb-1" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{badge.description}</p>
                      {badge.earned && badge.earnedDate && (
                        <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Получен: {badge.earnedDate}</p>
                      )}
                    </div>

                    {/* Tooltip при наведении */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 shadow-lg"
                      style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        color: '#FFF',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                      }}
                    >
                      <div className="font-semibold mb-1">{badge.name}</div>
                      <div className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{badge.description}</div>
                      {badge.earned && badge.earnedDate && (
                        <div className="text-xs mt-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Получен: {badge.earnedDate}</div>
                      )}
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                        <div className="border-4 border-transparent" style={{ borderTopColor: 'rgba(0, 0, 0, 0.9)' }}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'competitions' && (
            <div className="space-y-8">
              {/* Основная информация */}
              <div
                className="rounded-xl p-6"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <h2 className="text-2xl font-semibold mb-4" style={{ color: '#FFF' }}>
                  Прогресс в треке Соревнований
                </h2>
                <div className="prose prose-gray max-w-none">
                  <p className="mb-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                    В треке Соревнований вы можете зарабатывать Очки и Медали, занимая высокие позиции 
                    в рейтингах соревнований, которые имеют право на награды. Каждое соревнование 
                    четко указывает, присуждаются ли за него Очки и Медали, на вкладке обзора. 
                    Обычно соревнования категорий &quot;Начало работы&quot;, &quot;Игровая площадка&quot; и &quot;Community&quot; 
                    не присуждают Очки и Медали.
                  </p>
                  <div 
                    className="border-l-4 p-4 my-4 rounded-r-lg"
                    style={{
                      backgroundColor: 'rgba(147, 51, 234, 0.1)',
                      borderLeftColor: '#9333EA',
                    }}
                  >
                    <p className="font-medium mb-2" style={{ color: '#FFF' }}>
                      Место в рейтинге → Медали → Тиры
                    </p>
                    <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                      Высокие позиции в соревнованиях приводят к получению Медалей соревнований. 
                      Накопление Медалей соревнований приводит к статусу Тира в треке Соревнований.
                    </p>
                  </div>
                </div>
              </div>

              {/* Медали соревнований */}
              <div
                className="rounded-xl p-6"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <h2 className="text-2xl font-semibold mb-4" style={{ color: '#FFF' }}>
                  Медали соревнований
                </h2>
                <p className="mb-6" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                  Медали соревнований присуждаются за высокие результаты в соревнованиях. 
                  Количество медалей, присуждаемых за каждое соревнование, варьируется в зависимости 
                  от размера соревнования. Процентные расчеты округляются вниз. Например, соревнование 
                  с 9 командами не присуждает золотых медалей.
                </p>
                
                {/* Таблица медалей */}
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                    <thead>
                      <tr style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
                        <th className="border px-4 py-3 text-left font-semibold" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: '#FFF' }}>
                          Медаль
                        </th>
                        <th className="border px-4 py-3 text-center font-semibold" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: '#FFF' }}>
                          0 - 99 команд
                        </th>
                        <th className="border px-4 py-3 text-center font-semibold" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: '#FFF' }}>
                          100 - 249 команд
                        </th>
                        <th className="border px-4 py-3 text-center font-semibold" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: '#FFF' }}>
                          250 - 999 команд
                        </th>
                        <th className="border px-4 py-3 text-center font-semibold" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: '#FFF' }}>
                          1000+ команд
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border px-4 py-3" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-600 to-amber-800"></div>
                            <span className="font-medium" style={{ color: '#FFF' }}>Бронза</span>
                          </div>
                        </td>
                        <td className="border px-4 py-3 text-center" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.72)' }}>
                          Топ 40%
                        </td>
                        <td className="border px-4 py-3 text-center" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.72)' }}>
                          Топ 40%
                        </td>
                        <td className="border px-4 py-3 text-center" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.72)' }}>
                          Топ 100
                        </td>
                        <td className="border px-4 py-3 text-center" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.72)' }}>
                          Топ 10%
                        </td>
                      </tr>
                      <tr style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}>
                        <td className="border px-4 py-3" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gray-300 to-gray-500"></div>
                            <span className="font-medium" style={{ color: '#FFF' }}>Серебро</span>
                          </div>
                        </td>
                        <td className="border px-4 py-3 text-center" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.72)' }}>
                          Топ 20%
                        </td>
                        <td className="border px-4 py-3 text-center" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.72)' }}>
                          Топ 20%
                        </td>
                        <td className="border px-4 py-3 text-center" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.72)' }}>
                          Топ 50
                        </td>
                        <td className="border px-4 py-3 text-center" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.72)' }}>
                          Топ 5%
                        </td>
                      </tr>
                      <tr>
                        <td className="border px-4 py-3" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600"></div>
                            <span className="font-medium" style={{ color: '#FFF' }}>Золото</span>
                          </div>
                        </td>
                        <td className="border px-4 py-3 text-center" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.72)' }}>
                          Топ 10%
                        </td>
                        <td className="border px-4 py-3 text-center" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.72)' }}>
                          Топ 10
                        </td>
                        <td className="border px-4 py-3 text-center" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.72)' }}>
                          Топ 10 + 0.2%
                        </td>
                        <td className="border px-4 py-3 text-center" style={{ borderColor: 'rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.72)' }}>
                          Топ 10 + 0.2%
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                
                <p className="text-sm mt-4 italic" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                  * (Топ 10 + 0.2%) означает, что дополнительная золотая медаль будет присуждаться 
                  за каждые 500 дополнительных команд в соревновании. Например, соревнование с 500 командами 
                  присуждает золотые медали топ-11 командам, а соревнование с 5000 командами присуждает 
                  золотые медали топ-20 командам.
                </p>
              </div>

              {/* Тиры */}
              <div
                className="rounded-xl p-6"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <h2 className="text-2xl font-semibold mb-4" style={{ color: '#FFF' }}>Тиры</h2>
                <p className="mb-6" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                  Медали быстро накапливаются в Competitionsх, что приводит к тиру Эксперт и выше. 
                  Требования к медалям соревнований для каждого тира указаны ниже.
                </p>
                
                <div className="space-y-4">
                  {/* Expert */}
                  <div className="rounded-lg p-4" style={{ border: '1px solid rgba(255, 255, 255, 0.1)', backgroundColor: 'rgba(255, 255, 255, 0.03)' }}>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                        <Trophy className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-xl font-semibold" style={{ color: '#FFF' }}>Эксперт</h3>
                    </div>
                    <ul className="list-disc list-inside ml-16 space-y-1" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                      <li>2 бронзовые или выше</li>
                    </ul>
                  </div>

                  {/* Master */}
                  <div className="rounded-lg p-4" style={{ border: '1px solid rgba(255, 255, 255, 0.1)', backgroundColor: 'rgba(255, 255, 255, 0.03)' }}>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center">
                        <Crown className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-xl font-semibold" style={{ color: '#FFF' }}>Мастер</h3>
                    </div>
                    <ul className="list-disc list-inside ml-16 space-y-1" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                      <li>1 золотая</li>
                      <li>2 серебряные или выше</li>
                    </ul>
                  </div>

                  {/* Grandmaster */}
                  <div className="rounded-lg p-4" style={{ border: '1px solid rgba(255, 255, 255, 0.1)', backgroundColor: 'rgba(255, 255, 255, 0.03)' }}>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
                        <Crown className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-xl font-semibold" style={{ color: '#FFF' }}>Грандмастер</h3>
                    </div>
                    <ul className="list-disc list-inside ml-16 space-y-1" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                      <li>5 золотых</li>
                      <li>1 золотая в одиночку</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Рейтинги */}
              <div
                className="rounded-xl p-6"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <h2 className="text-2xl font-semibold mb-4" style={{ color: '#FFF' }}>Рейтинги</h2>
                <p className="mb-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                  Рейтинг основан на очках, которые со временем уменьшаются. Очки соревнований 
                  присуждаются на основе того, насколько хорошо команда выступила в соревновании, 
                  количества участников в команде и количества команд в соревновании.
                </p>
                <p className="mb-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                  Алгоритм начисления очков соревнований не менялся с 13 мая 2015 года:
                </p>
                <div 
                  className="rounded-lg p-4 my-4"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <p className="text-sm font-mono" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                    В этой формуле t — количество дней, прошедших с момента начисления очка.
                  </p>
                </div>
                <div className="mt-6 pt-6" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                  <button
                    onClick={() => router.push('/profile')}
                    className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all"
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
                    <Trophy className="w-4 h-4" />
                    Смотреть рейтинг участников
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
