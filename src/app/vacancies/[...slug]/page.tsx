'use client'

import { useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { VacancyWithSource } from '@/entities/vacancy'
import { ArrowLeft, MapPin, Clock, Briefcase, ExternalLink } from 'lucide-react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { Header } from '@/widgets'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const employmentTypeLabels = {
  'full-time': 'Полная занятость',
  'part-time': 'Частичная занятость',
  'contract': 'Контракт',
  'remote': 'Удаленная работа',
}

export default function VacancyPage() {
  const params = useParams()
  const slug = params?.slug
  const [vacancyWithSource, setVacancyWithSource] = useState<VacancyWithSource | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  // Определяем ID вакансии из slug
  const vacancyId = Array.isArray(slug) ? slug[slug.length - 1] : slug
  
  useEffect(() => {
    const loadVacancy = async () => {
      if (!vacancyId) {
        setIsLoading(false)
        return
      }
      
      try {
        setIsLoading(true)
        // Пробуем загрузить вакансию через API
        const response = await fetch(`/api/vacancies/${vacancyId}`)
        
        if (response.ok) {
          const data = await response.json()
          setVacancyWithSource(data)
        } else {
          // Если не нашли по последнему сегменту, пробуем по полному пути (для /vacancies/promo/1)
          if (Array.isArray(slug) && slug.length > 1) {
            const fullPath = slug.join('/')
            const fullPathResponse = await fetch(`/api/vacancies/${fullPath}`)
            if (fullPathResponse.ok) {
              const fullPathData = await fullPathResponse.json()
              setVacancyWithSource(fullPathData)
            } else {
              setVacancyWithSource(null)
            }
          } else {
            setVacancyWithSource(null)
          }
        }
      } catch (error) {
        console.error('Error loading vacancy:', error)
        setVacancyWithSource(null)
      } finally {
        setIsLoading(false)
      }
    }
    
    loadVacancy()
  }, [vacancyId, slug])

  if (isLoading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <Header />
        <section className="py-20 page-section" style={{ backgroundColor: '#0D0512' }}>
          <div className="page-container">
            <div className="text-center py-12">
              <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Loading...</p>
            </div>
          </div>
        </section>
      </div>
    )
  }

  if (!vacancyWithSource) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <Header />
        <section className="py-20 page-section" style={{ backgroundColor: '#0D0512' }}>
          <div className="page-container">
            <Link
              href="/"
              className="inline-flex items-center gap-2 transition-colors mb-8"
              style={{ color: 'rgba(255, 255, 255, 0.72)' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#FFF' }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)' }}
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Вернуться на главную</span>
            </Link>
            <div 
              className="rounded-xl p-12 text-center"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <h1 
                className={`${interTight.className} text-3xl mb-4`}
                style={{
                  color: '#FFF',
                  fontFamily: 'Inter Tight, sans-serif',
                  fontWeight: 400,
                }}
              >
                Вакансия не найдена
              </h1>
              <p className="mb-6" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                К сожалению, вакансия с таким ID не существует.
              </p>
              <Link href="/">
                <span style={{ color: '#A78BFA' }} className="hover:underline">
                  Вернуться на главную
                </span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      <Header />
      <section className="py-20 page-section" style={{ backgroundColor: '#0D0512' }}>
        <div className="page-container">
          {/* Кнопка назад */}
          <Link
            href={vacancyWithSource.source === 'partner' ? `/partners/${vacancyWithSource.sourceId}` : vacancyWithSource.source === 'competition' ? `/competitions/${vacancyWithSource.sourceId}` : '/'}
            className="inline-flex items-center gap-2 transition-colors mb-8"
            style={{ color: 'rgba(255, 255, 255, 0.72)' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#FFF' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)' }}
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Вернуться назад</span>
          </Link>

          {/* Основная информация о вакансии */}
          <div 
            className="rounded-xl p-8 mb-6"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="flex items-start gap-4 mb-6">
              <div 
                className="w-16 h-16 flex items-center justify-center rounded-lg flex-shrink-0"
                style={{
                  backgroundColor: 'rgba(167, 139, 250, 0.2)',
                  border: '1px solid rgba(167, 139, 250, 0.3)',
                }}
              >
                <Briefcase className="w-8 h-8" style={{ color: '#A78BFA' }} />
              </div>
              <div className="flex-1">
                <h1 
                  className={`${interTight.className} text-3xl mb-2`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                    fontWeight: 400,
                  }}
                >
                  {vacancyWithSource.vacancy.title}
                </h1>
                <p className="text-sm mb-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                  {vacancyWithSource.source === 'partner' ? 'Партнер' : 'Соревнование'}: <span className="font-medium">{vacancyWithSource.sourceName}</span>
                </p>
                <div className="flex flex-wrap gap-4 text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                  {vacancyWithSource.vacancy.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{vacancyWithSource.vacancy.location}</span>
                    </div>
                  )}
                  {vacancyWithSource.vacancy.employmentType && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{employmentTypeLabels[vacancyWithSource.vacancy.employmentType]}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Описание */}
            <div className="mb-6">
              <h2 
                className={`${interTight.className} text-xl mb-3`}
                style={{
                  color: '#FFF',
                  fontFamily: 'Inter Tight, sans-serif',
                  fontWeight: 400,
                }}
              >
                Описание
              </h2>
              <p className="text-base leading-relaxed" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                {vacancyWithSource.vacancy.description}
              </p>
            </div>

            {/* Требования */}
            {vacancyWithSource.vacancy.requirements && vacancyWithSource.vacancy.requirements.length > 0 && (
              <div className="mb-6">
                <h2 
                  className={`${interTight.className} text-xl mb-3`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                    fontWeight: 400,
                  }}
                >
                  Требования
                </h2>
                <ul className="space-y-2">
                  {vacancyWithSource.vacancy.requirements.map((req, index) => (
                    <li key={index} className="flex items-start gap-3" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                      <span className="mt-1" style={{ color: '#A78BFA' }}>•</span>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Ссылка на вакансию */}
            {vacancyWithSource.vacancy.link && (
              <div className="mt-6">
                <a
                  href={vacancyWithSource.vacancy.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all"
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
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
