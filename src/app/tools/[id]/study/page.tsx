'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { getCourseById, getLessonsByCourseId } from '@/entities/course'
import { Button } from '@/shared/ui'
import {
  ArrowLeft,
  BookOpen,
  Clock,
  CheckCircle,
  Circle,
  PlayCircle,
  FileText,
  Video,
  Code,
  ExternalLink,
  ChevronRight,
} from 'lucide-react'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

export default function CourseStudyPage() {
  const params = useParams()
  const router = useRouter()
  const { status } = useSession()
  const courseId = params?.id as string | undefined
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(true)

  // Редирект неавторизованных на страницу вхоyes с возвратом сюyes после авторизации
  useEffect(() => {
    if (status === 'unauthenticated' && courseId) {
      router.replace(`/auth?callbackUrl=${encodeURIComponent(`/tools/${courseId}/study`)}`)
    }
  }, [status, courseId, router])

  // Загрузка прогресса пользователя и автоматическая запись на курс
  useEffect(() => {
    if (status !== 'authenticated' || !courseId) return

    const loadProgressAndEnroll = async () => {
      try {
        // Сначала пытаемся записаться на курс (если уже записаны - API вернёт ошибку, это нормально)
        await fetch('/api/profile/courses', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ courseId }),
        })

        // Загружаем детальный прогресс по курсу
        const progressResponse = await fetch(`/api/profile/courses/progress?courseId=${courseId}`)
        if (progressResponse.ok) {
          const progressData = await progressResponse.json()
          if (progressData.completedLessons && Array.isArray(progressData.completedLessons)) {
            setCompletedLessons(new Set(progressData.completedLessons))
          }
        }
      } catch (error) {
        console.error('Error loading progress:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadProgressAndEnroll()
  }, [status, courseId])

  if (!courseId || status === 'loading' || status === 'unauthenticated' || isLoading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <section className="py-20 page-section" style={{ backgroundColor: '#0D0512', marginTop: '40px' }}>
          <div className="page-container">
            <div className="text-center py-12">
              <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                {status === 'loading' || status === 'unauthenticated' ? 'Redirecting...' : 'Loading...'}
              </p>
            </div>
          </div>
        </section>
      </div>
    )
  }

  const course = getCourseById(courseId)
  const lessons = getLessonsByCourseId(courseId)

  // Группировка lessons по секциям
  const sections = [
    { number: 1, title: 'Introduction to the course' },
    { number: 2, title: 'Lecture 1: Algorithmic Trend-Following' },
    { number: 3, title: 'Lecture 2: Evaluation of investment strategies' },
    { number: 4, title: 'Lecture 3: Data preparation' },
    { number: 5, title: 'Lecture 4: Optimizing Parameters' },
    { number: 6, title: 'Lecture 5: Return Prediction' },
    { number: 7, title: 'Lecture 6: Cross-sectional momentum' },
    { number: 8, title: 'Lecture 7: Statistical Arbitrage' },
    { number: 9, title: 'Lecture 8: Model Complexity and Overfitting' },
    { number: 10, title: 'Lecture 9: Strategy Aggregation' },
  ]

  const lessonsBySection = sections.map(section => {
    const sectionLessons = lessons.filter(lesson => {
      const lessonSection = parseInt(lesson.id.split('.')[0])
      return lessonSection === section.number
    })
    return {
      ...section,
      lessons: sectionLessons,
    }
  }).filter(section => section.lessons.length > 0)

  if (!course) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <section className="py-20 page-section" style={{ backgroundColor: '#0D0512', marginTop: '40px' }}>
          <div className="page-container">
            <Link
              href="/tools"
              className="inline-flex items-center gap-2 transition-colors mb-8"
              style={{ color: 'rgba(255, 255, 255, 0.72)' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#FFF' }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)' }}
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to tools</span>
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
                Course not found
              </h1>
              <p className="mb-6" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                Sorry, no course exists with this ID.
              </p>
              <Link href="/tools">
                <span style={{ color: '#A78BFA' }} className="hover:underline">
                  Back to tools list
                </span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    )
  }

  const handleLessonClick = (lessonId: string) => {
    router.push(`/tools/${courseId}/study/${lessonId}`)
  }

  const progress = lessons.length > 0 
    ? Math.round((completedLessons.size / lessons.length) * 100)
    : 0

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      <section className="py-20 page-section" style={{ backgroundColor: '#0D0512', marginTop: '40px' }}>
        <div className="page-container">
          {/* Кнопка назад */}
          <Link
            href={`/tools/${courseId}`}
            className="inline-flex items-center gap-2 transition-colors mb-8"
            style={{ color: 'rgba(255, 255, 255, 0.72)' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#FFF' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)' }}
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to course</span>
          </Link>

          {/* Заголовок курса */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <span
                className="px-3 py-1.5 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#FFF',
                }}
              >
                {course.category}
              </span>
              <span
                className="px-3 py-1.5 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#FFF',
                }}
              >
                Active
              </span>
            </div>
            <h1 
              className={`${interTight.className} text-3xl md:text-4xl letter-spacing-hero-title mb-4`}
              style={{
                color: '#FFF',
                fontFamily: 'Inter Tight, sans-serif',
                fontStyle: 'normal',
                fontWeight: 400,
                lineHeight: '1.15',
              }}
            >
              {course.title}
            </h1>
            <p 
              className="text-lg mb-6"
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
              {course.shortDescription}
            </p>

            {/* Learning progress */}
            <div 
              className="mb-6 rounded-xl p-6"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 
                  className="text-lg font-semibold"
                  style={{ color: '#FFF' }}
                >
                  Learning progress
                </h2>
                <span className="text-sm font-medium" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                  {completedLessons.size} of {lessons.length} lessons
                </span>
              </div>
              <div className="w-full rounded-full h-3 mb-2" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                <div
                  className="h-3 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${progress}%`,
                    background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                  }}
                />
              </div>
              <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{progress}% complete</p>
            </div>
          </div>

          {/* Lessons list по секциям */}
          <div className="mb-8">
            <h2 
              className={`${interTight.className} text-2xl mb-6`}
              style={{
                color: '#FFF',
                fontFamily: 'Inter Tight, sans-serif',
                fontWeight: 400,
              }}
            >
              Course lessons
            </h2>
            <div className="space-y-8">
              {lessonsBySection.map((section, sectionIndex) => {
                let lessonGlobalIndex = 0
                // Подсчитываем глобальный индекс для lessons at предыдущих секциях
                for (let i = 0; i < sectionIndex; i++) {
                  lessonGlobalIndex += lessonsBySection[i].lessons.length
                }

                return (
                  <div key={section.number} className="space-y-4">
                    {/* Заголовок секции */}
                    <div 
                      className="rounded-xl p-4"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                      }}
                    >
                      <h3 
                        className={`${interTight.className} text-lg font-semibold`}
                        style={{
                          color: '#FFF',
                          fontFamily: 'Inter Tight, sans-serif',
                          fontWeight: 400,
                        }}
                      >
                        Section {section.number}: {section.title}
                      </h3>
                    </div>

                    {/* Уроки at секции */}
                    <div className="space-y-4 ml-4">
                      {section.lessons.map((lesson, lessonIndex) => {
                        const globalIndex = lessonGlobalIndex + lessonIndex
                        const isCompleted = completedLessons.has(lesson.id)
                        const hasTest = !!lesson.test

                        return (
                          <div
                            key={lesson.id}
                            className="transition-all duration-300 cursor-pointer rounded-xl"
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
                            onClick={() => handleLessonClick(lesson.id)}
                          >
                            <div className="p-6">
                              <div className="flex items-start gap-4">
                                {/* Номер урока */}
                                <div 
                                  className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center"
                                  style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
                                >
                                  {isCompleted ? (
                                    <CheckCircle className="w-6 h-6" style={{ color: '#34D399' }} />
                                  ) : (
                                    <span className="text-lg font-semibold" style={{ color: '#FFF' }}>
                                      {globalIndex + 1}
                                    </span>
                                  )}
                                </div>

                                {/* Контент урока */}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between gap-4 mb-2">
                                    <div className="flex-1">
                                      <h3 
                                        className={`${interTight.className} text-xl font-semibold mb-1`}
                                        style={{
                                          color: '#FFF',
                                          fontFamily: 'Inter Tight, sans-serif',
                                          fontWeight: 400,
                                        }}
                                      >
                                        {lesson.title}
                                      </h3>
                                      <p className="mb-3" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{lesson.description}</p>
                                    </div>
                                    <ChevronRight className="w-5 h-5 flex-shrink-0 mt-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                                  </div>

                                  {/* Метаданные урока */}
                                  <div className="flex items-center gap-4 flex-wrap">
                                    {lesson.duration && (
                                      <div className="flex items-center gap-1.5 text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                                        <Clock className="w-4 h-4" />
                                        <span>{lesson.duration}</span>
                                      </div>
                                    )}
                                    {hasTest && (
                                      <span
                                        className="px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1"
                                        style={{
                                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                          border: '1px solid rgba(255, 255, 255, 0.1)',
                                          color: '#FFF',
                                        }}
                                      >
                                        <FileText className="w-3 h-3" />
                                        Quiz
                                      </span>
                                    )}
                                    {lesson.videoUrl && (
                                      <span
                                        className="px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1"
                                        style={{
                                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                          border: '1px solid rgba(255, 255, 255, 0.1)',
                                          color: '#FFF',
                                        }}
                                      >
                                        <Video className="w-3 h-3" />
                                        Video
                                      </span>
                                    )}
                                    {lesson.resources && lesson.resources.length > 0 && (
                                      <span
                                        className="px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1"
                                        style={{
                                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                          border: '1px solid rgba(255, 255, 255, 0.1)',
                                          color: '#FFF',
                                        }}
                                      >
                                        <FileText className="w-3 h-3" />
                                        {lesson.resources.length} materials
                                      </span>
                                    )}
                                  </div>

                                  {/* Ресурсы урока */}
                                  {lesson.resources && lesson.resources.length > 0 && (
                                    <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                                      <div className="flex flex-wrap gap-2">
                                        {lesson.resources.map((resource, idx) => {
                                          const iconMap = {
                                            document: FileText,
                                            video: Video,
                                            code: Code,
                                            link: ExternalLink,
                                          }
                                          const Icon = iconMap[resource.type] || FileText

                                          return (
                                            <a
                                              key={idx}
                                              href={resource.url}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              onClick={(e) => e.stopPropagation()}
                                              className="inline-flex items-center gap-1.5 text-sm hover:underline"
                                              style={{ color: '#A78BFA' }}
                                            >
                                              <Icon className="w-4 h-4" />
                                              {resource.title}
                                            </a>
                                          )
                                        })}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>

            {lessons.length === 0 && (
              <div 
                className="rounded-xl p-12 text-center"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <BookOpen className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                <h3 
                  className={`${interTight.className} text-xl font-semibold mb-2`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                    fontWeight: 400,
                  }}
                >
                  Lessons not added yet
                </h3>
                <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                  Lessons for this course will be added later.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
