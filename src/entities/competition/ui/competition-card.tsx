'use client'

import { Competition } from '../types'
import { Card, Badge } from '@/shared/ui'
import { formatDate, getTimeRemaining, getPluralForm } from '@/shared/lib/utils'
import { Clock, Briefcase, Award, UserPlus } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import { isTradingCompetition } from '../lib/competition-format'
import { competitionThemeBadgeColors, competitionThemeGradients, competitionThemeIcons, competitionThemeLabels, competitionLevelLabels } from '../lib/theme'
import { getCompetitionPath } from '../lib/competition-slug'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface CompetitionCardProps {
  competition: Competition
}

export function CompetitionCard({ competition }: CompetitionCardProps) {
  const router = useRouter()
  const { data: session, status } = useSession()
  const Icon = competitionThemeIcons[competition.theme]
  const timeRemaining = getTimeRemaining(competition.endDate)
  const isActive = competition.status === 'open'
  const gradientClass = competitionThemeGradients[competition.theme]
  const [isParticipating, setIsParticipating] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isCheckingStatus, setIsCheckingStatus] = useState(true)

  useEffect(() => {
    const checkParticipationStatus = async () => {
      if (status !== 'authenticated' || !session?.user) {
        setIsCheckingStatus(false)
        return
      }
      
      try {
        const response = await fetch(`/api/competitions/${competition.id}/participate`)
        if (response.ok) {
          const data = await response.json()
          setIsParticipating(data.isParticipating)
        }
      } catch (error) {
        console.error('Error checking participation status:', error)
      } finally {
        setIsCheckingStatus(false)
      }
    }

    checkParticipationStatus()
  }, [competition.id, session, status])

  const handleCardClick = (e: React.MouseEvent) => {
    e.preventDefault()
    
    // Если статус еще загружается, не делаем ничего
    if (status === 'loading') return
    
    // Если пользователь авторизован - перекидываем на страницу соревнования
    if (status === 'authenticated' && session?.user) {
      router.push(`/competitions/${competition.id}`)
    } else {
      // Если не авторизован - перекидываем на страницу авторизации с callbackUrl
      router.push(`/auth?callbackUrl=${encodeURIComponent(`/competitions/${competition.id}`)}`)
    }
  }

  const handleParticipate = async (e: React.MouseEvent) => {
    e.stopPropagation() // Предотвращаем всплытие события на карточку
    
    // Если статус еще загружается, не делаем ничего
    if (status === 'loading') return
    
    // Если пользователь не авторизован - перекидываем на страницу авторизации
    if (status !== 'authenticated' || !session?.user) {
      router.push(
        `/auth?callbackUrl=${encodeURIComponent(getCompetitionPath(competition))}`,
      )
      return
    }

    // Если соревнование не открыто, не делаем ничего
    if (competition.status !== 'open') {
      return
    }

    if (isTradingCompetition(competition)) {
      router.push(getCompetitionPath(competition))
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch(`/api/competitions/${competition.id}/participate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        setIsParticipating(true)
        // Можно показать уведомление об успешной регистрации
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Error при регистрации на соревнование')
      }
    } catch (error) {
      console.error('Error participating in competition:', error)
      alert('Error при регистрации на соревнование')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div onClick={handleCardClick} className="block h-full cursor-pointer">
      <div
        className="h-full flex flex-col transition-all duration-300 cursor-pointer overflow-hidden rounded-xl"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
        }}
      >
        {/* Обложка */}
        <div className={`h-28 sm:h-32 relative overflow-hidden ${
          competition.iconUrl ? '' : `bg-gradient-to-br ${gradientClass}`
        }`}>
          {competition.iconUrl ? (
            <>
              <Image
                src={competition.iconUrl}
                alt={competition.title}
                fill
                className="object-cover"
                style={{ objectPosition: 'top center' }}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-black/40" />
            </>
          ) : (
            <>
              {/* Декоративная иконка */}
              <div className="absolute top-1/2 right-4 transform -translate-y-1/2 opacity-20">
                <Icon className="w-12 h-12 text-white" />
              </div>
            </>
          )}
          <div className="absolute bottom-2 left-2 flex items-center gap-2">
            <span
              className="px-3 py-1.5 rounded-full text-xs font-medium"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#FFF',
              }}
            >
              {competitionThemeLabels[competition.theme]}
            </span>
            <span
              className="px-3 py-1.5 rounded-full text-xs font-medium"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#FFF',
              }}
            >
              {competitionLevelLabels[competition.level]}
            </span>
          </div>
        </div>

        <div className="p-4 flex flex-col flex-1 text-left">
          {/* Заголовок */}
          <h3 
            className={`${interTight.className} text-base font-semibold mb-2 line-clamp-2 min-h-[2.5rem]`}
            style={{
              color: '#FFF',
              fontFamily: 'Inter Tight, sans-serif',
              fontWeight: 400,
            }}
          >
            {competition.title}
          </h3>
          
          <p 
            className="text-sm leading-snug mb-3 line-clamp-2 min-h-[2.25rem]"
            style={{
              color: 'rgba(255, 255, 255, 0.72)',
            }}
          >
            {competition.shortDescription}
          </p>

          {/* Теги */}
          {competition.tags && competition.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {competition.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="primary">
                  #{tag}
                </Badge>
              ))}
              {competition.tags.length > 3 && (
                <Badge variant="primary">
                  +{competition.tags.length - 3}
                </Badge>
              )}
            </div>
          )}

          <div className="mt-auto space-y-2">
            {/* Метаданные */}
            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
              <Clock className="w-3.5 h-3.5" />
              {competition.status === 'open' && timeRemaining.days > 0 ? (
                <span>Осталось {timeRemaining.days} дн.</span>
              ) : (
                <span>До {formatDate(competition.endDate)}</span>
              )}
            </div>
            
            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
              <span>{competition.participantsCount} {getPluralForm(competition.participantsCount, 'участник', 'участника', 'участников')}</span>
            </div>

            {/* Футер */}
            <div className="pt-3 space-y-2" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
              {competition.prize && (
                <div className="flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" style={{ color: '#FFFFFF' }} />
                  <span className="text-xs font-medium" style={{ color: '#FFFFFF' }}>
                    Приз: {competition.prize}
                  </span>
                </div>
              )}

              {competition.isHiring && (
                <div className="flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5" style={{ color: '#FFFFFF' }} />
                  <span className="text-xs font-medium" style={{ color: '#FFFFFF' }}>
                    Команда ищет сотрудников
                  </span>
                </div>
              )}

              {/* Кнопка "Участвовать" - только для открытых соревнований */}
              {competition.status === 'open' && (
                <button
                  onClick={handleParticipate}
                  disabled={isParticipating || isLoading || isCheckingStatus}
                  className="w-full mt-2 px-3 py-2 text-xs font-medium rounded-lg transition-all flex items-center justify-center gap-1.5"
                  style={{
                    background: isParticipating 
                      ? 'rgba(128, 31, 219, 0.2)' 
                      : 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                    color: '#FFF',
                    border: isParticipating ? '1px solid rgba(128, 31, 219, 0.3)' : 'none',
                    opacity: isLoading || isCheckingStatus ? 0.7 : 1,
                    cursor: isLoading || isCheckingStatus || isParticipating ? 'default' : 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    if (!isParticipating && !isLoading && !isCheckingStatus) {
                      e.currentTarget.style.opacity = '0.9'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isParticipating && !isLoading && !isCheckingStatus) {
                      e.currentTarget.style.opacity = '1'
                    }
                  }}
                >
                  {isLoading || isCheckingStatus ? (
                    <>
                      <span>Loading...</span>
                    </>
                  ) : isParticipating ? (
                    <>
                      <span>✓</span>
                      <span>Вы участвуете</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Участвовать</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
