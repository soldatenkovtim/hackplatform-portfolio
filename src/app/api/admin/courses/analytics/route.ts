import { type NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getLessonsByCourseId } from '@/entities/course/data'
import { requireRootAdmin } from '@/lib/require-root-admin'

export async function GET(request: NextRequest) {
  try {
    const denied = await requireRootAdmin(request)
    if (denied) return denied

    const { searchParams } = new URL(request.url)
    const courseId = searchParams.get('courseId')

    if (courseId) {
      // Analytics for specific course
      return await getCourseAnalytics(courseId)
    } else {
      // Overview analytics for all courses
      return await getOverviewAnalytics()
    }
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json({ error: 'Error при загрузке аналитики' }, { status: 500 })
  }
}

async function getOverviewAnalytics() {
  // Total enrollments
  const totalEnrollments = await prisma.courseEnrollment.count()
  
  // Enrollments by status
  const enrollmentsByStatus = await prisma.courseEnrollment.groupBy({
    by: ['status'],
    _count: true,
  })
  
  // Enrollments by course
  const enrollmentsByCourse = await prisma.courseEnrollment.groupBy({
    by: ['courseId'],
    _count: true,
    _avg: { progress: true },
  })
  
  // Average progress
  const avgProgress = await prisma.courseEnrollment.aggregate({
    _avg: { progress: true },
  })
  
  // Completion rate
  const completedCount = enrollmentsByStatus.find(e => e.status === 'completed')?._count || 0
  const completionRate = totalEnrollments > 0 ? (completedCount / totalEnrollments) * 100 : 0
  
  // Users who haven't accessed course in 7+ days (potential dropoffs)
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  
  const inactiveEnrollments = await prisma.courseEnrollment.count({
    where: {
      status: 'active',
      lastAccessedAt: { lt: sevenDaysAgo },
    },
  })
  
  // Recent activity (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  
  const recentEnrollments = await prisma.courseEnrollment.count({
    where: { enrolledAt: { gte: thirtyDaysAgo } },
  })
  
  // Test statistics
  const testStats = await prisma.testAttempt.aggregate({
    _count: true,
    _avg: { score: true },
  })
  
  const passedTests = await prisma.testAttempt.count({
    where: { passed: true },
  })

  return NextResponse.json({
    overview: {
      totalEnrollments,
      averageProgress: Math.round(avgProgress._avg.progress || 0),
      completionRate: Math.round(completionRate),
      inactiveEnrollments,
      recentEnrollments,
    },
    enrollmentsByStatus: enrollmentsByStatus.reduce((acc, item) => {
      acc[item.status] = item._count
      return acc
    }, {} as Record<string, number>),
    enrollmentsByCourse: enrollmentsByCourse.map(item => ({
      courseId: item.courseId,
      enrollments: item._count,
      averageProgress: Math.round(item._avg.progress || 0),
    })),
    testStatistics: {
      totalAttempts: testStats._count,
      averageScore: Math.round(testStats._avg.score || 0),
      passRate: testStats._count > 0 ? Math.round((passedTests / testStats._count) * 100) : 0,
    },
  })
}

async function getCourseAnalytics(courseId: string) {
  const lessons = getLessonsByCourseId(courseId)
  
  // Course enrollments
  const enrollments = await prisma.courseEnrollment.findMany({
    where: { courseId },
    include: {
      lessonProgress: true,
      testAttempts: true,
      user: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { lastAccessedAt: 'desc' },
  })
  
  // Calculate drop-off points (where users stopped)
  const dropOffPoints: Record<string, number> = {}
  const lessonCompletionCounts: Record<string, number> = {}
  
  for (const enrollment of enrollments) {
    if (enrollment.status !== 'completed' && enrollment.lastLessonId) {
      dropOffPoints[enrollment.lastLessonId] = (dropOffPoints[enrollment.lastLessonId] || 0) + 1
    }
    
    for (const lp of enrollment.lessonProgress) {
      if (lp.status === 'completed') {
        lessonCompletionCounts[lp.lessonId] = (lessonCompletionCounts[lp.lessonId] || 0) + 1
      }
    }
  }
  
  // Lesson-by-lesson analytics
  const lessonAnalytics = lessons.map(lesson => {
    const completions = lessonCompletionCounts[lesson.id] || 0
    const dropOffs = dropOffPoints[lesson.id] || 0
    
    // Test analytics for this lesson
    const testAttempts = enrollments.flatMap(e => 
      e.testAttempts.filter(t => t.lessonId === lesson.id)
    )
    
    const avgTestScore = testAttempts.length > 0
      ? testAttempts.reduce((sum, t) => sum + t.score, 0) / testAttempts.length
      : null
    
    const testPassRate = testAttempts.length > 0
      ? (testAttempts.filter(t => t.passed).length / testAttempts.length) * 100
      : null
    
    return {
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      completions,
      dropOffs,
      completionRate: enrollments.length > 0 ? Math.round((completions / enrollments.length) * 100) : 0,
      hasTest: !!lesson.test,
      testAttempts: testAttempts.length,
      avgTestScore: avgTestScore ? Math.round(avgTestScore) : null,
      testPassRate: testPassRate ? Math.round(testPassRate) : null,
    }
  })
  
  // Users who stopped at each lesson (for deep dive)
  const stuckUsers = enrollments
    .filter(e => e.status === 'active' && e.lastLessonId)
    .map(e => ({
      userId: e.user.id,
      userName: e.user.name || e.user.email,
      lastLessonId: e.lastLessonId,
      progress: e.progress,
      lastAccessedAt: e.lastAccessedAt,
      daysSinceAccess: Math.floor((Date.now() - e.lastAccessedAt.getTime()) / (1000 * 60 * 60 * 24)),
    }))
    .sort((a, b) => b.daysSinceAccess - a.daysSinceAccess)
  
  // Summary stats
  const totalEnrollments = enrollments.length
  const completedCount = enrollments.filter(e => e.status === 'completed').length
  const activeCount = enrollments.filter(e => e.status === 'active').length
  const avgProgress = enrollments.length > 0
    ? enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length
    : 0

  return NextResponse.json({
    courseId,
    summary: {
      totalEnrollments,
      completed: completedCount,
      active: activeCount,
      completionRate: totalEnrollments > 0 ? Math.round((completedCount / totalEnrollments) * 100) : 0,
      averageProgress: Math.round(avgProgress),
    },
    lessonAnalytics,
    stuckUsers: stuckUsers.slice(0, 50), // Top 50 stuck users
    dropOffHotspots: Object.entries(dropOffPoints)
      .map(([lessonId, count]) => ({
        lessonId,
        lessonTitle: lessons.find(l => l.id === lessonId)?.title || lessonId,
        dropOffCount: count,
      }))
      .sort((a, b) => b.dropOffCount - a.dropOffCount)
      .slice(0, 10), // Top 10 drop-off points
  })
}
