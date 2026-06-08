'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import Image from 'next/image'
import { getCourseById, getLessonById, getNextLesson, getLessonsByCourseId } from '@/entities/course'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  FileText,
  Video,
  Code,
  ExternalLink,
  Trophy,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import { Inter, Inter_Tight } from '@/shared/lib/app-fonts'

const inter = Inter({ subsets: ['latin', 'cyrillic'] })
const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

export default function LessonPage() {
  const params = useParams()
  const router = useRouter()
  const { status } = useSession()
  const courseId = params?.id as string | undefined
  const lessonId = params?.lessonId as string | undefined

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string | string[]>>({})
  const [testSubmitted, setTestSubmitted] = useState(false)
  const [testScore, setTestScore] = useState<number | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [savedTestResult, setSavedTestResult] = useState<any>(null)
  const [isLoadingProgress, setIsLoadingProgress] = useState(true)

  // Редирект неавторизованных на страницу вхоyes с возвратом сюyes после авторизации
  useEffect(() => {
    if (status === 'unauthenticated' && courseId && lessonId) {
      router.replace(`/auth?callbackUrl=${encodeURIComponent(`/tools/${courseId}/study/${lessonId}`)}`)
    }
  }, [status, courseId, lessonId, router])

  // Загрузка сохранённого прогресса (atключая результаты тестоat)
  useEffect(() => {
    if (status !== 'authenticated' || !courseId || !lessonId) return

    const loadProgress = async () => {
      try {
        const response = await fetch(`/api/profile/courses/progress?courseId=${courseId}`)
        if (response.ok) {
          const data = await response.json()
          // Проверяем, есть ли сохранённый результат теста для этого урока
          if (data.testResults && data.testResults[lessonId]) {
            const savedResult = data.testResults[lessonId]
            setSavedTestResult(savedResult)
            setTestScore(savedResult.score)
            setTestSubmitted(true)
            if (savedResult.answers) {
              setSelectedAnswers(savedResult.answers)
            }
          }
        }
      } catch (error) {
        console.error('Error loading progress:', error)
      } finally {
        setIsLoadingProgress(false)
      }
    }

    loadProgress()
  }, [status, courseId, lessonId])

  // Отмечаем урок как просмотренный и обновляем lastLessonId при загрузке страницы
  useEffect(() => {
    if (status !== 'authenticated' || !courseId || !lessonId) return

    const markLessonAsViewed = async () => {
      try {
        // Получаем текущий прогресс для расчёта нового процента
        const progressResponse = await fetch(`/api/profile/courses/progress?courseId=${courseId}`)
        let completedLessons: string[] = []
        if (progressResponse.ok) {
          const progressData = await progressResponse.json()
          completedLessons = progressData.completedLessons || []
        }
        
        // Добавляем текущий урок если его ещё no
        if (!completedLessons.includes(lessonId)) {
          completedLessons.push(lessonId)
        }
        
        // Рассчитываем общий прогресс
        const allLessons = getLessonsByCourseId(courseId)
        const progressPercent = allLessons.length > 0 
          ? Math.round((completedLessons.length / allLessons.length) * 100) 
          : 0

        await fetch('/api/profile/courses', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            courseId,
            completedLessonId: lessonId,
            progress: progressPercent,
            lastLessonId: lessonId, // Сохраняем последний просмотренный урок
          }),
        })
      } catch (error) {
        console.error('Error marking lesson as viewed:', error)
      }
    }

    // Небольшая задержка Thобы убедиться Thо пользователь действительно просматривает урок
    const timer = setTimeout(markLessonAsViewed, 3000)
    return () => clearTimeout(timer)
  }, [status, courseId, lessonId])

  if (!courseId || !lessonId || status === 'loading' || status === 'unauthenticated' || isLoadingProgress) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#000000' }}>
        <section 
          className="py-20"
          style={{ 
            paddingLeft: 'clamp(40px, 10vw, 155px)',
            paddingRight: 'clamp(40px, 10vw, 155px)',
            paddingTop: '100px',
          }}
        >
          <div style={{ maxWidth: '1130px', margin: '0 auto' }}>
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
  const lesson = getLessonById(lessonId)
  const nextLesson = getNextLesson(courseId, lessonId)

  if (!course || !lesson) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#000000' }}>
        <section 
          className="py-20"
          style={{ 
            paddingLeft: 'clamp(40px, 10vw, 155px)',
            paddingRight: 'clamp(40px, 10vw, 155px)',
            paddingTop: '100px',
          }}
        >
          <div style={{ maxWidth: '1130px', margin: '0 auto' }}>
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
              className="rounded-lg p-12 text-center"
              style={{ backgroundColor: '#151519' }}
            >
              <h1 
                className={`${inter.className} mb-4`}
                style={{
                  color: '#FFFFFF',
                  fontSize: '40px',
                  fontWeight: 500,
                  lineHeight: '48px',
                  letterSpacing: '-0.8px',
                }}
              >
                Lesson not found
              </h1>
              <p 
                className={`${inter.className} mb-6`}
                style={{ 
                  color: 'rgba(255, 255, 255, 0.72)',
                  fontSize: '18px',
                  fontWeight: 500,
                  lineHeight: '32px',
                }}
              >
                Sorry, no lesson exists with this ID.
              </p>
              <Link href={`/tools/${courseId}/study`}>
                <span 
                  style={{ 
                    background: 'linear-gradient(90deg, rgb(255, 149, 0) 0%, rgb(255, 137, 0) 40%, rgb(242, 61, 0) 56%, rgb(165, 90, 255) 90%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }} 
                  className="hover:opacity-80"
                >
                  Back to lessons list
                </span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    )
  }

  const handleAnswerChange = (questionId: string, answer: string | string[]) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }))
  }

  const handleTestSubmit = async () => {
    if (!lesson.test || !courseId || !lessonId) return

    let score = 0
    let totalPoints = 0

    lesson.test.questions.forEach((question) => {
      totalPoints += question.points
      const userAnswer = selectedAnswers[question.id]
      const correctAnswer = question.correctAnswer

      if (question.type === 'multiple-choice') {
        const userAnswers = Array.isArray(userAnswer) ? userAnswer : []
        const correctAnswers = Array.isArray(correctAnswer) ? correctAnswer : []
        if (
          userAnswers.length === correctAnswers.length &&
          userAnswers.every((ans) => correctAnswers.includes(ans))
        ) {
          score += question.points
        }
      } else {
        if (userAnswer === correctAnswer) {
          score += question.points
        }
      }
    })

    const percentage = Math.round((score / totalPoints) * 100)
    const passed = lesson.test.passingScore ? percentage >= lesson.test.passingScore : true

    // Сохраняем результат теста на сервер
    try {
      // Получаем текущий прогресс для расчёта нового процента
      const progressResponse = await fetch(`/api/profile/courses/progress?courseId=${courseId}`)
      let completedLessons: string[] = []
      if (progressResponse.ok) {
        const progressData = await progressResponse.json()
        completedLessons = progressData.completedLessons || []
      }
      
      // Добавляем текущий урок если его ещё no
      if (!completedLessons.includes(lessonId)) {
        completedLessons.push(lessonId)
      }
      
      // Рассчитываем общий прогресс
      const allLessons = getLessonsByCourseId(courseId)
      const progressPercent = allLessons.length > 0 
        ? Math.round((completedLessons.length / allLessons.length) * 100) 
        : 0

      await fetch('/api/profile/courses', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          courseId,
          completedLessonId: lessonId,
          progress: progressPercent,
          lastLessonId: lessonId,
          testResult: {
            lessonId,
            score: percentage,
            passed,
            answers: selectedAnswers,
          },
        }),
      })
    } catch (error) {
      console.error('Error saving test result:', error)
    }

    setTestScore(percentage)
    setTestSubmitted(true)
  }

  // Определяем, является ли текущий урок тестом
  const isTestLesson = lesson.title === 'Test' && lesson.test

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: '#000000' }}>
      {/* Background gradient blur */}
      <div 
        className="absolute pointer-events-none"
        style={{
          left: '-590px',
          top: '-697px',
          width: '2474px',
          height: '9389px',
          opacity: 0.3,
          background: 'radial-gradient(ellipse at center, rgba(128, 31, 219, 0.4) 0%, transparent 70%)',
          transform: 'rotate(90deg)',
          zIndex: 0,
        }}
      />
      
      <section 
        className="relative py-12"
        style={{ 
          paddingLeft: 'clamp(40px, 10vw, 155px)',
          paddingRight: 'clamp(40px, 10vw, 155px)',
          paddingTop: '100px',
          zIndex: 1,
        }}
      >
        <div style={{ maxWidth: '1130px', margin: '0 auto' }}>
          {/* Навигация */}
          <div className="flex items-center justify-between mb-8">
            <Link
              href={`/tools/${courseId}/study`}
              className="inline-flex items-center gap-2 transition-colors"
              style={{ color: 'rgba(255, 255, 255, 0.72)' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#FFF' }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)' }}
            >
              <ArrowLeft className="w-5 h-5" />
              <span className={inter.className} style={{ fontSize: '16px', fontWeight: 500 }}>Back to lessons</span>
            </Link>

            <div className="flex items-center gap-3">
              {nextLesson && (
                <Link href={`/tools/${courseId}/study/${nextLesson.id}`}>
                  <button
                    className={`${inter.className} flex items-center gap-2 transition-all`}
                    style={{
                      padding: '16px 24px',
                      borderRadius: '8px',
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFFFFF',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '17px',
                      fontWeight: 600,
                      lineHeight: '24px',
                      letterSpacing: '-0.204px',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1'
                    }}
                  >
                    Next lesson
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
              )}
            </div>
          </div>

          {/* Шапка урока с баннером (скрыта для тестоat) */}
          {!isTestLesson && (
            <div className="flex flex-col items-center gap-6 mb-10">
              {/* Баннер */}
              <div 
                className="w-full overflow-hidden rounded-lg"
                style={{ 
                  maxWidth: '1130px',
                  height: '380px',
                  backgroundColor: '#151519',
                }}
              >
                <Image
                  src="/courses/lesson-banner.png"
                  alt={lesson.title}
                  width={1130}
                  height={380}
                  className="w-full h-full object-cover rounded-lg"
                  priority
                />
              </div>

              {/* Заголовок и длительность */}
              <div className="flex flex-col items-center gap-4 w-full" style={{ maxWidth: '1130px' }}>
                <h1 
                  className={interTight.className}
                  style={{
                    color: '#FFFFFF',
                    fontSize: '52px',
                    fontWeight: 400,
                    lineHeight: '56px',
                    letterSpacing: '-1.04px',
                    textAlign: 'center',
                  }}
                >
                  {lesson.title}
                </h1>
                
                {lesson.duration && (
                  <div className="flex items-center gap-2">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20ZM12.5 7H11V13L16.25 16.15L17 14.92L12.5 12.25V7Z" fill="white"/>
                    </svg>
                    <span 
                      className={inter.className}
                      style={{
                        color: '#FFFFFF',
                        fontSize: '24px',
                        fontWeight: 400,
                        lineHeight: '56px',
                        letterSpacing: '-0.48px',
                      }}
                    >
                      {lesson.duration}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Контент урока (скрыт для тестоat) */}
          {!isTestLesson && (
          <div className="flex flex-col gap-10">
            <div
              className={`${inter.className} lesson-content`}
              style={{ color: 'rgba(255, 255, 255, 0.72)' }}
              dangerouslySetInnerHTML={{ __html: lesson.content }}
            />
            <style jsx global>{`
              .lesson-content > div {
                background-color: #151519 !important;
                border-radius: 8px !important;
                padding: 40px !important;
                padding-bottom: 60px !important;
                margin-bottom: 40px !important;
                border: none !important;
              }
              .lesson-content h2 {
                color: #FFFFFF !important;
                font-family: 'Inter', sans-serif !important;
                font-size: 40px !important;
                font-weight: 500 !important;
                line-height: 48px !important;
                letter-spacing: -0.8px !important;
                margin-bottom: 26px !important;
                margin-top: 0 !important;
              }
              .lesson-content p {
                color: rgba(255, 255, 255, 0.72) !important;
                font-family: 'Inter', sans-serif !important;
                font-size: 18px !important;
                font-weight: 500 !important;
                line-height: 32px !important;
                letter-spacing: 0.36px !important;
                margin-bottom: 0 !important;
              }
              .lesson-content p + p {
                margin-top: 0 !important;
              }
              .lesson-content a {
                background: linear-gradient(90deg, rgb(255, 149, 0) 0%, rgb(255, 137, 0) 40%, rgb(242, 61, 0) 56%, rgb(165, 90, 255) 90%);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
                text-decoration: underline !important;
                text-decoration-color: rgb(242, 61, 0) !important;
              }
              .lesson-content a:hover {
                opacity: 0.8;
              }
              .lesson-content div[style*="monospace"], 
              .lesson-content div[style*="Courier"] {
                background-color: rgba(192, 192, 204, 0.16) !important;
                border-radius: 8px !important;
                padding: 16px !important;
                border: none !important;
                margin: 16px 0 !important;
                width: fit-content !important;
                min-width: 320px !important;
              }
              .lesson-content div[style*="monospace"] p,
              .lesson-content div[style*="Courier"] p {
                font-family: 'Inter', sans-serif !important;
                font-size: 16px !important;
                color: rgba(164, 164, 178, 1) !important;
                text-align: left !important;
                line-height: 24px !important;
              }
              .lesson-content img {
                border: 1px solid #4b4b4b !important;
                border-radius: 8px !important;
                width: 80% !important;
                max-width: 850px !important;
                margin: 40px auto !important;
                display: block !important;
              }
              .lesson-content em {
                font-style: italic;
                color: rgba(255, 255, 255, 0.72) !important;
              }
              .lesson-content sub {
                color: rgba(255, 255, 255, 0.72) !important;
              }
            `}</style>
          </div>
          )}

          {/* Ресурсы урока (скрыты для тестоat) */}
          {!isTestLesson && lesson.resources && lesson.resources.length > 0 && (
            <div 
              className="rounded-lg"
              style={{
                backgroundColor: '#151519',
                padding: '40px',
                paddingBottom: '60px',
              }}
            >
              <h2 
                className={`${inter.className} mb-6`}
                style={{
                  color: '#FFFFFF',
                  fontSize: '40px',
                  fontWeight: 500,
                  lineHeight: '48px',
                  letterSpacing: '-0.8px',
                }}
              >
                Additional materials
              </h2>
              <div className="flex flex-col gap-3">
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
                      className="flex items-center gap-3 p-4 rounded-lg transition-all"
                      style={{
                        backgroundColor: 'rgba(192, 192, 204, 0.16)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(192, 192, 204, 0.24)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(192, 192, 204, 0.16)'
                      }}
                    >
                      <Icon className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                      <span 
                        className={inter.className}
                        style={{ 
                          color: 'rgba(255, 255, 255, 0.72)', 
                          fontSize: '18px',
                          fontWeight: 500,
                          lineHeight: '24px',
                          letterSpacing: '0.36px',
                        }}
                      >
                        {resource.title}
                      </span>
                      <ExternalLink className="w-4 h-4 ml-auto" style={{ color: 'rgba(255, 255, 255, 0.5)' }} />
                    </a>
                  )
                })}
              </div>
            </div>
          )}

          {/* Quiz - Пошаговый дизайн at тёмной теме */}
          {lesson.test && !testSubmitted && (
            <div className="mb-8">
              {/* Заголовок теста */}
              <h1 
                className={`${inter.className} mb-2`}
                style={{
                  color: '#FFFFFF',
                  fontSize: '40px',
                  fontWeight: 500,
                  lineHeight: '48px',
                  letterSpacing: '-0.8px',
                }}
              >
                {lesson.test.title}
              </h1>
              {lesson.test.description && (
                <p 
                  className={`${inter.className} mb-8`}
                  style={{ 
                    color: 'rgba(255, 255, 255, 0.72)',
                    fontSize: '18px',
                    fontWeight: 500,
                    lineHeight: '32px',
                    letterSpacing: '0.36px',
                  }}
                >
                  {lesson.test.description}
                </p>
              )}

              {/* Карточка вопроса */}
              <div 
                className="rounded-lg p-10 relative overflow-hidden"
                style={{ backgroundColor: '#151519' }}
              >
                {/* Левый градиентный акцент */}
                <div 
                  className="absolute left-0 top-0 bottom-0 w-1"
                  style={{
                    background: 'linear-gradient(180deg, #FEDA3B 0%, #EF5541 50%, #801FDB 100%)',
                  }}
                />

                {(() => {
                  const question = lesson.test!.questions[currentQuestionIndex]
                  const userAnswer = selectedAnswers[question.id]
                  
                  return (
                    <div className="relative">
                      {/* Текст вопроса */}
                      <p 
                        className={`${inter.className} mb-8`}
                        style={{ 
                          color: '#FFFFFF',
                          fontSize: '28px',
                          fontWeight: 500,
                          lineHeight: '32px',
                          letterSpacing: '-0.504px',
                        }}
                      >
                        {question.question}
                      </p>

                      {/* Варианты ответоat */}
                      {question.type === 'single-choice' && question.options && (
                        <div className="flex flex-col gap-3">
                          {question.options.map((option, optIndex) => {
                            const isSelected = userAnswer === option
                            
                            return (
                              <label
                                key={optIndex}
                                className="flex items-center gap-4 p-4 rounded-lg cursor-pointer transition-all duration-200"
                                style={{
                                  backgroundColor: isSelected ? 'rgba(128, 31, 219, 0.2)' : 'rgba(192, 192, 204, 0.16)',
                                  border: isSelected ? '2px solid rgba(128, 31, 219, 0.5)' : '2px solid transparent',
                                }}
                                onMouseEnter={(e) => {
                                  if (!isSelected) {
                                    e.currentTarget.style.backgroundColor = 'rgba(192, 192, 204, 0.24)'
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (!isSelected) {
                                    e.currentTarget.style.backgroundColor = 'rgba(192, 192, 204, 0.16)'
                                  }
                                }}
                              >
                                {/* Кастомный радио-кружок */}
                                <div 
                                  className="flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all"
                                  style={{
                                    borderColor: isSelected ? '#801FDB' : 'rgba(255, 255, 255, 0.4)',
                                    backgroundColor: isSelected ? '#801FDB' : 'transparent',
                                  }}
                                >
                                  {isSelected && (
                                    <div className="w-2 h-2 rounded-full bg-white" />
                                  )}
                                </div>
                                <input
                                  type="radio"
                                  name={question.id}
                                  value={option}
                                  checked={isSelected}
                                  onChange={() => handleAnswerChange(question.id, option)}
                                  className="sr-only"
                                />
                                <span 
                                  className={`${inter.className} flex-1`}
                                  style={{ 
                                    color: 'rgba(255, 255, 255, 0.72)',
                                    fontSize: '18px',
                                    fontWeight: 500,
                                    lineHeight: '24px',
                                  }}
                                >
                                  {option}
                                </span>
                              </label>
                            )
                          })}
                        </div>
                      )}

                      {question.type === 'multiple-choice' && question.options && (
                        <div className="flex flex-col gap-3">
                          {question.options.map((option, optIndex) => {
                            const userAnswers = Array.isArray(userAnswer) ? userAnswer : []
                            const isSelected = userAnswers.includes(option)

                            return (
                              <label
                                key={optIndex}
                                className="flex items-center gap-4 p-4 rounded-lg cursor-pointer transition-all duration-200"
                                style={{
                                  backgroundColor: isSelected ? 'rgba(128, 31, 219, 0.2)' : 'rgba(192, 192, 204, 0.16)',
                                  border: isSelected ? '2px solid rgba(128, 31, 219, 0.5)' : '2px solid transparent',
                                }}
                                onMouseEnter={(e) => {
                                  if (!isSelected) {
                                    e.currentTarget.style.backgroundColor = 'rgba(192, 192, 204, 0.24)'
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (!isSelected) {
                                    e.currentTarget.style.backgroundColor = 'rgba(192, 192, 204, 0.16)'
                                  }
                                }}
                              >
                                {/* Кастомный чекбокс */}
                                <div 
                                  className="flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all"
                                  style={{
                                    borderColor: isSelected ? '#801FDB' : 'rgba(255, 255, 255, 0.4)',
                                    backgroundColor: isSelected ? '#801FDB' : 'transparent',
                                  }}
                                >
                                  {isSelected && (
                                    <CheckCircle className="w-3 h-3 text-white" />
                                  )}
                                </div>
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={(e) => {
                                    const currentAnswers = Array.isArray(userAnswer)
                                      ? userAnswer
                                      : []
                                    if (e.target.checked) {
                                      handleAnswerChange(question.id, [...currentAnswers, option])
                                    } else {
                                      handleAnswerChange(
                                        question.id,
                                        currentAnswers.filter((a) => a !== option)
                                      )
                                    }
                                  }}
                                  className="sr-only"
                                />
                                <span 
                                  className={`${inter.className} flex-1`}
                                  style={{ 
                                    color: 'rgba(255, 255, 255, 0.72)',
                                    fontSize: '18px',
                                    fontWeight: 500,
                                    lineHeight: '24px',
                                  }}
                                >
                                  {option}
                                </span>
                              </label>
                            )
                          })}
                        </div>
                      )}

                      {question.type === 'text' && (
                        <textarea
                          value={typeof userAnswer === 'string' ? userAnswer : ''}
                          onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                          className="w-full p-4 rounded-xl transition-all duration-200"
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            color: '#FFF',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '1rem',
                            outline: 'none',
                          }}
                          rows={4}
                          placeholder="Enter your answer..."
                          onFocus={(e) => {
                            e.currentTarget.style.borderColor = 'rgba(96, 165, 250, 0.5)'
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                          }}
                          onBlur={(e) => {
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                          }}
                        />
                      )}

                      {/* Progress и навигация */}
                      <div className="mt-10 pt-6" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                        <div className="flex items-center justify-between">
                          {/* Progress бар */}
                          <div className="flex items-center gap-4 flex-1">
                            <div 
                              className="flex-1 h-1.5 rounded-full overflow-hidden"
                              style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
                            >
                              <div 
                                className="h-full rounded-full transition-all duration-500 ease-out"
                                style={{ 
                                  width: `${((currentQuestionIndex + 1) / lesson.test!.questions.length) * 100}%`,
                                  background: 'linear-gradient(90deg, #FEDA3B 0%, #EF5541 50%, #801FDB 100%)',
                                }}
                              />
                            </div>
                            <span 
                              className="text-sm font-medium whitespace-nowrap"
                              style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                            >
                              {currentQuestionIndex + 1}/{lesson.test!.questions.length}
                            </span>
                          </div>

                          {/* Кнопка */}
                          <div className="ml-6">
                            {currentQuestionIndex < lesson.test!.questions.length - 1 ? (
                              <button
                                onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                                disabled={!selectedAnswers[question.id]}
                                className="px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2"
                                style={{
                                  background: selectedAnswers[question.id] 
                                    ? 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)'
                                    : 'rgba(255, 255, 255, 0.1)',
                                  color: selectedAnswers[question.id] ? '#FFF' : 'rgba(255, 255, 255, 0.4)',
                                  cursor: selectedAnswers[question.id] ? 'pointer' : 'not-allowed',
                                  fontFamily: 'Inter, sans-serif',
                                }}
                                onMouseEnter={(e) => {
                                  if (selectedAnswers[question.id]) {
                                    e.currentTarget.style.opacity = '0.9'
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.opacity = '1'
                                }}
                              >
                                Next
                                <ArrowRight className="w-4 h-4" />
                              </button>
                            ) : (
                              <button
                                onClick={handleTestSubmit}
                                disabled={!selectedAnswers[question.id]}
                                className="px-6 py-3 rounded-xl font-semibold transition-all duration-200"
                                style={{
                                  background: selectedAnswers[question.id] 
                                    ? 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)'
                                    : 'rgba(255, 255, 255, 0.1)',
                                  color: selectedAnswers[question.id] ? '#FFF' : 'rgba(255, 255, 255, 0.4)',
                                  cursor: selectedAnswers[question.id] ? 'pointer' : 'not-allowed',
                                  fontFamily: 'Inter, sans-serif',
                                }}
                                onMouseEnter={(e) => {
                                  if (selectedAnswers[question.id]) {
                                    e.currentTarget.style.opacity = '0.9'
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.opacity = '1'
                                }}
                              >
                                Complete testing
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Навигация назад */}
                        {currentQuestionIndex > 0 && (
                          <button
                            onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                            className="mt-4 text-sm flex items-center gap-1 transition-colors"
                            style={{ color: 'rgba(255, 255, 255, 0.6)' }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.color = '#FFF'
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)'
                            }}
                          >
                            <ArrowLeft className="w-4 h-4" />
                            Previous question
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })()}
              </div>
            </div>
          )}

          {/* Результаты теста */}
          {lesson.test && testSubmitted && (
            <div className="mb-8">
              <h1 
                className={`${inter.className} mb-8`}
                style={{
                  color: '#FFFFFF',
                  fontSize: '40px',
                  fontWeight: 500,
                  lineHeight: '48px',
                  letterSpacing: '-0.8px',
                }}
              >
                Test Results
              </h1>

              {/* Результат */}
              <div 
                className="rounded-lg p-8 mb-8 relative overflow-hidden"
                style={{
                  backgroundColor: '#151519',
                  border: `2px solid ${testScore !== null && lesson.test.passingScore && testScore >= lesson.test.passingScore
                    ? '#34D399'
                    : '#FBBF24'}`,
                }}
              >
                <div className="flex flex-col md:flex-row items-center gap-6">
                  {/* Иконка результата */}
                  <div 
                    className="w-20 h-20 rounded-full flex items-center justify-center"
                    style={{
                      background: testScore !== null && lesson.test.passingScore && testScore >= lesson.test.passingScore
                        ? 'linear-gradient(135deg, #34D399 0%, #10B981 100%)'
                        : 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                    }}
                  >
                    {testScore !== null && lesson.test.passingScore && testScore >= lesson.test.passingScore ? (
                      <Trophy className="w-10 h-10 text-white" />
                    ) : (
                      <XCircle className="w-10 h-10 text-white" />
                    )}
                  </div>

                  <div className="text-center md:text-left flex-1">
                    <h2 
                      className={`${inter.className} mb-2`}
                      style={{ 
                        color: '#FFFFFF',
                        fontSize: '28px',
                        fontWeight: 500,
                        lineHeight: '32px',
                        letterSpacing: '-0.504px',
                      }}
                    >
                      Your score: {testScore}%
                    </h2>
                    <p 
                      className={inter.className}
                      style={{ 
                        color: 'rgba(255, 255, 255, 0.72)',
                        fontSize: '18px',
                        fontWeight: 500,
                        lineHeight: '32px',
                      }}
                    >
                      {testScore !== null && lesson.test.passingScore && testScore >= lesson.test.passingScore
                        ? 'Congratulations! You passed the test.'
                        : `You need at least ${lesson.test.passingScore}% to pass.`}
                    </p>
                  </div>

                  {/* Кнопка повтора */}
                  <button
                    onClick={() => {
                      setTestSubmitted(false)
                      setSelectedAnswers({})
                      setTestScore(null)
                      setCurrentQuestionIndex(0)
                    }}
                    className={`${inter.className} px-6 py-3 rounded-lg transition-all duration-200 flex items-center gap-2`}
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFFFFF',
                      fontSize: '17px',
                      fontWeight: 600,
                      lineHeight: '24px',
                      letterSpacing: '-0.204px',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1'
                    }}
                  >
                    <RefreshCw className="w-4 h-4" />
                    Try again
                  </button>
                </div>
              </div>

              {/* Обзор ответоat */}
              <div className="space-y-4">
                {lesson.test.questions.map((question, qIndex) => {
                  const userAnswer = selectedAnswers[question.id]
                  const isCorrect = userAnswer === question.correctAnswer
                  
                  return (
                    <div 
                      key={question.id}
                      className="rounded-xl p-6 relative overflow-hidden"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                      }}
                    >
                      {/* Левый акцент */}
                      <div 
                        className="absolute left-0 top-0 bottom-0 w-1"
                        style={{
                          background: isCorrect
                            ? 'linear-gradient(180deg, #34D399 0%, #10B981 100%)'
                            : 'linear-gradient(180deg, #EF4444 0%, #DC2626 100%)',
                        }}
                      />

                      <div className="flex items-start gap-4">
                        <span 
                          className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold"
                          style={{
                            backgroundColor: isCorrect ? 'rgba(52, 211, 153, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                            color: isCorrect ? '#34D399' : '#EF4444',
                          }}
                        >
                          {qIndex + 1}
                        </span>
                        <div className="flex-1">
                          <p 
                            className="text-base font-medium mb-3"
                            style={{ color: '#FFF' }}
                          >
                            {question.question}
                          </p>
                          
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Your answer:</span>
                            <span 
                              className="text-sm font-medium"
                              style={{ color: isCorrect ? '#34D399' : '#EF4444' }}
                            >
                              {userAnswer || 'No answer'}
                            </span>
                            {isCorrect ? (
                              <CheckCircle className="w-4 h-4" style={{ color: '#34D399' }} />
                            ) : (
                              <XCircle className="w-4 h-4" style={{ color: '#EF4444' }} />
                            )}
                          </div>

                          {!isCorrect && (
                            <div className="flex items-center gap-2">
                              <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Correct answer:</span>
                              <span 
                                className="text-sm font-medium"
                                style={{ color: '#34D399' }}
                              >
                                {question.correctAnswer}
                              </span>
                            </div>
                          )}

                          {question.explanation && (
                            <div 
                              className="mt-4 p-4 rounded-lg"
                              style={{
                                backgroundColor: isCorrect ? 'rgba(52, 211, 153, 0.1)' : 'rgba(96, 165, 250, 0.1)',
                                border: `1px solid ${isCorrect ? 'rgba(52, 211, 153, 0.3)' : 'rgba(96, 165, 250, 0.3)'}`,
                              }}
                            >
                              <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                                <span className="font-semibold" style={{ color: '#FFF' }}>Explanation: </span>
                                {question.explanation}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Навигация между уроками (скрыта для тестоat, т.к. у них своя навигация) */}
          {!isTestLesson && (
            <div className="flex items-center justify-between mt-10">
              <Link href={`/tools/${courseId}/study`}>
                <button
                  className={`${inter.className} flex items-center justify-center gap-2 transition-all`}
                  style={{
                    padding: '16px 32px',
                    borderRadius: '8px',
                    background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                    color: '#FFFFFF',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '17px',
                    fontWeight: 600,
                    lineHeight: '24px',
                    letterSpacing: '-0.204px',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.9'
                    e.currentTarget.style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  Lessons list
                </button>
              </Link>

              {nextLesson ? (
                <Link href={`/tools/${courseId}/study/${nextLesson.id}`}>
                  <button
                    className={`${inter.className} flex items-center justify-center gap-2 transition-all`}
                    style={{
                      padding: '16px 32px',
                      borderRadius: '8px',
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFFFFF',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '17px',
                      fontWeight: 600,
                      lineHeight: '24px',
                      letterSpacing: '-0.204px',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9'
                      e.currentTarget.style.transform = 'translateY(-2px)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1'
                      e.currentTarget.style.transform = 'translateY(0)'
                    }}
                  >
                    Next lesson
                  </button>
                </Link>
              ) : (
                <Link href={`/tools/${courseId}/study`}>
                  <button
                    className={`${inter.className} flex items-center justify-center gap-2 transition-all`}
                    style={{
                      padding: '16px 32px',
                      borderRadius: '8px',
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFFFFF',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '17px',
                      fontWeight: 600,
                      lineHeight: '24px',
                      letterSpacing: '-0.204px',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9'
                      e.currentTarget.style.transform = 'translateY(-2px)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1'
                      e.currentTarget.style.transform = 'translateY(0)'
                    }}
                  >
                    Complete course
                  </button>
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
