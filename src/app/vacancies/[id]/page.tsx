'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/shared/ui'
import { ApplyVacancyModal } from '@/entities/vacancy/ui/apply-vacancy-modal'
import { VacancyWithSource } from '@/entities/vacancy'
import { Vacancy } from '@/entities/competition/types'
import { ArrowLeft, Briefcase, MapPin, Clock, CheckCircle2, ArrowRight } from 'lucide-react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { VacancyPromoContent } from '@/entities/vacancy/ui/vacancy-promo-content'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const employmentTypeLabels: Record<string, string> = {
  'full-time': 'Полная занятость',
  'part-time': 'Частичная занятость',
  'contract': 'Контракт',
  'remote': 'Удаленная работа',
}

export default function VacancyPage() {
  const params = useParams()
  const router = useRouter()
  const vacancyId = params?.id as string
  const [vacancyData, setVacancyData] = useState<VacancyWithSource | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isPartnerFormat, setIsPartnerFormat] = useState(false)

  useEffect(() => {
    // Если ID содержит дефис (формат партнера, например acme-exchange-1), используем промо-страницу
    if (vacancyId && vacancyId.includes('-') && !vacancyId.startsWith('vacancy-')) {
      setIsPartnerFormat(true)
      return
    }

    const loadVacancy = async () => {
      if (!vacancyId) {
        console.log('No vacancyId provided')
        return
      }
      
      try {
        setIsLoading(true)
        console.log('Loading vacancy:', vacancyId)
        const response = await fetch(`/api/vacancies/${vacancyId}`)
        console.log('Response status:', response.status)
        
        if (response.ok) {
          const data = await response.json()
          console.log('Vacancy data loaded:', data)
          setVacancyData(data)
        } else {
          const errorData = await response.json().catch(() => ({}))
          console.error('Failed to load vacancy:', response.status, response.statusText, errorData)
          setVacancyData(null)
        }
      } catch (error) {
        console.error('Error loading vacancy:', error)
        setVacancyData(null)
      } finally {
        setIsLoading(false)
      }
    }

    loadVacancy()
  }, [vacancyId, router])

  const applicationContext = vacancyData
    ? {
        vacancyId: vacancyData.vacancy.id,
        vacancyTitle: vacancyData.vacancy.title,
        sourceType: vacancyData.source as 'partner' | 'competition' | 'standalone',
        sourceId: vacancyData.sourceId,
        sourceName: vacancyData.sourceName,
      }
    : undefined

  // Если это формат партнера, используем промо-страницу
  if (isPartnerFormat) {
    return <VacancyPromoContent vacancyId={vacancyId} />
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0D0512' }}>
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  if (!vacancyData) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0D0512' }}>
        <div className="text-center">
          <h1 className={`${interTight.className} text-3xl mb-4`} style={{ color: '#FFF' }}>
            Вакансия не найдена
          </h1>
          <Link href="/">
            <span style={{ color: '#A78BFA' }} className="hover:underline">
              Вернуться на главную
            </span>
          </Link>
        </div>
      </div>
    )
  }

  const { vacancy, source, sourceName, sourceImageUrl } = vacancyData

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512', marginTop: '35px' }}>
      {/* Hero Section */}
      <section 
        className="py-20"
        style={{
          backgroundColor: '#0D0512',
        }}
      >
        <div className="page-container">
          {/* Кнопка назад */}
          <Link
            href={source === 'competition' ? `/competitions/${vacancyData.sourceId}` : `/partners/${vacancyData.sourceId}`}
            className="inline-flex items-center gap-2 transition-colors mb-8"
            style={{ color: 'rgba(255, 255, 255, 0.72)' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#FFF' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)' }}
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </Link>

          <div className="max-w-4xl">
            <h1 
              className={interTight.className}
              style={{
                color: '#FFF',
                fontFamily: 'Inter Tight, sans-serif',
                fontSize: '62px',
                fontStyle: 'normal',
                fontWeight: 400,
                lineHeight: '64px',
                letterSpacing: '-1.24px',
                marginBottom: '24px',
              }}
            >
              {vacancy.title}
            </h1>

            {/* Метаинформация */}
            <div className="flex flex-wrap gap-6 mb-8">
              {vacancy.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                  <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{vacancy.location}</span>
                </div>
              )}
              {vacancy.employmentType && (
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                  <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                    {employmentTypeLabels[vacancy.employmentType] || vacancy.employmentType}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{sourceName}</span>
              </div>
            </div>

            {/* Кнопка отклика */}
            <button
              onClick={() => setIsModalOpen(true)}
              style={{
                display: 'inline-flex',
                padding: '16px 24px',
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: '12px',
                background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                border: 'none',
                cursor: 'pointer',
                marginBottom: '24px',
              }}
            >
              <span
                style={{
                  color: '#FFF',
                  textAlign: 'center',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '17px',
                  fontStyle: 'normal',
                  fontWeight: 600,
                  lineHeight: '24px',
                  letterSpacing: '-0.204px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                Откликнуться
                <ArrowRight className="w-5 h-5" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Описание вакансии */}
      <section 
        className="py-20"
        style={{
          backgroundColor: '#0D0512',
        }}
      >
        <div className="page-container">
          <div className="max-w-4xl">
            <h2 
              className={`${interTight.className} text-3xl md:text-4xl letter-spacing-hero-title mb-6`}
              style={{
                color: '#FFF',
                fontFamily: 'Inter Tight, sans-serif',
                fontStyle: 'normal',
                fontWeight: 400,
                lineHeight: '1.15',
              }}
            >
              О вакансии
            </h2>
            <div 
              className="space-y-4 prose prose-invert max-w-none"
              style={{
                color: 'rgba(255, 255, 255, 0.72)',
                fontFamily: 'Inter, sans-serif',
                fontSize: '1rem',
                fontStyle: 'normal',
                fontWeight: 400,
                lineHeight: '1.5rem',
                letterSpacing: '-0.17px',
              }}
            >
              <p className="whitespace-pre-line">{vacancy.description}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Требования */}
      {vacancy.requirements && vacancy.requirements.length > 0 && (
        <section 
          className="py-20"
          style={{
            backgroundColor: '#0D0512',
          }}
        >
          <div className="page-container">
            <div className="max-w-4xl">
              <h2 
                className={`${interTight.className} text-3xl md:text-4xl letter-spacing-hero-title mb-6`}
                style={{
                  color: '#FFF',
                  fontFamily: 'Inter Tight, sans-serif',
                  fontStyle: 'normal',
                  fontWeight: 400,
                  lineHeight: '1.15',
                }}
              >
                Требования
              </h2>
              <div className="space-y-4">
                {vacancy.requirements.map((req, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-4 rounded-lg"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: '#34D399' }} />
                    <span style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{req}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Работодатель */}
      <section 
        className="py-20"
        style={{
          backgroundColor: '#0D0512',
        }}
      >
        <div className="page-container">
          <h2 
            className={`${interTight.className} text-3xl md:text-4xl letter-spacing-hero-title mb-8 text-center`}
            style={{
              color: '#FFF',
              fontFamily: 'Inter Tight, sans-serif',
              fontStyle: 'normal',
              fontWeight: 400,
              lineHeight: '1.15',
            }}
          >
            Работодатель
          </h2>
          <div className="max-w-4xl mx-auto">
            <div 
              className="rounded-xl p-8"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex flex-col md:flex-row items-center gap-6">
                {sourceImageUrl && (
                  <div 
                    className="w-32 h-32 flex items-center justify-center rounded-lg flex-shrink-0 overflow-hidden"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                    }}
                  >
                    <Image
                      src={sourceImageUrl}
                      alt={sourceName}
                      width={128}
                      height={128}
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex-1 text-center md:text-left">
                  <h3 
                    className={`${interTight.className} text-2xl mb-2`}
                    style={{
                      color: '#FFF',
                      fontFamily: 'Inter Tight, sans-serif',
                      fontStyle: 'normal',
                      fontWeight: 400,
                      lineHeight: '1.15',
                    }}
                  >
                    {sourceName}
                  </h3>
                  <Link
                    href={source === 'competition' ? `/competitions/${vacancyData.sourceId}` : `/partners/${vacancyData.sourceId}`}
                    className="inline-flex items-center gap-2"
                    style={{ color: '#A78BFA' }}
                  >
                    <span>Learn more о {source === 'competition' ? 'соревновании' : 'партнере'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section 
        className="py-20"
        style={{
          backgroundColor: '#0D0512',
        }}
      >
        <div className="page-container">
          <div className="max-w-4xl mx-auto text-center">
            <h2 
              className={`${interTight.className} text-3xl md:text-4xl letter-spacing-hero-title mb-6`}
              style={{
                color: '#FFF',
                fontFamily: 'Inter Tight, sans-serif',
                fontStyle: 'normal',
                fontWeight: 400,
                lineHeight: '1.15',
              }}
            >
              Готовы присоединиться к команде?
            </h2>
            <p 
              className="mb-8"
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
              Отправьте свое резюме и мы свяжемся с вами в ближайшее время
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              style={{
                display: 'inline-flex',
                padding: '16px 24px',
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: '12px',
                background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <span
                style={{
                  color: '#FFF',
                  textAlign: 'center',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '17px',
                  fontStyle: 'normal',
                  fontWeight: 600,
                  lineHeight: '24px',
                  letterSpacing: '-0.204px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                Откликнуться на вакансию
                <ArrowRight className="w-5 h-5" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Модальное окно отклика */}
      <ApplyVacancyModal
        vacancy={vacancy}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        applicationContext={applicationContext}
      />
    </div>
  )
}
