'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import { getCourseById, getLessonsByCourseId } from '@/entities/course'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

export default function CourseIntroPage() {
  const params = useParams()
  const router = useRouter()
  const { status } = useSession()
  const courseId = params?.id as string | undefined
  const [isEnrolling, setIsEnrolling] = useState(false)
  const [userProgress, setUserProgress] = useState<{ lastLessonId: string | null; progress: number } | null>(null)
  const [isLoadingProgress, setIsLoadingProgress] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated' && courseId) {
      router.replace(`/auth?callbackUrl=${encodeURIComponent(`/tools/${courseId}/intro`)}`)
    }
  }, [status, courseId, router])

  // Загружаем прогресс пользователя
  useEffect(() => {
    if (status !== 'authenticated' || !courseId) {
      setIsLoadingProgress(false)
      return
    }

    const loadProgress = async () => {
      try {
        const response = await fetch(`/api/profile/courses/progress?courseId=${courseId}`)
        if (response.ok) {
          const data = await response.json()
          setUserProgress({
            lastLessonId: data.lastLessonId || null,
            progress: data.progress || 0,
          })
        }
      } catch (error) {
        console.error('Error loading progress:', error)
      } finally {
        setIsLoadingProgress(false)
      }
    }

    loadProgress()
  }, [status, courseId])

  if (!courseId || status === 'loading' || status === 'unauthenticated') {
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
  const firstLesson = lessons.length > 0 ? lessons[0] : null

  if (!course) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <section className="py-20 page-section" style={{ backgroundColor: '#0D0512', marginTop: '40px' }}>
          <div className="page-container">
            <div className="text-center py-12">
              <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Course not found</p>
            </div>
          </div>
        </section>
      </div>
    )
  }

  const handleStartLearning = async () => {
    if (isEnrolling) return
    
    setIsEnrolling(true)
    try {
      // Записываем на курс (если ещё не записан)
      await fetch('/api/profile/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ courseId }),
      })

      // Если есть сохранённый прогресс - переходим к последнему уроку
      if (userProgress?.lastLessonId) {
        router.push(`/tools/${courseId}/study/${userProgress.lastLessonId}`)
      } else if (firstLesson) {
        // Иначе начинаем с первого урока
        router.push(`/tools/${courseId}/study/${firstLesson.id}`)
      } else {
        router.push(`/tools/${courseId}/study`)
      }
    } catch (error) {
      console.error('Error enrolling in course:', error)
      // При ошибке Suе равно переходим к обучению
      if (userProgress?.lastLessonId) {
        router.push(`/tools/${courseId}/study/${userProgress.lastLessonId}`)
      } else if (firstLesson) {
        router.push(`/tools/${courseId}/study/${firstLesson.id}`)
      } else {
        router.push(`/tools/${courseId}/study`)
      }
    } finally {
      setIsEnrolling(false)
    }
  }

  // Определяем текст кнопки
  const hasProgress = userProgress && userProgress.progress > 0
  const buttonText = isEnrolling ? 'Loading...' : (hasProgress ? 'Continue learning' : 'Start lesson')

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      {/* Hero Block */}
      <section 
        className="relative w-full min-h-[100vh] flex flex-col justify-center"
        style={{ 
          backgroundColor: '#0D0512',
          overflow: 'hidden',
        }}
      >
        {/* Background Image */}
        <div 
          className="absolute inset-0 opacity-60 overflow-hidden pointer-events-none"
          style={{ zIndex: 0 }}
        >
          <Image
            src="/courses/hero-bg.webp"
            alt=""
            fill
            className="object-cover object-center"
            style={{ 
              objectPosition: 'center right',
              transform: 'scale(1.07)',
            }}
            priority
          />
        </div>
        
        {/* Content */}
        <div 
          className="relative z-10 w-full"
          style={{
            paddingLeft: 'clamp(40px, 10vw, 155px)',
            paddingRight: '40px',
            paddingTop: '140px',
            paddingBottom: '40px',
          }}
        >
          <div className="max-w-[1130px]">
            {/* Text Content */}
            <div className="flex flex-col gap-6 mb-12">
              <h1 
                className={interTight.className}
                style={{
                  color: '#FFFFFF',
                  fontSize: 'clamp(36px, 5vw, 62px)',
                  fontWeight: 400,
                  lineHeight: '1.03',
                  letterSpacing: '-1.24px',
                  margin: 0,
                }}
              >
                Your Algo Trading Journey:
                <br />
                From Idea to Execution
              </h1>
              
              <p 
                style={{
                  color: 'rgba(255, 255, 255, 0.56)',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '17px',
                  fontWeight: 400,
                  lineHeight: '24px',
                  letterSpacing: '-0.17px',
                  maxWidth: '620px',
                  margin: 0,
                }}
              >
                Welcome to the Course! This programme takes you through the essential foundations of algorithmic trading strategy — starting with raw data and progressing through strategy design and validation. You&apos;ll learn how professional quants think, build, test, and refine their trading edge.
              </p>
            </div>

            {/* CTA Button */}
            <button
              onClick={handleStartLearning}
              disabled={isEnrolling}
              style={{
                display: 'flex',
                padding: '16px 24px',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px',
                borderRadius: '8px',
                background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                border: 'none',
                cursor: isEnrolling ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
                opacity: isEnrolling ? 0.7 : 1,
              }}
              onMouseEnter={(e) => {
                if (!isEnrolling) {
                  e.currentTarget.style.opacity = '0.9'
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }
              }}
              onMouseLeave={(e) => {
                if (!isEnrolling) {
                  e.currentTarget.style.opacity = '1'
                  e.currentTarget.style.transform = 'translateY(0)'
                }
              }}
            >
              <span
                style={{
                  color: '#FFFFFF',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '17px',
                  fontWeight: 600,
                  lineHeight: '24px',
                  letterSpacing: '-0.204px',
                }}
              >
                {buttonText}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* "What's in the course" Section */}
      <section 
        className="py-20"
        style={{ backgroundColor: '#0D0512' }}
      >
        <div 
          className="flex flex-col gap-10 items-center px-10"
          style={{ maxWidth: '1210px', margin: '0 auto' }}
        >
          {/* Section Heading */}
          <div className="w-full max-w-[1130px] text-center">
            <h2 
              className={interTight.className}
              style={{
                color: '#FFFFFF',
                fontSize: 'clamp(36px, 4vw, 52px)',
                fontWeight: 400,
                lineHeight: '56px',
                letterSpacing: '-1.04px',
                margin: 0,
              }}
            >
              What&apos;s in the course
            </h2>
          </div>

          {/* Cards Container */}
          <div 
            className="flex flex-col gap-4 w-full"
            style={{ maxWidth: '1130px' }}
          >
            {/* Card 1 - Data Foundations */}
            <div 
              className="flex flex-col md:flex-row items-stretch justify-between overflow-hidden rounded-lg"
              style={{ backgroundColor: '#151519' }}
            >
              {/* Text Content */}
              <div 
                className="flex flex-col items-start p-8 md:p-14"
                style={{ width: '100%', maxWidth: '680px' }}
              >
                <div className="flex flex-col gap-3.5 w-full">
                  {/* Block Label */}
                  <span
                    style={{
                      color: '#A4A4B2',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      lineHeight: '20px',
                      letterSpacing: '-0.056px',
                    }}
                  >
                    Block 1: Data Foundations
                  </span>
                  {/* Heading */}
                  <h3
                    style={{
                      color: '#FFFFFF',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '24px',
                      fontWeight: 500,
                      lineHeight: '28px',
                      letterSpacing: '-0.384px',
                      margin: 0,
                    }}
                  >
                    Build your raw materials
                  </h3>
                  {/* Description */}
                  <p
                    style={{
                      color: 'rgba(255, 255, 255, 0.56)',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '17px',
                      fontWeight: 400,
                      lineHeight: '24px',
                      letterSpacing: '-0.17px',
                      margin: 0,
                    }}
                  >
                    Learn how to source and validate historical market data. You&apos;ll also discover how to create and handle log return dataset to use in your backtests and trading logic.
                  </p>
                </div>
              </div>
              {/* Image */}
              <div 
                className="relative overflow-hidden hidden md:flex items-center justify-end"
                style={{ flex: '1 0 0', minHeight: '200px' }}
              >
                <Image
                  src="/courses/block-1-data.png"
                  alt="Data Foundations"
                  width={350}
                  height={256}
                  className="object-contain"
                  style={{ 
                    position: 'absolute',
                    right: 0,
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}
                />
              </div>
            </div>

            {/* Card 2 - Strategy Development */}
            <div 
              className="flex flex-col md:flex-row items-stretch justify-between overflow-hidden rounded-lg"
              style={{ backgroundColor: '#151519', minHeight: '256px' }}
            >
              {/* Text Content */}
              <div 
                className="flex flex-col items-start p-8 md:p-14 flex-1"
              >
                <div className="flex flex-col gap-3.5 w-full">
                  {/* Block Label */}
                  <span
                    style={{
                      color: '#A4A4B2',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      lineHeight: '20px',
                      letterSpacing: '-0.056px',
                    }}
                  >
                    Block 2: Strategy Development
                  </span>
                  {/* Heading */}
                  <h3
                    style={{
                      color: '#FFFFFF',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '24px',
                      fontWeight: 500,
                      lineHeight: '28px',
                      letterSpacing: '-0.384px',
                      margin: 0,
                    }}
                  >
                    Craft your trading edge
                  </h3>
                  {/* Description */}
                  <p
                    style={{
                      color: 'rgba(255, 255, 255, 0.56)',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '17px',
                      fontWeight: 400,
                      lineHeight: '24px',
                      letterSpacing: '-0.17px',
                      margin: 0,
                    }}
                  >
                    Understand the core principles behind signal generation, entry/exit rules, and how to translate trading ideas into code. You&apos;ll design signal functions and define the logic behind every trade.
                  </p>
                </div>
              </div>
              {/* Image */}
              <div 
                className="relative overflow-hidden hidden md:flex items-center justify-end"
                style={{ width: '450px', height: '256px' }}
              >
                <Image
                  src="/courses/block-2-strategy.png"
                  alt="Strategy Development"
                  width={274}
                  height={307}
                  className="object-contain"
                  style={{ 
                    position: 'absolute',
                    right: 0,
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}
                />
              </div>
            </div>

            {/* Card 3 - Strategy Testing & Validation */}
            <div 
              className="flex flex-col md:flex-row items-stretch justify-between overflow-hidden rounded-lg"
              style={{ backgroundColor: '#151519' }}
            >
              {/* Text Content */}
              <div 
                className="flex flex-col gap-5 items-start p-8 md:p-14"
                style={{ width: '100%', maxWidth: '680px' }}
              >
                {/* Block Label */}
                <span
                  style={{
                    color: '#A4A4B2',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 500,
                    lineHeight: '20px',
                    letterSpacing: '-0.056px',
                  }}
                >
                  Block 3: Strategy Testing & Validation
                </span>
                <div className="flex flex-col gap-3.5 w-full">
                  {/* Heading */}
                  <h3
                    style={{
                      color: '#FFFFFF',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '24px',
                      fontWeight: 500,
                      lineHeight: '28px',
                      letterSpacing: '-0.384px',
                      margin: 0,
                    }}
                  >
                    Prove the concept
                  </h3>
                  {/* Description */}
                  <p
                    style={{
                      color: 'rgba(255, 255, 255, 0.56)',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '17px',
                      fontWeight: 400,
                      lineHeight: '24px',
                      letterSpacing: '-0.17px',
                      margin: 0,
                    }}
                  >
                    Put your ideas to the test. We cover how to avoid overfitting, run backtests using cross-validation, filtering and selecting strategies to identify high-potential ones with strong risk-adjusted returns.
                  </p>
                </div>
              </div>
              {/* Image */}
              <div 
                className="relative overflow-hidden hidden md:flex items-center justify-end"
                style={{ flex: '1 0 0', minHeight: '200px' }}
              >
                <Image
                  src="/courses/block-3-testing.png"
                  alt="Strategy Testing"
                  width={284}
                  height={256}
                  className="object-contain"
                  style={{ 
                    position: 'absolute',
                    right: 0,
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quote/CTA Section */}
      <section 
        className="py-20"
        style={{ backgroundColor: '#0D0512' }}
      >
        <div 
          className="flex flex-col md:flex-row gap-4 items-center justify-center px-10"
          style={{ maxWidth: '1130px', margin: '0 auto' }}
        >
          {/* Crystal Image Container */}
          <div 
            style={{ 
              width: '443px', 
              height: '479px', 
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-end',
            }}
          >
            <Image
              src="/courses/crystal.png"
              alt="Crystal"
              width={443}
              height={436}
              style={{ 
                width: '443px',
                height: '436px',
                objectFit: 'cover',
              }}
            />
          </div>

          {/* Text Content */}
          <div className="flex flex-col gap-6 flex-1">
            <h3
              style={{
                color: '#FFFFFF',
                fontFamily: 'Inter, sans-serif',
                fontSize: '28px',
                fontWeight: 500,
                lineHeight: '32px',
                letterSpacing: '-0.504px',
                margin: 0,
              }}
            >
              The course covers these first three stages in depth
            </h3>
            <p
              style={{
                color: 'rgba(255, 255, 255, 0.56)',
                fontFamily: 'Inter, sans-serif',
                fontSize: '18px',
                fontWeight: 500,
                lineHeight: '24px',
                letterSpacing: '-0.216px',
                margin: 0,
              }}
            >
              To go further — including live trading, execution, and portfolio management — join our optional mentorship programme for personal guidance and advanced tools.
            </p>
            <button
              onClick={() => router.push(`/tools/${courseId}/study`)}
              style={{
                display: 'flex',
                padding: '16px 24px',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px',
                borderRadius: '8px',
                background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                width: 'fit-content',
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
              <span
                style={{
                  color: '#FFFFFF',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '17px',
                  fontWeight: 600,
                  lineHeight: '24px',
                  letterSpacing: '-0.204px',
                }}
              >
                View all lectures
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Beyond the Course Section */}
      <section 
        className="pt-12 pb-24"
        style={{ backgroundColor: '#0B0B0B' }}
      >
        <div 
          className="flex flex-col gap-12 items-center px-10"
          style={{ maxWidth: '1440px', margin: '0 auto' }}
        >
          {/* Section Heading */}
          <h2 
            className={interTight.className}
            style={{
              color: '#FFFFFF',
              fontSize: 'clamp(36px, 4vw, 52px)',
              fontWeight: 400,
              lineHeight: '56px',
              letterSpacing: '-1.04px',
              textAlign: 'center',
              margin: 0,
            }}
          >
            Beyond the Course: Where You Go Next
          </h2>

          {/* Three Vertical Cards Row */}
          <div 
            className="flex flex-col md:flex-row gap-4 justify-between"
            style={{ maxWidth: '1130px', width: '100%' }}
          >
            {/* Card 4 - Live Deployment */}
            <div 
              className="flex flex-col rounded-xl"
              style={{ backgroundColor: '#151519', height: '675px', width: '353px' }}
            >
              {/* Image Area - Top */}
              <div 
                className="relative flex-1 overflow-hidden rounded-t-xl"
                style={{ minHeight: '350px' }}
              >
                <Image
                  src="/courses/beyond-unicorn.png"
                  alt="Live Deployment"
                  width={352}
                  height={420}
                  style={{ 
                    position: 'absolute',
                    left: '-55px',
                    top: '-60px',
                  }}
                />
              </div>
              {/* Content - Bottom */}
              <div 
                className="flex flex-col gap-6 px-6 pt-3 pb-7"
                style={{ height: '324px' }}
              >
                <span
                  style={{
                    color: '#A4A4B2',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 500,
                    lineHeight: '20px',
                    letterSpacing: '-0.056px',
                  }}
                >
                  4. Live Deployment
                </span>
                <h3
                  style={{
                    color: '#FFFFFF',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '24px',
                    fontWeight: 500,
                    lineHeight: '28px',
                    letterSpacing: '-0.384px',
                    margin: 0,
                  }}
                >
                  Run your strategy in
                  <br />
                  real-time
                </h3>
                <div>
                  <p
                    style={{
                      color: 'rgba(255, 255, 255, 0.56)',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '17px',
                      fontWeight: 400,
                      lineHeight: '24px',
                      letterSpacing: '-0.17px',
                      margin: '0 0 14px 0',
                    }}
                  >
                    (paper or live trading)
                  </p>
                  <p
                    style={{
                      color: 'rgba(255, 255, 255, 0.56)',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '17px',
                      fontWeight: 400,
                      lineHeight: '24px',
                      letterSpacing: '-0.17px',
                      margin: 0,
                    }}
                  >
                    Deploy your algorithm to simulate real trades using paper trading platforms.
                  </p>
                </div>
              </div>
            </div>

            {/* Card 5 - Execution */}
            <div 
              className="flex flex-col rounded-xl"
              style={{ backgroundColor: '#151519', height: '675px', width: '352px' }}
            >
              {/* Image Area - Top */}
              <div 
                className="relative flex-1 overflow-hidden rounded-t-xl"
                style={{ minHeight: '350px' }}
              >
                <Image
                  src="/courses/beyond-flame.png"
                  alt="Execution"
                  width={569}
                  height={349}
                  style={{ 
                    position: 'absolute',
                    left: '-108px',
                    top: '13px',
                  }}
                />
              </div>
              {/* Content - Bottom */}
              <div 
                className="flex flex-col gap-6 px-6 pt-3 pb-7"
                style={{ height: '324px' }}
              >
                <span
                  style={{
                    color: '#A4A4B2',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 500,
                    lineHeight: '20px',
                    letterSpacing: '-0.056px',
                  }}
                >
                  5. Execution
                </span>
                <h3
                  style={{
                    color: '#FFFFFF',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '24px',
                    fontWeight: 500,
                    lineHeight: '28px',
                    letterSpacing: '-0.384px',
                    margin: 0,
                  }}
                >
                  Connect to brokers and manage slippage
                </h3>
                <p
                  style={{
                    color: 'rgba(255, 255, 255, 0.56)',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '17px',
                    fontWeight: 400,
                    lineHeight: '24px',
                    letterSpacing: '-0.17px',
                    margin: 0,
                  }}
                >
                  Execution matters. You&apos;ll need to choose the right order types (market, limit, and smart orders) — and understand latency and slippage.
                </p>
              </div>
            </div>

            {/* Card 6 - Monitoring & Risk Controls */}
            <div 
              className="flex flex-col rounded-xl"
              style={{ backgroundColor: '#151519', height: '675px', width: '353px' }}
            >
              {/* Image Area - Top */}
              <div 
                className="relative overflow-hidden rounded-t-xl"
                style={{ height: '350px' }}
              >
                <Image
                  src="/courses/beyond-devices.png"
                  alt="Monitoring & Risk Controls"
                  width={353}
                  height={277}
                  style={{ 
                    position: 'absolute',
                    left: '49px',
                    top: '144px',
                  }}
                />
              </div>
              {/* Content - Bottom */}
              <div 
                className="flex flex-col gap-6 px-6 pt-3 pb-7"
                style={{ height: '325px' }}
              >
                <span
                  style={{
                    color: '#A4A4B2',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 500,
                    lineHeight: '20px',
                    letterSpacing: '-0.056px',
                  }}
                >
                  6. Monitoring & Risk Controls
                </span>
                <h3
                  style={{
                    color: '#FFFFFF',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '24px',
                    fontWeight: 500,
                    lineHeight: 'normal',
                    letterSpacing: '-0.24px',
                    margin: 0,
                  }}
                >
                  Protect your capital
                </h3>
                <p
                  style={{
                    color: 'rgba(255, 255, 255, 0.56)',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '17px',
                    fontWeight: 400,
                    lineHeight: '24px',
                    letterSpacing: '-0.17px',
                    margin: 0,
                  }}
                >
                  Set up real-time monitoring, automated alert systems, and controls for slippage, market risk, while staying alert to events that can trigger sudden volatility spikes.
                </p>
              </div>
            </div>
          </div>

          {/* Card 7 - Portfolio Management (Horizontal) */}
          <div 
            className="flex flex-col md:flex-row rounded-lg overflow-hidden"
            style={{ backgroundColor: '#151519', maxWidth: '1130px', width: '100%' }}
          >
            {/* Image - Left */}
            <div 
              className="relative overflow-hidden"
              style={{ width: '385px', minHeight: '200px' }}
            >
              <Image
                src="/courses/beyond-briefcase.png"
                alt="Portfolio Management"
                width={356}
                height={200}
                style={{ 
                  position: 'absolute',
                  left: '0',
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              />
            </div>
            {/* Content - Right */}
            <div className="flex flex-col gap-5 flex-1 p-14">
              <span
                style={{
                  color: '#A4A4B2',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 500,
                  lineHeight: '20px',
                  letterSpacing: '-0.056px',
                }}
              >
                7. Portfolio Management
              </span>
              <div className="flex flex-col gap-3.5">
                <h3
                  style={{
                    color: '#FFFFFF',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '24px',
                    fontWeight: 500,
                    lineHeight: '28px',
                    letterSpacing: '-0.384px',
                    margin: 0,
                  }}
                >
                  Expand from individual strategies to a diversified portfolio
                </h3>
                <p
                  style={{
                    color: 'rgba(255, 255, 255, 0.56)',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '17px',
                    fontWeight: 400,
                    lineHeight: '24px',
                    letterSpacing: '-0.17px',
                    margin: 0,
                  }}
                >
                  Learn capital allocation, volatility targeting, and how to monitor risk-adjusted returns across multiple strategies.
                </p>
              </div>
            </div>
          </div>

          {/* CTA Button */}
          <button
            onClick={handleStartLearning}
            disabled={isEnrolling}
            style={{
              display: 'flex',
              padding: '16px 24px',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px',
              borderRadius: '8px',
              background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
              border: 'none',
              cursor: isEnrolling ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              opacity: isEnrolling ? 0.7 : 1,
            }}
            onMouseEnter={(e) => {
              if (!isEnrolling) {
                e.currentTarget.style.opacity = '0.9'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }
            }}
            onMouseLeave={(e) => {
              if (!isEnrolling) {
                e.currentTarget.style.opacity = '1'
                e.currentTarget.style.transform = 'translateY(0)'
              }
            }}
          >
            <span
              style={{
                color: '#FFFFFF',
                fontFamily: 'Inter, sans-serif',
                fontSize: '17px',
                fontWeight: 600,
                lineHeight: '24px',
                letterSpacing: '-0.204px',
              }}
            >
              {buttonText}
            </span>
          </button>
        </div>
      </section>
    </div>
  )
}
