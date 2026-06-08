import { NextResponse } from 'next/server'
import { getAllCourses } from '@/entities/course/data'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const courses = getAllCourses()
    
    // Get enrollment counts from database
    const enrollmentCounts = await prisma.courseEnrollment.groupBy({
      by: ['courseId'],
      _count: true,
    })
    
    const countMap = new Map(
      enrollmentCounts.map(e => [e.courseId, e._count])
    )
    
    const stats: Record<string, { studentsCount: number }> = {}
    
    for (const course of courses) {
      stats[course.id] = {
        studentsCount: countMap.get(course.id) || 0
      }
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching course stats:', error)
    return NextResponse.json(
      { error: 'Error при получении статистики курсов' },
      { status: 500 }
    )
  }
}
