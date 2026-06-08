'use client'

import { useState } from 'react'
import { Vacancy } from '../types'
import { Card } from '@/shared/ui'
import { Briefcase, MapPin, Clock } from 'lucide-react'
import { VacancyDetailModal } from '@/entities/vacancy/ui/vacancy-detail-modal'

interface TeamVacanciesProps {
  vacancies: Vacancy[]
  organizer: string
  showCard?: boolean
}

const employmentTypeLabels = {
  'full-time': 'Полная занятость',
  'part-time': 'Частичная занятость',
  'contract': 'Контракт',
  'remote': 'Удаленная работа',
}

export function TeamVacancies({ vacancies, organizer, showCard = false }: TeamVacanciesProps) {
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  if (!vacancies || vacancies.length === 0) {
    return null
  }

  const handleOpenModal = (vacancy: Vacancy) => {
    setSelectedVacancy(vacancy)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedVacancy(null)
  }

  const content = (
    <>
      {showCard && (
        <>
          <div className="flex items-center gap-2 mb-4">
            <Briefcase className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-gray-900">Актуальные вакансии команды</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Команда <span className="font-medium">{organizer}</span> ищет сотрудников
          </p>
        </>
      )}
      <div className="space-y-4">
        {vacancies.map((vacancy) => (
          <div
            key={vacancy.id}
            className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-primary transition-colors cursor-pointer"
            onClick={() => handleOpenModal(vacancy)}
          >
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-semibold text-gray-900">{vacancy.title}</h4>
            </div>
            <p className="text-sm text-gray-600 mb-3">{vacancy.description}</p>
            <div className="flex flex-wrap gap-4 text-xs text-gray-500 mb-3">
              {vacancy.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  <span>{vacancy.location}</span>
                </div>
              )}
              {vacancy.employmentType && (
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{employmentTypeLabels[vacancy.employmentType]}</span>
                </div>
              )}
            </div>
            {vacancy.requirements && vacancy.requirements.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-medium text-gray-700 mb-2">Требования:</p>
                <ul className="space-y-1">
                  {vacancy.requirements.slice(0, 3).map((req, index) => (
                    <li key={index} className="text-xs text-gray-600 flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span>{req}</span>
                    </li>
                  ))}
                  {vacancy.requirements.length > 3 && (
                    <li className="text-xs text-gray-500">
                      +{vacancy.requirements.length - 3} еще...
                    </li>
                  )}
                </ul>
              </div>
            )}
            <button
              className="mt-3 inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 font-medium transition-colors"
            >
              Learn more
            </button>
          </div>
        ))}
      </div>
    </>
  )

  return (
    <>
      {showCard ? <Card>{content}</Card> : content}
      
      {/* Vacancy Detail Modal */}
      {selectedVacancy && (
        <VacancyDetailModal
          vacancy={selectedVacancy}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
        />
      )}
    </>
  )
}
