import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { Course } from '@/entities/course/types'
import { getAllCourses, getLessonsByCourseId } from '@/entities/course/data'
import { prisma } from '@/lib/prisma'
import fs from 'fs'
import { dataPath } from '@/shared/lib/runtime-data-dir'

const COURSES_FILE = dataPath('courses.json')

function loadCoursesFromFile(): Course[] {
  try {
    if (fs.existsSync(COURSES_FILE)) {
      return JSON.parse(fs.readFileSync(COURSES_FILE, 'utf-8'))
    }
  } catch (e) {
    console.error('Error loading courses:', e)
  }
  return []
}

function getMergedCourses(): Course[] {
  const defaultList = getAllCourses()
  const overlay = loadCoursesFromFile()
  const byId = new Map<string, Course>()
  defaultList.forEach((c) => byId.set(c.id, c))
  overlay.forEach((c) => byId.set(c.id, c))
  return Array.from(byId.values())
}

export async function GET(request: Request) {
  try {
    const session = await getSession()
    const { searchParams } = new URL(request.url)
    const targetUserId = searchParams.get('userId')
    
    if (!targetUserId && !session?.user) {
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 }
      )
    }

    const userId = targetUserId || (session?.user as any)?.id || session?.user?.email || ''
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Не удалось определить пользователя' },
        { status: 400 }
      )
    }

    const courses = getMergedCourses()
    
    // Get enrollments from database
    const enrollments = await prisma.courseEnrollment.findMany({
      where: { userId },
      include: {
        lessonProgress: true,
      },
    })

    const userCourses = enrollments.map(enrollment => {
      const course = courses.find(c => c.id === enrollment.courseId)
      if (!course) return null
      
      const completedLessonsCount = enrollment.lessonProgress.filter(
        lp => lp.status === 'completed'
      ).length
      
      return {
        id: course.id,
        title: course.title,
        subtitle: course.shortDescription,
        progress: enrollment.progress,
        imageUrl: course.imageUrl || '/new-icons/datasets.png',
        courseSlug: course.id,
        author: course.author,
        lessonsCount: course.lessonsCount,
        duration: course.duration,
        completedLessons: completedLessonsCount,
        lastLessonId: enrollment.lastLessonId,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt,
        lastAccessedAt: enrollment.lastAccessedAt,
      }
    }).filter(Boolean)

    return NextResponse.json(userCourses)
  } catch (error) {
    console.error('Error fetching user courses:', error)
    return NextResponse.json(
      { error: 'Error при загрузке курсов' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 }
      )
    }

    const userId = (session.user as any)?.id || session.user.email || ''
    const body = await request.json()
    const { courseId } = body

    if (!courseId) {
      return NextResponse.json(
        { error: 'Не указан ID курса' },
        { status: 400 }
      )
    }

    // Check if already enrolled
    const existingEnrollment = await prisma.courseEnrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
    })

    if (existingEnrollment) {
      // Update last accessed time
      await prisma.courseEnrollment.update({
        where: { id: existingEnrollment.id },
        data: { lastAccessedAt: new Date() },
      })
      
      return NextResponse.json(
        { error: 'Вы уже записаны на этот курс', enrolled: true },
        { status: 400 }
      )
    }

    // Create enrollment
    await prisma.courseEnrollment.create({
      data: {
        userId,
        courseId,
        status: 'active',
        progress: 0,
      },
    })

    return NextResponse.json({ success: true, message: 'Вы успешно записаны на курс' })
  } catch (error) {
    console.error('Error enrolling in course:', error)
    return NextResponse.json(
      { error: 'Error при записи на курс' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 }
      )
    }

    const userId = (session.user as any)?.id || session.user.email || ''
    const body = await request.json()
    const { courseId, progress, completedLessonId, lastLessonId, testResult } = body

    if (!courseId) {
      return NextResponse.json(
        { error: 'Не указан ID курса' },
        { status: 400 }
      )
    }

    // Get or create enrollment
    let enrollment = await prisma.courseEnrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
    })

    if (!enrollment) {
      enrollment = await prisma.courseEnrollment.create({
        data: {
          userId,
          courseId,
          status: 'active',
          progress: 0,
        },
      })
    }

    // Update enrollment
    const updateData: any = {
      lastAccessedAt: new Date(),
    }

    if (progress !== undefined) {
      updateData.progress = progress
      
      // Check if course is completed
      if (progress >= 100) {
        updateData.status = 'completed'
        updateData.completedAt = new Date()
      }
    }

    if (lastLessonId !== undefined) {
      updateData.lastLessonId = lastLessonId
    }

    await prisma.courseEnrollment.update({
      where: { id: enrollment.id },
      data: updateData,
    })

    // Update lesson progress if completedLessonId provided
    if (completedLessonId) {
      const existingLessonProgress = await prisma.lessonProgress.findUnique({
        where: {
          userId_courseId_lessonId: {
            userId,
            courseId,
            lessonId: completedLessonId,
          },
        },
      })

      if (existingLessonProgress) {
        await prisma.lessonProgress.update({
          where: { id: existingLessonProgress.id },
          data: {
            status: 'completed',
            completedAt: existingLessonProgress.completedAt || new Date(),
            lastAccessedAt: new Date(),
            viewCount: { increment: 1 },
          },
        })
      } else {
        await prisma.lessonProgress.create({
          data: {
            enrollmentId: enrollment.id,
            userId,
            courseId,
            lessonId: completedLessonId,
            status: 'completed',
            startedAt: new Date(),
            completedAt: new Date(),
            viewCount: 1,
          },
        })
      }
    }

    // Save test result if provided
    if (testResult && testResult.lessonId) {
      // Count existing attempts for this lesson
      const existingAttempts = await prisma.testAttempt.count({
        where: {
          userId,
          courseId,
          lessonId: testResult.lessonId,
        },
      })

      await prisma.testAttempt.create({
        data: {
          enrollmentId: enrollment.id,
          userId,
          courseId,
          lessonId: testResult.lessonId,
          score: testResult.score,
          passed: testResult.passed,
          totalQuestions: Object.keys(testResult.answers || {}).length,
          correctAnswers: Math.round((testResult.score / 100) * Object.keys(testResult.answers || {}).length),
          answers: JSON.stringify(testResult.answers || {}),
          attemptNumber: existingAttempts + 1,
        },
      })
    }

    // Get updated progress
    const updatedEnrollment = await prisma.courseEnrollment.findUnique({
      where: { id: enrollment.id },
      include: {
        lessonProgress: true,
      },
    })

    return NextResponse.json({ 
      success: true,
      progress: {
        courseId,
        progress: updatedEnrollment?.progress || 0,
        completedLessons: updatedEnrollment?.lessonProgress
          .filter(lp => lp.status === 'completed')
          .map(lp => lp.lessonId) || [],
        lastLessonId: updatedEnrollment?.lastLessonId,
      },
    })
  } catch (error) {
    console.error('Error updating course progress:', error)
    return NextResponse.json(
      { error: 'Error при обновлении прогресса' },
      { status: 500 }
    )
  }
}
