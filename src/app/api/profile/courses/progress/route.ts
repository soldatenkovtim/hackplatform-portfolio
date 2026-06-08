import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 }
      )
    }

    const userId = (session.user as any)?.id || session.user.email || ''
    const { searchParams } = new URL(request.url)
    const courseId = searchParams.get('courseId')

    if (!courseId) {
      return NextResponse.json(
        { error: 'Не указан ID курса' },
        { status: 400 }
      )
    }

    const enrollment = await prisma.courseEnrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
      include: {
        lessonProgress: true,
        testAttempts: {
          orderBy: { attemptedAt: 'desc' },
        },
      },
    })

    if (!enrollment) {
      return NextResponse.json({
        courseId,
        progress: 0,
        completedLessons: [],
        testResults: {},
        lastLessonId: null,
      })
    }

    // Build test results map (latest attempt for each lesson)
    const testResults: Record<string, any> = {}
    for (const attempt of enrollment.testAttempts) {
      if (!testResults[attempt.lessonId]) {
        testResults[attempt.lessonId] = {
          lessonId: attempt.lessonId,
          score: attempt.score,
          passed: attempt.passed,
          completedAt: attempt.attemptedAt.toISOString(),
          answers: attempt.answers ? JSON.parse(attempt.answers) : {},
          attemptNumber: attempt.attemptNumber,
        }
      }
    }

    return NextResponse.json({
      courseId: enrollment.courseId,
      progress: enrollment.progress,
      completedLessons: enrollment.lessonProgress
        .filter(lp => lp.status === 'completed')
        .map(lp => lp.lessonId),
      testResults,
      lastLessonId: enrollment.lastLessonId,
      lastAccessedAt: enrollment.lastAccessedAt?.toISOString(),
      enrolledAt: enrollment.enrolledAt.toISOString(),
      status: enrollment.status,
      totalTimeSpentSeconds: enrollment.totalTimeSpentSeconds,
    })
  } catch (error) {
    console.error('Error fetching course progress:', error)
    return NextResponse.json(
      { error: 'Error при загрузке прогресса' },
      { status: 500 }
    )
  }
}
