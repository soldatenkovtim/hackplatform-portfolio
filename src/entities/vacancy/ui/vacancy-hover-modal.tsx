'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Vacancy } from '@/entities/competition/types'
import { X, MapPin, Clock, ArrowRight, Briefcase } from 'lucide-react'
import { VacancyDetailModal } from './vacancy-detail-modal'

interface VacancyHoverModalProps {
  vacancy: Vacancy
  organizer: string
  organizerImageUrl?: string
  competitionId?: string
  isOpen: boolean
  onClose: () => void
  position?: { x: number; y: number }
}

const employmentTypeLabels: Record<string, string> = {
  'full-time': 'Полная занятость',
  'part-time': 'Частичная занятость',
  'contract': 'Контракт',
  'remote': 'Удаленная работа',
}

export function VacancyHoverModal({
  vacancy,
  organizer,
  organizerImageUrl,
  competitionId,
  isOpen,
  onClose,
  position,
}: VacancyHoverModalProps) {
  const router = useRouter()
  const modalRef = useRef<HTMLDivElement>(null)
  const [modalPosition, setModalPosition] = useState<{ x: number; y: number } | null>(position || null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)

  useEffect(() => {
    if (position) {
      setModalPosition(position)
    }
  }, [position])

  useEffect(() => {
    if (isOpen && modalRef.current && position) {
      const modal = modalRef.current
      const rect = modal.getBoundingClientRect()
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight

      let x = position.x
      let y = position.y

      x = x + 20
      y = y + 20

      if (x + rect.width > viewportWidth) {
        x = position.x - rect.width - 20
      }
      if (y + rect.height > viewportHeight) {
        y = position.y - rect.height - 20
      }
      if (x < 20) x = 20
      if (y < 20) y = 20

      modal.style.left = `${x}px`
      modal.style.top = `${y}px`
    }
  }, [isOpen, position])

  const handleViewDetails = () => {
    onClose()
    setIsDetailModalOpen(true)
  }

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false)
  }

  const handleViewCompetition = () => {
    onClose()
    if (competitionId) {
      router.push(`/competitions/${competitionId}`)
    }
  }

  return (
    <>
      {isOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 z-40"
            onClick={onClose}
            style={{ backgroundColor: 'transparent' }}
          />
          
          {/* Modal */}
      <div
        ref={modalRef}
        data-vacancy-modal
        className="fixed z-50 rounded-xl max-w-lg w-full max-h-[80vh] overflow-y-auto"
        style={{
          backgroundColor: '#0D0512',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.2)',
          left: modalPosition?.x ? `${modalPosition.x}px` : '50%',
          top: modalPosition?.y ? `${modalPosition.y}px` : '50%',
          transform: modalPosition ? 'none' : 'translate(-50%, -50%)',
        }}
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={() => {
          // Оставляем модальное окно открытым при наведении
        }}
        onMouseLeave={(e) => {
          // Закрываем только если мышь действительно покинула модальное окно
          const relatedTarget = e.relatedTarget as HTMLElement
          if (!modalRef.current?.contains(relatedTarget)) {
            onClose()
          }
        }}
      >
        {/* Заголовок */}
        <div
          className="flex items-center justify-between p-6"
          style={{
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <div className="flex items-center gap-3">
            {organizerImageUrl && (
              <div
                className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                }}
              >
                <img
                  src={organizerImageUrl}
                  alt={organizer}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div>
              <h3 className="font-semibold text-lg" style={{ color: '#FFF' }}>
                {vacancy.title}
              </h3>
              <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                {organizer}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors flex-shrink-0"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              color: 'rgba(255, 255, 255, 0.72)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
              e.currentTarget.style.color = '#FFF'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
            }}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Содержимое */}
        <div className="p-6 space-y-4">
          {/* Описание */}
          <div>
            <p className="text-sm line-clamp-3" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
              {vacancy.description}
            </p>
          </div>

          {/* Метаинформация */}
          <div className="flex flex-wrap gap-4 text-xs">
            {vacancy.location && (
              <div className="flex items-center gap-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                <MapPin className="w-3 h-3" />
                <span>{vacancy.location}</span>
              </div>
            )}
            {vacancy.employmentType && (
              <div className="flex items-center gap-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                <Clock className="w-3 h-3" />
                <span>{employmentTypeLabels[vacancy.employmentType] || vacancy.employmentType}</span>
              </div>
            )}
          </div>

          {/* Требования (первые 3) */}
          {vacancy.requirements && vacancy.requirements.length > 0 && (
            <div>
              <p className="text-xs font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                Требования:
              </p>
              <ul className="space-y-1">
                {vacancy.requirements.slice(0, 3).map((req, index) => (
                  <li key={index} className="text-xs flex items-start gap-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                    <span className="mt-1" style={{ color: '#34D399' }}>•</span>
                    <span>{req}</span>
                  </li>
                ))}
                {vacancy.requirements.length > 3 && (
                  <li className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                    +{vacancy.requirements.length - 3} еще...
                  </li>
                )}
              </ul>
            </div>
          )}

          {/* Кнопки действий */}
          <div className="flex flex-col gap-2 pt-4" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <button
              onClick={handleViewDetails}
              className="w-full px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2"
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
              Learn more о вакансии
              <ArrowRight className="w-4 h-4" />
            </button>
            {competitionId && (
              <button
                onClick={handleViewCompetition}
                className="w-full px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  color: 'rgba(255, 255, 255, 0.9)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                }}
              >
                <Briefcase className="w-4 h-4" />
                Перейти к соревнованию
              </button>
            )}
          </div>
        </div>
      </div>
        </>
      )}

      {/* Vacancy Detail Modal */}
      <VacancyDetailModal
        vacancy={vacancy}
        isOpen={isDetailModalOpen}
        onClose={handleCloseDetailModal}
      />
    </>
  )
}
