'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { getDatasetById, getRelatedDatasets } from '@/entities/dataset'
import { getCourseById, getRelatedCourses } from '@/entities/course'
import { getToolById, getRelatedTools } from '@/entities/tool'
import { Card, Badge, Button, Input } from '@/shared/ui'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import {
  ArrowLeft,
  ChevronLeft,
  Download,
  Database,
  Calendar,
  User,
  Star,
  FileText,
  Building,
  Tag,
  BookOpen,
  Clock,
  GraduationCap,
  Video,
  Edit,
  X,
  Wrench,
  Code,
  ExternalLink,
} from 'lucide-react'
import Image from 'next/image'
import { KaggleDataFetcher } from '@/widgets/kaggle-data-fetcher/kaggle-data-fetcher'
import { MoexDataPreview } from '@/widgets/acme-exchange-data-preview/acme-exchange-data-preview'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

export default function ToolPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session, status } = useSession()
  const toolId = params?.id as string | undefined
  const [isAdmin, setIsAdmin] = useState(false)
  const [showVideoModal, setShowVideoModal] = useState(false)
  const [videoUrl, setVideoUrl] = useState('')
  const [videoTitle, setVideoTitle] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [actualStudentsCount, setActualStudentsCount] = useState<number | null>(null)
  const [datasetActiveTab, setDatasetActiveTab] = useState<'description' | 'usage' | 'data' | 'related'>('description')
  const [courseProgress, setCourseProgress] = useState<{ lastLessonId: string | null; progress: number } | null>(null)

  // Загружаем актуальное количество студентоat для курса
  useEffect(() => {
    async function fetchCourseStats() {
      if (!toolId) return
      try {
        const response = await fetch('/api/courses/stats')
        if (response.ok) {
          const stats = await response.json()
          if (stats[toolId]?.studentsCount !== undefined) {
            setActualStudentsCount(stats[toolId].studentsCount)
          }
        }
      } catch (error) {
        console.error('Error fetching course stats:', error)
      }
    }
    fetchCourseStats()
  }, [toolId])

  // Загружаем прогресс пользователя по курсу
  useEffect(() => {
    async function fetchCourseProgress() {
      if (!toolId || status !== 'authenticated') return
      try {
        const response = await fetch(`/api/profile/courses/progress?courseId=${toolId}`)
        if (response.ok) {
          const data = await response.json()
          setCourseProgress({
            lastLessonId: data.lastLessonId || null,
            progress: data.progress || 0,
          })
        }
      } catch (error) {
        console.error('Error fetching course progress:', error)
      }
    }
    fetchCourseProgress()
  }, [toolId, status])

  // Review праat администратора
  useEffect(() => {
    if (status === 'authenticated' && session?.user) {
      const userRole = (session.user as any)?.role
      const userId = (session.user as any)?.id || session.user.email
      const userEmail = session.user.email
      
      const admin = userRole === 'admin' || userId === 'admin-1'
      setIsAdmin(admin)
    }
  }, [status, session])

  // Проверяем, это курс, датасет или инструмент
  const course = toolId ? getCourseById(toolId) : null
  const dataset = toolId ? getDatasetById(toolId) : null
  const tool = toolId ? getToolById(toolId) : null
  
  // Определяем тип контента для возврата на правильную вкладку
  const getReturnTab = () => {
    if (course) return 'courses'
    if (tool) return 'tools'
    return 'datasets' // по умолчанию для dataset
  }
  
  // Загружаем текущие значения видео при открытии модального окна
  useEffect(() => {
    if (showVideoModal && dataset) {
      setVideoUrl(dataset.videoUrl || '')
      setVideoTitle(dataset.videoTitle || '')
    } else if (!showVideoModal) {
      setVideoUrl('')
      setVideoTitle('')
    }
  }, [showVideoModal, dataset])

  // Функция для инкремента счётчика скачиваний
  const incrementDownloadCount = async (type: 'dataset' | 'tool', id: string) => {
    try {
      await fetch(`/api/${type}s/${id}/download`, {
        method: 'POST',
      })
    } catch (error) {
      console.error('Error incrementing download count:', error)
    }
  }
  
  // Если ничего не найдено, показываем сообщение
  if (toolId && !course && !dataset && !tool) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <section className="py-20 page-section" style={{ backgroundColor: '#0D0512', marginTop: '40px' }}>
          <div className="page-container">
            <Link
              href="/tools?tab=datasets"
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
                Tool not found
              </h1>
              <p className="mb-6" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                Sorry, no tool exists with this ID.
              </p>
              <Link href="/tools?tab=datasets">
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

  // Если ID еще не загружен, показываем загрузку
  if (!toolId) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <section className="py-20 page-section" style={{ backgroundColor: '#0D0512', marginTop: '40px' }}>
          <div className="page-container">
            <div className="text-center py-12">
              <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Loading...</p>
            </div>
          </div>
        </section>
      </div>
    )
  }

  const handleSaveVideo = async () => {
    if (!dataset || !toolId) return

    setIsSaving(true)
    try {
      const response = await fetch(`/api/admin/tools/${toolId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          videoUrl: videoUrl.trim() || undefined,
          videoTitle: videoTitle.trim() || undefined,
        }),
      })

      if (!response.ok) {
        throw new Error('Error saving video')
      }

      setShowVideoModal(false)
      // Перезагружаем страницу для обновления данных
      router.refresh()
    } catch (error) {
      console.error('Error saving video:', error)
      alert('Error saving video. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  // Если это курс
  if (course) {
    const levelLabels: Record<string, string> = {
      'beginner': 'Beginner',
      'intermediate': 'Medium',
      'advanced': 'Advanced',
    }

    const statusLabels: Record<string, string> = {
      'upcoming': 'Soon',
      'active': 'Active',
      'completed': 'Completed',
    }

    const languageLabels: Record<string, string> = {
      'ru': 'Russian',
      'en': 'English',
    }

    const categoryColors: Record<string, string> = {
      'Trading': 'from-blue-500 to-cyan-500',
      'Finance': 'from-green-500 to-emerald-500',
      'Programming': 'from-purple-500 to-pink-500',
      'Data Science': 'from-orange-500 to-red-500',
      'Other': 'from-gray-500 to-slate-500',
    }

    const gradientClass = categoryColors[course.category] || categoryColors['Other']

    const formatCourseDate = (dateStr: string) => {
      const date = new Date(dateStr)
      return date.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    }

    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0B0B0B' }}>
        {/* Hero Block - Figma Design */}
        <div className="tool-hero-wrapper">
          {/* Background image with opacity */}
          <div className="tool-hero-bg" />
          
          <section className="tool-hero">
            {/* Back button */}
            <Link href={`/tools?tab=${getReturnTab()}`}>
              <button
                className="tool-back-button"
                type="button"
              >
                <span>Back</span>
              </button>
            </Link>

            {/* Content */}
            <div className="tool-hero-content">
              {/* Title */}
              <h1 className={`tool-hero-title ${interTight.className}`}>
                {course.title}
              </h1>

              {/* Meta info */}
              <div className="tool-hero-meta">
                {/* Update date */}
                <div className="tool-hero-meta-item">
                  <Clock className="tool-hero-meta-icon" />
                  <span>Updated {formatCourseDate(course.startDate || new Date().toISOString())}</span>
                </div>

                {/* Author */}
                <div className="tool-hero-meta-item">
                  <User className="tool-hero-meta-icon" />
                  <span>{course.author}</span>
                </div>

                {/* Rating */}
                <div className="tool-hero-meta-item">
                  <Star className="tool-hero-meta-icon tool-hero-star" />
                  <span>Rating {course.rating || '4.8'}</span>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <button
              type="button"
              onClick={() => {
                if (status === 'authenticated') {
                  // Если есть прогресс - переходим на последний урок
                  if (courseProgress?.lastLessonId) {
                    router.push(`/tools/${course.id}/study/${courseProgress.lastLessonId}`)
                  } else {
                    router.push(`/tools/${course.id}/intro`)
                  }
                } else {
                  router.push(`/auth?callbackUrl=${encodeURIComponent(`/tools/${course.id}/intro`)}`)
                }
              }}
              className="tool-cta-button"
            >
              <span>{courseProgress && courseProgress.progress > 0 ? 'Continue learning' : 'Start learning'}</span>
            </button>
          </section>
        </div>

        {/* Main Content */}
        <section className="py-8 page-section" style={{ backgroundColor: '#0B0B0B' }}>
          <div className="page-container">
          {/* Course Info Block - Three Columns */}
          <div 
            style={{
              backgroundColor: '#000',
              padding: '50px clamp(20px, 10vw, 155px)',
              width: '100vw',
              marginLeft: 'calc(-50vw + 50%)',
            }}
          >
            <div 
              className="flex flex-col lg:flex-row items-start justify-between gap-10 lg:gap-6"
              style={{ maxWidth: '1130px', margin: '0 auto' }}
            >
              {/* Left Column - Stats */}
              <div 
                className="flex flex-col gap-4"
                style={{ width: '265px', flexShrink: 0 }}
              >
                {/* Duration */}
                {course.duration && (
                  <div className="flex flex-col gap-3">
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
                      Duration
                    </h3>
                    <p
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 500,
                        fontSize: '20px',
                        lineHeight: '24px',
                        letterSpacing: '-0.28px',
                        color: 'rgba(255, 255, 255, 0.56)',
                        margin: 0,
                      }}
                    >
                      {course.duration}
                    </p>
                  </div>
                )}

                {/* Level */}
                <div className="flex flex-col gap-3">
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
                    Level
                  </h3>
                  <p
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 500,
                      fontSize: '20px',
                      lineHeight: '24px',
                      letterSpacing: '-0.28px',
                      color: 'rgba(255, 255, 255, 0.56)',
                      margin: 0,
                    }}
                  >
                    {levelLabels[course.level]}
                  </p>
                </div>

                {/* Students */}
                <div className="flex flex-col gap-3">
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
                    Students
                  </h3>
                  <p
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 500,
                      fontSize: '20px',
                      lineHeight: '24px',
                      letterSpacing: '-0.28px',
                      color: 'rgba(255, 255, 255, 0.56)',
                      margin: 0,
                    }}
                  >
                    {(actualStudentsCount ?? course.studentsCount).toLocaleString('ru-RU')}
                  </p>
                </div>

                {/* Lessons */}
                {course.lessonsCount && (
                  <div className="flex flex-col gap-3">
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
                      Lessons
                    </h3>
                    <p
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 500,
                        fontSize: '20px',
                        lineHeight: '24px',
                        letterSpacing: '-0.28px',
                        color: 'rgba(255, 255, 255, 0.56)',
                        margin: 0,
                      }}
                    >
                      {course.lessonsCount}
                    </p>
                  </div>
                )}
              </div>

              {/* Middle Column - Description */}
              <div 
                className="flex flex-col gap-3"
                style={{ width: '100%', maxWidth: '380px' }}
              >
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
                  Description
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
                  {course.description}
                </p>
              </div>

              {/* Right Column - Course Outcome */}
              <div 
                className="flex flex-col gap-4"
                style={{ width: '100%', maxWidth: '357px' }}
              >
                <h3
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 500,
                    fontSize: '28px',
                    lineHeight: '32px',
                    letterSpacing: '-0.504px',
                    color: '#FFF',
                    margin: 0,
                    whiteSpace: 'nowrap',
                  }}
                >
                  Upon course completion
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
                  {course.shortDescription}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        .tool-hero-wrapper {
          position: relative;
          width: 100%;
          background-color: #0D0512;
          overflow: hidden;
        }

        .tool-hero-bg {
          position: absolute;
          inset: 0;
          opacity: 0.6;
          background-image: url('/competitions/hero-bg.webp');
          background-size: cover;
          background-position: center right;
          background-repeat: no-repeat;
          pointer-events: none;
        }

        .tool-hero {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: flex-start;
          align-self: stretch;
          width: 100%;
          height: auto;
          min-height: 500px;
          padding: 140px 16px 48px 16px;
          gap: 50px;
          overflow: visible;
        }

        .tool-back-button {
          display: flex;
          padding: 16px 24px;
          justify-content: center;
          align-items: center;
          border-radius: 8px;
          background: #242127;
          border: none;
          cursor: pointer;
          transition: background-color 0.2s ease, transform 0.1s ease;
        }

        .tool-back-button:hover {
          background: #2e2b32;
        }

        .tool-back-button:active {
          transform: scale(0.98);
        }

        .tool-back-button span {
          color: #FFF;
          text-align: center;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
        }

        .tool-hero-content {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          gap: 24px;
          width: 100%;
          max-width: 697px;
        }

        .tool-hero-title {
          color: #FFF;
          font-family: 'Inter Tight', sans-serif;
          font-size: 36px;
          font-style: normal;
          font-weight: 400;
          line-height: 40px;
          letter-spacing: -0.72px;
          margin: 0;
        }

        .tool-hero-meta {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .tool-hero-meta-item {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 400;
          letter-spacing: -0.36px;
        }

        .tool-hero-meta-icon {
          width: 22px;
          height: 22px;
          color: #FFF;
          flex-shrink: 0;
        }

        .tool-hero-star {
          fill: #FFD700;
          color: #FFD700;
        }

        .tool-cta-button {
          display: flex;
          padding: 16px 24px;
          justify-content: center;
          align-items: center;
          background: linear-gradient(339deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%);
          border: none;
          border-radius: 8px;
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          cursor: pointer;
          transition: opacity 0.2s ease, transform 0.1s ease;
          width: fit-content;
        }

        .tool-cta-button:hover {
          opacity: 0.9;
          transform: translateY(-2px);
        }

        .tool-cta-button span {
          color: #FFF;
          text-align: center;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
        }

        @media (min-width: 640px) {
          .tool-hero {
            padding: 190px 24px 64px 24px;
            min-height: 600px;
            gap: 50px;
          }

          .tool-hero-title {
            font-size: 48px;
            line-height: 52px;
            letter-spacing: -0.96px;
          }

          .tool-hero-meta-item {
            font-size: 22px;
          }

          .tool-hero-meta-icon {
            width: 26px;
            height: 26px;
          }
        }

        @media (min-width: 768px) {
          .tool-hero {
            padding: 200px 40px 40px 80px;
            min-height: 700px;
            gap: 50px;
          }

          .tool-hero-title {
            font-size: 52px;
            line-height: 56px;
            letter-spacing: -1.04px;
          }

          .tool-hero-meta-item {
            font-size: 24px;
            letter-spacing: -0.48px;
          }
        }

        @media (min-width: 1024px) {
          .tool-hero {
            height: 852px;
            min-height: 852px;
            padding: 220px 40px 40px max(40px, (100% - 1130px) / 2);
            gap: 50px;
          }

          .tool-hero-title {
            font-size: 62px;
            line-height: 64px;
            letter-spacing: -1.24px;
          }
        }
      `}</style>
    </div>
    )
  }

  // Если это инструмент
  if (tool) {
    const typeLabels: Record<string, string> = {
      'API': 'API',
      'Library': 'Library',
      'Screener': 'Screener',
      'Platform': 'Platform',
      'Other': 'Other',
    }

    const categoryColors: Record<string, string> = {
      'Trading': 'from-blue-500 to-cyan-500',
      'Analysis': 'from-purple-500 to-pink-500',
      'Data Processing': 'from-green-500 to-emerald-500',
      'API': 'from-orange-500 to-red-500',
      'Other': 'from-gray-500 to-slate-500',
    }

    const gradientClass = categoryColors[tool.category] || categoryColors['Other']

    // Форматируем дату обновления
    const uploadDate = new Date(tool.uploadDate)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - uploadDate.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    const updatedText = diffDays === 0 ? 'Updated today' : 
                       diffDays === 1 ? 'Updated yesterday' : 
                       diffDays < 7 ? `Updated ${diffDays} days ago` :
                       diffDays < 30 ? `Updated ${Math.floor(diffDays / 7)} wk. ago` :
                       `Updated ${Math.floor(diffDays / 30)} mo. ago`

    const formatToolDate = (dateStr: string) => {
      const date = new Date(dateStr)
      return date.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    }

    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0B0B0B' }}>
        {/* Hero Block - Same as Dataset */}
        <div className="tool-hero-wrapper">
          {/* Background image with opacity */}
          <div className="tool-hero-bg" />
          
          <section className="tool-hero">
            {/* Back button */}
            <Link href={`/tools?tab=${getReturnTab()}`}>
              <button
                className="tool-back-button"
                type="button"
              >
                <span>Back</span>
              </button>
            </Link>

            {/* Content */}
            <div className="tool-hero-content">
              {/* Title */}
              <h1 className={`tool-hero-title ${interTight.className}`}>
                {tool.title}
              </h1>

              {/* Meta info */}
              <div className="tool-hero-meta">
                {/* Update date */}
                <div className="tool-hero-meta-item">
                  <Clock className="tool-hero-meta-icon" />
                  <span>{updatedText}</span>
                </div>

                {/* Author */}
                <div className="tool-hero-meta-item">
                  <User className="tool-hero-meta-icon" />
                  <span>{tool.author}</span>
                </div>

                {/* Rating */}
                <div className="tool-hero-meta-item">
                  <Star className="tool-hero-meta-icon tool-hero-star" />
                  <span>Rating {tool.rating || 'n/a'}</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Main Content */}
        <section className="py-8 page-section" style={{ backgroundColor: '#0B0B0B' }}>
          <div className="page-container">
            {/* Метаданные */}
            <div className="mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8 pt-8" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                <div className="flex items-start gap-3">
                  <User className="w-5 h-5 mt-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                  <div>
                    <div className="text-sm mb-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Author</div>
                    <div className="font-semibold" style={{ color: '#FFF' }}>{tool.author}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Download className="w-5 h-5 mt-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                  <div>
                    <div className="text-sm mb-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Downloads</div>
                    <div className="font-semibold" style={{ color: '#FFF' }}>
                      {tool.downloadCount.toLocaleString('ru-RU')}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 mt-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                  <div>
                    <div className="text-sm mb-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Updated</div>
                    <div className="font-semibold" style={{ color: '#FFF' }}>{updatedText}</div>
                  </div>
                </div>

                {tool.version && (
                  <div className="flex items-start gap-3">
                    <Code className="w-5 h-5 mt-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                    <div>
                      <div className="text-sm mb-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Version</div>
                      <div className="font-semibold" style={{ color: '#FFF' }}>v{tool.version}</div>
                    </div>
                  </div>
                )}

                {tool.rating && (
                  <div className="flex items-start gap-3">
                    <Star className="w-5 h-5 mt-1 fill-yellow-400 text-yellow-400" />
                    <div>
                      <div className="text-sm mb-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Rating</div>
                      <div className="font-semibold" style={{ color: '#FFF' }}>{tool.rating}</div>
                    </div>
                  </div>
                )}

                {tool.language && tool.language.length > 0 && (
                  <div className="flex items-start gap-3">
                    <Code className="w-5 h-5 mt-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                    <div>
                      <div className="text-sm mb-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Languages</div>
                      <div className="font-semibold" style={{ color: '#FFF' }}>{tool.language.join(', ')}</div>
                    </div>
                  </div>
                )}

                {tool.license && (
                  <div className="flex items-start gap-3">
                    <FileText className="w-5 h-5 mt-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                    <div>
                      <div className="text-sm mb-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>License</div>
                      <div className="font-semibold" style={{ color: '#FFF' }}>{tool.license}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Кнопки действий */}
            <div className="flex flex-wrap gap-3 mb-8">
              {tool.downloadUrl && (
                <a
                  href={tool.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all"
                  style={{
                    backgroundColor: 'rgba(139, 92, 246, 0.2)',
                    color: '#A78BFA',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.3)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.2)'
                  }}
                  onClick={() => incrementDownloadCount('tool', tool.id)}
                >
                  <Download className="w-5 h-5" />
                  Download
                </a>
              )}
              {tool.documentationUrl && (
                <a
                  href={tool.documentationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    color: '#FFF',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                  }}
                >
                  <FileText className="w-5 h-5" />
                  {tool.id === 'ai-scanner' || tool.id === 'algopack' ? 'Use' : 'Documentation'}
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              {tool.apiEndpoint && (
                <a
                  href={tool.apiEndpoint}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    color: '#FFF',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                  }}
                >
                  <Wrench className="w-5 h-5" />
                  API Endpoint
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>

            {/* Description */}
            <div 
              className="mb-8 rounded-xl p-6"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <h2 
                className={`${interTight.className} text-2xl mb-4`}
                style={{
                  color: '#FFF',
                  fontFamily: 'Inter Tight, sans-serif',
                  fontWeight: 400,
                }}
              >
                Description
              </h2>
              <p 
                className="whitespace-pre-line"
                style={{
                  color: 'rgba(255, 255, 255, 0.72)',
                  fontFamily: 'Inter, sans-serif',
                  lineHeight: '1.75',
                }}
              >
                {tool.description}
              </p>
            </div>

            {/* Who it is for */}
            {tool.targetAudience && (
              <div 
                className="mb-8 rounded-xl p-6"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <h2 
                  className={`${interTight.className} text-2xl mb-4`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                    fontWeight: 400,
                  }}
                >
                  {tool.targetAudienceTitle || 'Who it is for'}
                </h2>
                <p 
                  className="whitespace-pre-line"
                  style={{
                    color: 'rgba(255, 255, 255, 0.72)',
                    fontFamily: 'Inter, sans-serif',
                    lineHeight: '1.75',
                  }}
                >
                  {tool.targetAudience}
                </p>
              </div>
            )}

            {/* Top user use cases */}
            {tool.useCases && (
              <div 
                className="mb-8 rounded-xl p-6"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <h2 
                  className={`${interTight.className} text-2xl mb-4`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                    fontWeight: 400,
                  }}
                >
                  {tool.useCasesTitle || 'Top user use cases'}
                </h2>
                <p 
                  className="whitespace-pre-line"
                  style={{
                    color: 'rgba(255, 255, 255, 0.72)',
                    fontFamily: 'Inter, sans-serif',
                    lineHeight: '1.75',
                  }}
                >
                  {tool.useCases}
                </p>
              </div>
            )}

            {/* Competitive advantages */}
            {tool.advantages && (
              <div 
                className="mb-8 rounded-xl p-6"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <h2 
                  className={`${interTight.className} text-2xl mb-4`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                    fontWeight: 400,
                  }}
                >
                  {tool.advantagesTitle || 'Competitive advantages'}
                </h2>
                <p 
                  className="whitespace-pre-line"
                  style={{
                    color: 'rgba(255, 255, 255, 0.72)',
                    fontFamily: 'Inter, sans-serif',
                    lineHeight: '1.75',
                  }}
                >
                  {tool.advantages}
                </p>
              </div>
            )}

            {/* How to get started */}
            {tool.gettingStarted && (
              <div 
                className="mb-8 rounded-xl p-6"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <h2 
                  className={`${interTight.className} text-2xl mb-4`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                    fontWeight: 400,
                  }}
                >
                  {tool.gettingStartedTitle || 'How to get started'}
                </h2>
                <p 
                  className="whitespace-pre-line"
                  style={{
                    color: 'rgba(255, 255, 255, 0.72)',
                    fontFamily: 'Inter, sans-serif',
                    lineHeight: '1.75',
                  }}
                >
                  {tool.gettingStarted}
                </p>
              </div>
            )}

            {/* Tags */}
            <div 
              className="mb-8 rounded-xl p-6"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex items-center gap-2 mb-4">
                <Tag className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                <h3 className="font-semibold" style={{ color: '#FFF' }}>Tags</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {tool.tags.map((tag) => (
                  <Badge key={tag} variant="primary">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Similar tools */}
            {getRelatedTools(tool.id, tool.category, 3).length > 0 && (
              <div className="mb-8">
                <h2 
                  className={`${interTight.className} text-2xl mb-6`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                    fontWeight: 400,
                  }}
                >
                  Similar tools
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {getRelatedTools(tool.id, tool.category, 3).map((relatedTool) => (
                    <Link key={relatedTool.id} href={`/tools/${relatedTool.id}`}>
                      <Card
                        className="p-4 transition-all cursor-pointer"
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
                        <h3 
                          className={`${interTight.className} text-lg font-semibold mb-2`}
                          style={{
                            color: '#FFF',
                            fontFamily: 'Inter Tight, sans-serif',
                            fontWeight: 400,
                          }}
                        >
                          {relatedTool.title}
                        </h3>
                        <p 
                          className="text-sm mb-3 line-clamp-2"
                          style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                        >
                          {relatedTool.shortDescription}
                        </p>
                        <div className="flex items-center gap-4 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                          <span className="flex items-center gap-1">
                            <Download className="w-3 h-3" />
                            {relatedTool.downloadCount.toLocaleString('ru-RU')}
                          </span>
                          {relatedTool.rating && (
                            <span className="flex items-center gap-1">
                              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              {relatedTool.rating}
                            </span>
                          )}
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <style jsx>{`
          .tool-hero-wrapper {
            position: relative;
            width: 100%;
            background-color: #0D0512;
            overflow: hidden;
          }

          .tool-hero-bg {
            position: absolute;
            inset: 0;
            opacity: 0.6;
            background-image: url('/competitions/hero-bg.webp');
            background-size: cover;
            background-position: center right;
            background-repeat: no-repeat;
            pointer-events: none;
          }

          .tool-hero {
            position: relative;
            z-index: 2;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            justify-content: flex-start;
            align-self: stretch;
            width: 100%;
            height: auto;
            min-height: 500px;
            padding: 140px 16px 48px 16px;
            gap: 50px;
            overflow: visible;
          }

          .tool-back-button {
            display: flex;
            padding: 16px 24px;
            justify-content: center;
            align-items: center;
            border-radius: 8px;
            background: #242127;
            border: none;
            cursor: pointer;
            transition: background-color 0.2s ease, transform 0.1s ease;
          }

          .tool-back-button:hover {
            background: #2e2b32;
          }

          .tool-back-button:active {
            transform: scale(0.98);
          }

          .tool-back-button span {
            color: #FFF;
            text-align: center;
            font-family: 'Inter', sans-serif;
            font-size: 17px;
            font-weight: 600;
            line-height: 24px;
            letter-spacing: -0.204px;
          }

          .tool-hero-content {
            position: relative;
            z-index: 2;
            display: flex;
            flex-direction: column;
            gap: 24px;
            width: 100%;
            max-width: 697px;
          }

          .tool-hero-title {
            color: #FFF;
            font-family: 'Inter Tight', sans-serif;
            font-size: 36px;
            font-style: normal;
            font-weight: 400;
            line-height: 40px;
            letter-spacing: -0.72px;
            margin: 0;
          }

          .tool-hero-meta {
            display: flex;
            flex-direction: column;
            gap: 6px;
          }

          .tool-hero-meta-item {
            display: flex;
            align-items: center;
            gap: 10px;
            color: #FFF;
            font-family: 'Inter', sans-serif;
            font-size: 18px;
            font-weight: 400;
            letter-spacing: -0.36px;
          }

          .tool-hero-meta-icon {
            width: 22px;
            height: 22px;
            color: #FFF;
            flex-shrink: 0;
          }

          .tool-hero-star {
            fill: #FFD700;
            color: #FFD700;
          }

          @media (min-width: 640px) {
            .tool-hero {
              padding: 190px 24px 64px 24px;
              min-height: 600px;
              gap: 50px;
            }

            .tool-hero-title {
              font-size: 48px;
              line-height: 52px;
              letter-spacing: -0.96px;
            }

            .tool-hero-meta-item {
              font-size: 22px;
            }

            .tool-hero-meta-icon {
              width: 26px;
              height: 26px;
            }
          }

          @media (min-width: 768px) {
            .tool-hero {
              padding: 200px 40px 40px 80px;
              min-height: 700px;
              gap: 50px;
            }

            .tool-hero-title {
              font-size: 52px;
              line-height: 56px;
              letter-spacing: -1.04px;
            }

            .tool-hero-meta-item {
              font-size: 24px;
              letter-spacing: -0.48px;
            }
          }

          @media (min-width: 1024px) {
            .tool-hero {
              height: 852px;
              min-height: 852px;
              padding: 220px 40px 40px max(40px, (100% - 1130px) / 2);
              gap: 50px;
            }

            .tool-hero-title {
              font-size: 62px;
              line-height: 64px;
              letter-spacing: -1.24px;
            }
          }
        `}</style>
      </div>
    )
  }

  // Если это датасет (существующая логика)
  if (!dataset) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <section className="py-20 page-section" style={{ backgroundColor: '#0D0512', marginTop: '40px' }}>
          <div className="page-container">
            <Link
              href="/tools?tab=datasets"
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
                Tool not found
              </h1>
              <p className="mb-6" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                Sorry, no tool exists with this ID.
              </p>
              <Link href="/tools?tab=datasets">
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

  const isMoex = dataset.source === 'acme-exchange'

  const formatSizeLabel = (size: string) => {
    const labels: Record<string, string> = {
      'small': 'Small',
      'medium': 'Medium',
      'large': 'Large',
      'very-large': 'Very large',
    }
    return labels[size] || size
  }

  const formatDatasetDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0B0B0B' }}>
      {/* Hero Block - New Figma Design */}
      <div className="tool-hero-wrapper">
        {/* Background image with opacity */}
        <div className="tool-hero-bg" />

        <section className="tool-hero">
          {/* Back button - Figma node 986:8743 (Input -> Text, size 56, radius 8) */}
          <Link
            href={`/tools?tab=${getReturnTab()}`}
            aria-label="Back"
            style={{
              display: 'inline-flex',
              width: 56,
              height: 56,
              alignItems: 'center',
              justifyContent: 'flex-start',
              gap: 8,
              padding: '8px 12px 8px 16px',
              borderRadius: 8,
              background: 'rgba(89, 67, 119, 0.26)',
              border: 'none',
              color: '#FFF',
              textDecoration: 'none',
              overflow: 'hidden',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'background-color 0.2s ease, transform 0.1s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(120, 95, 160, 0.36)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(89, 67, 119, 0.26)'
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                paddingRight: 4,
                flexShrink: 0,
              }}
            >
              <ChevronLeft
                style={{ width: 24, height: 24, color: '#FFF', strokeWidth: 2 }}
              />
            </span>
          </Link>

          {/* Content */}
          <div className="tool-hero-content">
            {/* Title */}
            <h1 className={`tool-hero-title ${interTight.className}`}>
              {dataset.title}
            </h1>

            {/* Meta info */}
            <div className="tool-hero-meta">
              {/* Update date */}
              <div className="tool-hero-meta-item">
                <Clock className="tool-hero-meta-icon" />
                <span>Updated {formatDatasetDate(dataset.uploadDate)}</span>
              </div>

              {/* Author */}
              <div className="tool-hero-meta-item">
                <User className="tool-hero-meta-icon" />
                <span>{dataset.author}</span>
              </div>

              {/* Rating */}
              <div className="tool-hero-meta-item">
                <Star className="tool-hero-meta-icon tool-hero-star" />
                <span>Rating {dataset.rating || 'n/a'}</span>
              </div>
            </div>

            {/* CTA - Download */}
            {dataset.downloadUrl ? (
              <a
                href={dataset.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="tool-cta-button"
                onClick={() => incrementDownloadCount('dataset', dataset.id)}
              >
                <span>Download</span>
              </a>
            ) : (
              <button
                type="button"
                className="tool-cta-button"
                onClick={() => {
                  setDatasetActiveTab('data')
                  document.querySelector('.dataset-info-block')?.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                <span>Download</span>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Block 2 - Segmented Control and Content */}
      <section className="dataset-info-block">
        {/* Круглое свечение по центру */}
        <div className="dataset-info-gradient" />

        {/* Segmented Control */}
        <div className="dataset-segmented-control">
          <button 
            className={`dataset-tab ${datasetActiveTab === 'description' ? 'active' : ''}`}
            onClick={() => setDatasetActiveTab('description')}
            type="button"
          >
            Description
          </button>
          <button 
            className={`dataset-tab ${datasetActiveTab === 'usage' ? 'active' : ''}`}
            onClick={() => setDatasetActiveTab('usage')}
            type="button"
          >
            Usage
          </button>
          <button 
            className={`dataset-tab ${datasetActiveTab === 'data' ? 'active' : ''}`}
            onClick={() => setDatasetActiveTab('data')}
            type="button"
          >
            Data
          </button>
          <button 
            className={`dataset-tab ${datasetActiveTab === 'related' ? 'active' : ''}`}
            onClick={() => setDatasetActiveTab('related')}
            type="button"
          >
            Similar tools
          </button>
        </div>

        {/* Content Area */}
        <div className="dataset-content-area">
          {datasetActiveTab === 'description' && (
            <div className="dataset-info-grid">
              {/* Left Column - Author и Description идут подряд с gap 12 (Figma) */}
              <div className="dataset-info-column dataset-info-column--tight">
                <h3 className="dataset-info-label">Author</h3>
                <p className="dataset-info-value">{dataset.author}</p>
                <h3 className="dataset-info-label">Description</h3>
                <p className="dataset-info-value dataset-info-description">{dataset.description}</p>
              </div>

              {/* Middle Column */}
              <div className="dataset-info-column">
                <div className="dataset-info-item">
                  <h3 className="dataset-info-label">Size</h3>
                  <p className="dataset-info-value">
                    {formatSizeLabel(dataset.size)}{dataset.fileSize && ` • ${dataset.fileSize}`}
                  </p>
                </div>
                {dataset.rows && dataset.columns && (
                  <div className="dataset-info-item">
                    <h3 className="dataset-info-label">Dimensions</h3>
                    <p className="dataset-info-value">
                      {dataset.rows.toLocaleString('ru-RU')} rows × {dataset.columns} columns
                    </p>
                  </div>
                )}
                <div className="dataset-info-item">
                  <h3 className="dataset-info-label">Data formats</h3>
                  <p className="dataset-info-value">{dataset.format.join(' , ')}</p>
                </div>
              </div>

              {/* Right Column */}
              <div className="dataset-info-column">
                {dataset.license && (
                  <div className="dataset-info-item">
                    <h3 className="dataset-info-label">License</h3>
                    <p className="dataset-info-value">{dataset.license}</p>
                  </div>
                )}
                <div className="dataset-info-item">
                  <h3 className="dataset-info-label">Upload date</h3>
                  <p className="dataset-info-value">{formatDatasetDate(dataset.uploadDate)}</p>
                </div>
                <div className="dataset-info-item">
                  <h3 className="dataset-info-label">Downloads</h3>
                  <p className="dataset-info-value">{dataset.downloadCount.toLocaleString('ru-RU')}</p>
                </div>
              </div>
            </div>
          )}

          {datasetActiveTab === 'usage' && (
            <div className="dataset-usage-content">
              {/* Video инструкция */}
              {dataset.videoUrl ? (
                <div className="dataset-video-section">
                  {dataset.videoTitle && (
                    <h3 className="dataset-video-title">{dataset.videoTitle}</h3>
                  )}
                  <div className="dataset-video-wrapper">
                    <iframe
                      src={dataset.videoUrl}
                      className="dataset-video-iframe"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title={dataset.videoTitle || 'Video tutorial'}
                    />
                  </div>
                </div>
              ) : (
                <div className="dataset-empty-state">
                  <Video className="dataset-empty-icon" />
                  <p>Video tutorial not added yet</p>
                </div>
              )}
            </div>
          )}

          {datasetActiveTab === 'data' && (
            <div className="dataset-data-content">
              {/* Sample данные для Acme Exchange или Kaggle */}
              {isMoex && dataset.sampleData && (
                <div data-sample-section>
                  <MoexDataPreview datasetId={dataset.id} />
                </div>
              )}
              {!isMoex && dataset.source === 'external' && (
                <div id="kaggle-data-fetcher">
                  <KaggleDataFetcher datasetId={dataset.id} />
                </div>
              )}
              {!isMoex && dataset.source !== 'external' && (
                <div className="dataset-empty-state">
                  <Database className="dataset-empty-icon" />
                  <p>Data preview unavailable</p>
                </div>
              )}
            </div>
          )}

          {datasetActiveTab === 'related' && (
            <div className="dataset-related-content">
              {getRelatedDatasets(dataset.id, dataset.category, 3).length > 0 ? (
                <div className="dataset-related-grid">
                  {getRelatedDatasets(dataset.id, dataset.category, 3).map((relatedDataset) => {
                    const relUploadDate = new Date(relatedDataset.uploadDate)
                    const relNow = new Date()
                    const relDiffTime = Math.abs(relNow.getTime() - relUploadDate.getTime())
                    const relDiffDays = Math.ceil(relDiffTime / (1000 * 60 * 60 * 24))
                    const relUpdatedText = relDiffDays === 0 ? 'Updated today' : 
                                           relDiffDays === 1 ? 'Updated yesterday' : 
                                           relDiffDays < 7 ? `Updated ${relDiffDays} days ago` :
                                           relDiffDays < 30 ? `Updated ${Math.floor(relDiffDays / 7)} wk. ago` :
                                           relDiffDays < 365 ? `Updated ${Math.floor(relDiffDays / 30)} mo. ago` :
                                           `Updated ${Math.floor(relDiffDays / 365)} yr. ago`
                    
                    return (
                      <Link key={relatedDataset.id} href={`/tools/${relatedDataset.id}`} className="dataset-card">
                        <div className="dataset-card-image">
                          <div 
                            className="dataset-card-image-bg"
                            style={{
                              backgroundImage: 'url(/competitions/finam-challenge.webp)',
                            }}
                          />
                        </div>
                        <div className="dataset-card-content">
                          <h3 className="dataset-card-title">{relatedDataset.title}</h3>
                          <div className="dataset-card-meta">
                            <div className="dataset-card-meta-item">
                              <Star className="dataset-card-meta-icon" style={{ fill: '#FFD700', color: '#FFD700' }} />
                              <span>Rating {relatedDataset.rating || 'n/a'}</span>
                            </div>
                            <div className="dataset-card-meta-item">
                              <Clock className="dataset-card-meta-icon" />
                              <span>{relUpdatedText}</span>
                            </div>
                            <div className="dataset-card-meta-item">
                              <Download className="dataset-card-meta-icon" />
                              <span>{relatedDataset.downloadCount.toLocaleString('ru-RU')} downloads</span>
                            </div>
                          </div>
                          <button className="dataset-card-button" type="button">
                            Learn more
                          </button>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              ) : (
                <div className="dataset-empty-state">
                  <Database className="dataset-empty-icon" />
                  <p>No similar tools found</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>


      {/* Модальное окно для добавления/редактирования видео */}
      {showVideoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowVideoModal(false)
            }
          }}
        >
          <Card className="w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              {/* Заголовок */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {dataset && dataset.videoUrl ? 'Edit video' : 'Add video'}
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowVideoModal(false)}
                  disabled={isSaving}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Форма */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Video URL (YouTube embed)
                  </label>
                  <Input
                    type="text"
                    placeholder="https://www.youtube.com/embed/..."
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    disabled={isSaving}
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Paste a YouTube embed URL (e.g. https://www.youtube.com/embed/dQw4w9WgXcQ)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Video title
                  </label>
                  <Input
                    type="text"
                    placeholder="How to use this tool"
                    value={videoTitle}
                    onChange={(e) => setVideoTitle(e.target.value)}
                    disabled={isSaving}
                  />
                </div>

                {/* Кнопки */}
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <Button
                    variant="secondary"
                    onClick={() => setShowVideoModal(false)}
                    disabled={isSaving}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    onClick={handleSaveVideo}
                    disabled={isSaving || !videoUrl.trim()}
                  >
                    {isSaving ? 'Saving...' : 'Save'}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      <style jsx>{`
        .tool-hero-wrapper {
          position: relative;
          width: 100%;
          background-color: #0D0512;
          overflow: hidden;
        }

        .tool-hero-bg {
          position: absolute;
          inset: 0;
          opacity: 0.6;
          background-image: url('/hero-blocks/dataset-hero.webp');
          background-size: cover;
          background-position: center right;
          background-repeat: no-repeat;
          pointer-events: none;
        }

        .tool-hero {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          align-self: stretch;
          width: 100%;
          height: auto;
          min-height: 500px;
          padding: 140px 16px 48px 16px;
          gap: 50px;
          overflow: visible;
        }

        .tool-back-button {
          display: inline-flex;
          width: 56px;
          height: 56px;
          padding: 0;
          justify-content: center;
          align-items: center;
          border-radius: 12px;
          background: #242127;
          border: 1px solid rgba(255, 255, 255, 0.06);
          cursor: pointer;
          color: #FFF;
          text-decoration: none;
          transition: background-color 0.2s ease, transform 0.1s ease;
        }

        .tool-back-button:hover {
          background: #2e2b32;
        }

        .tool-back-button:active {
          transform: scale(0.96);
        }

        .tool-back-icon {
          width: 24px;
          height: 24px;
          color: #FFF;
          stroke-width: 2.25;
        }

        .tool-hero-content {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          gap: 48px;
          width: 100%;
          max-width: 697px;
        }

        .tool-hero-title {
          color: #FFF;
          font-family: 'Inter Tight', sans-serif;
          font-size: 36px;
          font-style: normal;
          font-weight: 400;
          line-height: 40px;
          letter-spacing: -0.72px;
          margin: 0;
        }

        .tool-hero-meta {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .tool-hero-meta-item {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 400;
          letter-spacing: -0.36px;
        }

        .tool-hero-meta-icon {
          width: 22px;
          height: 22px;
          color: #FFF;
          flex-shrink: 0;
        }

        .tool-hero-star {
          fill: #FFD700;
          color: #FFD700;
        }

        .tool-cta-button {
          display: inline-flex;
          padding: 16px 24px;
          justify-content: center;
          align-items: center;
          background: linear-gradient(339deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%);
          border: none;
          border-radius: 8px;
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          cursor: pointer;
          text-decoration: none;
          transition: opacity 0.2s ease, transform 0.1s ease;
          width: fit-content;
          align-self: flex-start;
        }

        .tool-cta-button:hover {
          opacity: 0.92;
          transform: translateY(-2px);
        }

        .tool-cta-button span {
          color: #FFF;
          text-align: center;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          padding: 0 8px;
        }

        /* Tablet styles */
        @media (min-width: 640px) {
          .tool-hero {
            padding: 190px 24px 64px 24px;
            min-height: 600px;
            gap: 50px;
          }

          .tool-hero-title {
            font-size: 48px;
            line-height: 52px;
            letter-spacing: -0.96px;
          }

          .tool-hero-meta-item {
            font-size: 22px;
          }

          .tool-hero-meta-icon {
            width: 26px;
            height: 26px;
          }
        }

        /* Desktop styles */
        @media (min-width: 768px) {
          .tool-hero {
            padding: 200px 40px 40px 80px;
            min-height: 700px;
            gap: 50px;
          }

          .tool-hero-title {
            font-size: 52px;
            line-height: 56px;
            letter-spacing: -1.04px;
          }

          .tool-hero-meta-item {
            font-size: 24px;
            letter-spacing: -0.48px;
          }
        }

        /* Large desktop styles */
        @media (min-width: 1024px) {
          .tool-hero {
            height: 852px;
            min-height: 852px;
            padding: 220px 40px 40px max(40px, (100% - 1130px) / 2);
            gap: 50px;
          }

          .tool-hero-title {
            font-size: 62px;
            line-height: 64px;
            letter-spacing: -1.24px;
          }
        }

        /* Dataset Info Block Styles — Figma node 219:18189 */
        .dataset-info-block {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 60px 16px 100px;
          background-color: #000;
          overflow: hidden;
        }

        @media (min-width: 768px) {
          .dataset-info-block {
            padding: 100px 40px;
          }
        }

        /* Диагональная розово-фиолетовая полоса of верхнего-левого
           at нижний-правый угол блока. */
        .dataset-info-gradient {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 2400px;
          height: 320px;
          transform: translate(-50%, -50%) rotate(22deg);
          transform-origin: center center;
          background: radial-gradient(
            ellipse at center,
            rgba(237, 159, 166, 0.55) 0%,
            rgba(153, 75, 105, 0.38) 30%,
            rgba(51, 22, 86, 0.18) 55%,
            transparent 75%
          );
          filter: blur(70px);
          pointer-events: none;
          z-index: 0;
        }

        @media (max-width: 767px) {
          .dataset-info-gradient {
            width: 1400px;
            height: 200px;
            filter: blur(55px);
          }
        }

        .dataset-segmented-control {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          max-width: 1130px;
          height: 56px;
          padding: 4px;
          background: #151519;
          border-radius: 8px;
          overflow-x: auto;
          gap: 0;
        }

        .dataset-tab {
          flex: 1 0 0;
          min-width: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 20px;
          border: none;
          background: transparent;
          border-radius: 6px;
          cursor: pointer;
          transition: background-color 0.2s ease, color 0.2s ease;
          white-space: nowrap;
          text-overflow: ellipsis;
          overflow: hidden;
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.08px;
        }

        @media (min-width: 768px) {
          .dataset-tab {
            font-size: 16px;
          }
        }

        .dataset-tab.active {
          background: #FFF;
          color: #1a1a1f;
        }

        .dataset-tab:hover:not(.active) {
          background: rgba(255, 255, 255, 0.08);
        }

        .dataset-content-area {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 1130px;
          padding: 40px 0;
        }

        /* 3 равные колонки как во Figma */
        .dataset-info-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 40px;
          align-items: start;
        }

        @media (min-width: 768px) {
          .dataset-info-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (min-width: 1024px) {
          .dataset-info-grid {
            grid-template-columns: repeat(3, 1fr);
            gap: 0;
          }
        }

        .dataset-info-column {
          display: flex;
          flex-direction: column;
          gap: 40px;
        }

        /* Левая колонка: Author и Description без разрыва 40px (как at Figma) */
        .dataset-info-column--tight {
          gap: 12px;
        }

        .dataset-info-item {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .dataset-info-label {
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 28px;
          letter-spacing: -0.384px;
          margin: 0;
        }

        @media (min-width: 768px) {
          .dataset-info-label {
            font-size: 24px;
          }
        }

        .dataset-info-value {
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.28px;
          margin: 0;
        }

        @media (min-width: 768px) {
          .dataset-info-value {
            font-size: 20px;
            line-height: 24px;
          }
        }

        .dataset-info-description {
          line-height: 30px;
          max-width: 302px;
        }

        @media (min-width: 768px) {
          .dataset-info-description {
            line-height: 30px;
          }
        }

        /* Usage Tab Styles */
        .dataset-usage-content {
          width: 100%;
        }

        .dataset-video-section {
          width: 100%;
        }

        .dataset-video-title {
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 600;
          margin: 0 0 16px 0;
        }

        .dataset-video-wrapper {
          position: relative;
          width: 100%;
          padding-bottom: 56.25%;
        }

        .dataset-video-iframe {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          border-radius: 12px;
          border: none;
        }

        /* Data Tab Styles */
        .dataset-data-content {
          width: 100%;
        }

        /* Related Tab Styles */
        .dataset-related-content {
          width: 100%;
        }

        .dataset-related-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
        }

        @media (min-width: 640px) {
          .dataset-related-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (min-width: 1024px) {
          .dataset-related-grid {
            grid-template-columns: repeat(3, 1fr);
            gap: 36px;
          }
        }

        /* Dataset Card - Same as tools page */
        .dataset-card {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
          flex: 1 0 0;
          background: #161218;
          border-radius: 12px;
          overflow: hidden;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          height: auto;
          min-height: 500px;
          text-decoration: none;
        }

        @media (min-width: 768px) {
          .dataset-card {
            height: 674px;
            min-height: 674px;
          }
        }

        .dataset-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
        }

        .dataset-card-image {
          flex: 1 0 0;
          min-height: 200px;
          width: 100%;
          overflow: clip;
          position: relative;
          background: #161218;
        }

        @media (min-width: 768px) {
          .dataset-card-image {
            min-height: 350px;
          }
        }

        .dataset-card-image-bg {
          position: absolute;
          inset: 0;
          background-size: contain;
          background-position: center;
          background-repeat: no-repeat;
        }

        .dataset-card-content {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 24px;
          padding: 24px 24px 28px 24px;
          width: 100%;
          flex-shrink: 0;
          background: #161218;
        }

        @media (min-width: 768px) {
          .dataset-card-content {
            gap: 36px;
          }
        }

        .dataset-card-title {
          color: white;
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.384px;
          margin: 0;
        }

        @media (min-width: 768px) {
          .dataset-card-title {
            font-size: 24px;
            line-height: 28px;
          }
        }

        .dataset-card-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 12px 40px;
        }

        .dataset-card-meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.216px;
        }

        @media (min-width: 768px) {
          .dataset-card-meta-item {
            font-size: 18px;
          }
        }

        .dataset-card-meta-icon {
          width: 24px;
          height: 24px;
          flex-shrink: 0;
          color: rgba(255, 255, 255, 0.56);
        }

        .dataset-card-button {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 16px;
          background: rgba(79, 79, 89, 0.24);
          border: none;
          border-radius: 8px;
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.128px;
          cursor: pointer;
          transition: background-color 0.2s ease;
          width: fit-content;
          text-decoration: none;
        }

        .dataset-card-button:hover {
          background: rgba(79, 79, 89, 0.4);
        }

        /* Empty State */
        .dataset-empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 24px;
          text-align: center;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 12px;
          border: 1px dashed rgba(255, 255, 255, 0.1);
        }

        .dataset-empty-icon {
          width: 64px;
          height: 64px;
          color: rgba(255, 255, 255, 0.3);
          margin-bottom: 16px;
        }

        .dataset-empty-state p {
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          margin: 0;
        }
      `}</style>
    </div>
  )
}
