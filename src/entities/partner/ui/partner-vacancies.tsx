'use client'

import { useState } from 'react'
import { Vacancy } from '../types'
import { VacancyDetailModal } from '@/entities/vacancy/ui/vacancy-detail-modal'

interface PartnerVacanciesProps {
  vacancies: Vacancy[]
  partnerName: string
  partnerId?: string
  showCard?: boolean
  /** Одна карточка по центру (макет Viking) */
  centered?: boolean
}

const employmentTypeLabels = {
  'full-time': 'Полная занятость',
  'part-time': 'Частичная занятость',
  contract: 'Контракт',
  remote: 'Удаленная работа',
}

import { categoryBadgeStyles } from '@/entities/vacancy/lib/category-badge'

function LocationIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z"
        fill="#FFFFFF"
      />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12.5 13H11V7H12.5V11.5H16V13H12.5Z"
        fill="#FFFFFF"
      />
    </svg>
  )
}

function CheckmarkIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M9.55 18L3.85 12.3L5.275 10.875L9.55 15.15L18.725 5.975L20.15 7.4L9.55 18Z"
        fill="#FFFFFF"
      />
    </svg>
  )
}

export function PartnerVacancies({
  vacancies,
  partnerName,
  partnerId,
  showCard = false,
  centered = false,
}: PartnerVacanciesProps) {
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  if (!Array.isArray(vacancies) || vacancies.length === 0) {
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

  return (
    <>
      <div
        className={
          centered
            ? 'flex w-full justify-center'
            : 'grid grid-cols-1 lg:grid-cols-2 gap-[18px] w-full max-w-[1130px]'
        }
      >
        {vacancies.map((vacancy) => {
          const badgeVariant = vacancy.categoryVariant ?? 'purple'
          const badgeStyle = categoryBadgeStyles[badgeVariant]

          return (
            <div
              key={vacancy.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '30px',
                padding: '30px 30px 48px',
                borderRadius: '8px',
                background: '#141414',
                width: '100%',
                maxWidth: centered ? '556px' : undefined,
              }}
            >
              {vacancy.category && (
                <span
                  style={{
                    alignSelf: 'flex-start',
                    padding: '4px 8px',
                    borderRadius: '8px',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 400,
                    fontSize: '15px',
                    lineHeight: '22px',
                    letterSpacing: '-0.09px',
                    background: badgeStyle.background,
                    color: badgeStyle.color,
                  }}
                >
                  {vacancy.category}
                </span>
              )}

              <div className="flex flex-col gap-3.5">
                <h3
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 500,
                    fontSize: '28px',
                    lineHeight: '32px',
                    letterSpacing: '-0.504px',
                    color: '#FFF',
                    margin: 0,
                  }}
                >
                  {vacancy.title}
                </h3>
                <p
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 400,
                    fontSize: '17px',
                    lineHeight: '24px',
                    letterSpacing: '-0.17px',
                    color: 'rgba(255, 255, 255, 0.56)',
                    margin: 0,
                  }}
                >
                  {vacancy.description}
                </p>
              </div>

              <div className="flex gap-5 items-center flex-wrap">
                {vacancy.location && (
                  <div className="flex gap-2.5 items-center">
                    <LocationIcon />
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 400,
                        fontSize: '17px',
                        lineHeight: '24px',
                        letterSpacing: '-0.17px',
                        color: '#6F6F7C',
                      }}
                    >
                      {vacancy.location}
                    </span>
                  </div>
                )}
                {vacancy.employmentType && (
                  <div className="flex gap-2.5 items-center">
                    <ClockIcon />
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 400,
                        fontSize: '17px',
                        lineHeight: '24px',
                        letterSpacing: '-0.17px',
                        color: '#6F6F7C',
                      }}
                    >
                      {employmentTypeLabels[vacancy.employmentType]}
                    </span>
                  </div>
                )}
              </div>

              {vacancy.requirements && vacancy.requirements.length > 0 && (
                <div
                  className="pv-requirements"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '24px',
                    padding: '24px',
                    borderRadius: '8px',
                    background: '#1e1e1f',
                  }}
                >
                  <h4
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 500,
                      fontSize: '24px',
                      lineHeight: '28px',
                      letterSpacing: '-0.384px',
                      color: '#FFF',
                      margin: 0,
                    }}
                  >
                    Требования
                  </h4>
                  <div className="flex flex-col gap-3.5">
                    {vacancy.requirements.map((requirement, index) => (
                      <div key={index} className="flex gap-2.5 items-start">
                        <div className="flex-shrink-0">
                          <CheckmarkIcon />
                        </div>
                        <span
                          style={{
                            fontFamily: 'Inter, sans-serif',
                            fontWeight: 400,
                            fontSize: '17px',
                            lineHeight: '24px',
                            letterSpacing: '-0.17px',
                            color: '#6F6F7C',
                          }}
                        >
                          {requirement}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleOpenModal(vacancy)}
                className="transition-all duration-200 hover:opacity-90 cursor-pointer"
                style={{
                  display: 'flex',
                  padding: '16px 24px',
                  justifyContent: 'center',
                  alignItems: 'center',
                  backgroundColor: '#242127',
                  borderRadius: '8px',
                  border: 'none',
                  color: '#EBEBF2',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '17px',
                  fontWeight: 600,
                  lineHeight: '24px',
                  letterSpacing: '-0.204px',
                  width: 'fit-content',
                }}
              >
                Learn more
              </button>
            </div>
          )
        })}
      </div>

      {selectedVacancy && (
        <VacancyDetailModal
          vacancy={selectedVacancy}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          partnerId={partnerId}
          partnerName={partnerName}
          sourceType="partner"
        />
      )}
    </>
  )
}
