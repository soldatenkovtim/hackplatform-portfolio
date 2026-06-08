/**
 * Migration script to transfer course progress data from JSON files to SQLite database.
 * 
 * Run with: npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/migrate-course-progress-to-db.ts
 * Or: npx tsx scripts/migrate-course-progress-to-db.ts
 */

import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient()

const ENROLLMENTS_FILE = path.join(process.cwd(), '.data', 'course-enrollments.json')
const USER_PROGRESS_FILE = path.join(process.cwd(), '.data', 'user-course-progress.json')

interface OldUserProgress {
  courseId: string
  progress: number
  completedLessons: string[]
  testResults?: Record<string, {
    lessonId: string
    score: number
    passed: boolean
    completedAt: string
    answers: Record<string, string | string[]>
  }>
  lastLessonId?: string | null
  lastAccessedAt: string
  enrolledAt: string
}

async function migrate() {
  console.log('Starting migration of course progress data...')
  
  // Load JSON files
  let enrollments: Record<string, string[]> = {}
  let userProgress: Record<string, Record<string, OldUserProgress>> = {}
  
  if (fs.existsSync(ENROLLMENTS_FILE)) {
    enrollments = JSON.parse(fs.readFileSync(ENROLLMENTS_FILE, 'utf-8'))
    console.log(`Loaded ${Object.keys(enrollments).length} course enrollments from JSON`)
  } else {
    console.log('No enrollments file found, skipping enrollments migration')
  }
  
  if (fs.existsSync(USER_PROGRESS_FILE)) {
    userProgress = JSON.parse(fs.readFileSync(USER_PROGRESS_FILE, 'utf-8'))
    console.log(`Loaded progress for ${Object.keys(userProgress).length} users from JSON`)
  } else {
    console.log('No user progress file found, skipping progress migration')
  }
  
  let enrollmentCount = 0
  let lessonProgressCount = 0
  let testAttemptCount = 0
  let errors: string[] = []
  
  // Process enrollments and progress
  for (const [courseId, userIds] of Object.entries(enrollments)) {
    for (const userId of userIds) {
      try {
        // Get progress data for this user/course
        const progress = userProgress[userId]?.[courseId]
        
        // Check if enrollment already exists
        const existing = await prisma.courseEnrollment.findUnique({
          where: { userId_courseId: { userId, courseId } },
        })
        
        if (existing) {
          console.log(`  Skipping existing enrollment: ${userId} -> ${courseId}`)
          continue
        }
        
        // Determine status
        let status = 'active'
        if (progress?.progress >= 100) {
          status = 'completed'
        }
        
        // Create enrollment
        const enrollment = await prisma.courseEnrollment.create({
          data: {
            userId,
            courseId,
            status,
            progress: progress?.progress || 0,
            lastLessonId: progress?.lastLessonId || null,
            enrolledAt: progress?.enrolledAt ? new Date(progress.enrolledAt) : new Date(),
            lastAccessedAt: progress?.lastAccessedAt ? new Date(progress.lastAccessedAt) : new Date(),
            completedAt: status === 'completed' ? new Date(progress?.lastAccessedAt || Date.now()) : null,
          },
        })
        enrollmentCount++
        
        // Create lesson progress records
        if (progress?.completedLessons) {
          for (const lessonId of progress.completedLessons) {
            try {
              await prisma.lessonProgress.create({
                data: {
                  enrollmentId: enrollment.id,
                  userId,
                  courseId,
                  lessonId,
                  status: 'completed',
                  startedAt: new Date(progress.enrolledAt || Date.now()),
                  completedAt: new Date(progress.lastAccessedAt || Date.now()),
                  viewCount: 1,
                },
              })
              lessonProgressCount++
            } catch (e) {
              // Skip duplicate lesson progress
            }
          }
        }
        
        // Create test attempt records
        if (progress?.testResults) {
          for (const [lessonId, testResult] of Object.entries(progress.testResults)) {
            try {
              await prisma.testAttempt.create({
                data: {
                  enrollmentId: enrollment.id,
                  userId,
                  courseId,
                  lessonId,
                  score: testResult.score,
                  passed: testResult.passed,
                  totalQuestions: Object.keys(testResult.answers || {}).length,
                  correctAnswers: Math.round((testResult.score / 100) * Object.keys(testResult.answers || {}).length),
                  answers: JSON.stringify(testResult.answers || {}),
                  attemptedAt: testResult.completedAt ? new Date(testResult.completedAt) : new Date(),
                  attemptNumber: 1,
                },
              })
              testAttemptCount++
            } catch (e) {
              // Skip errors
            }
          }
        }
        
        console.log(`  Migrated: ${userId} -> ${courseId} (${progress?.progress || 0}%)`)
      } catch (error) {
        const errorMsg = `Error migrating ${userId} -> ${courseId}: ${error}`
        console.error(`  ${errorMsg}`)
        errors.push(errorMsg)
      }
    }
  }
  
  console.log('\n=== Migration Summary ===')
  console.log(`Enrollments created: ${enrollmentCount}`)
  console.log(`Lesson progress records created: ${lessonProgressCount}`)
  console.log(`Test attempts created: ${testAttemptCount}`)
  
  if (errors.length > 0) {
    console.log(`\nErrors (${errors.length}):`)
    errors.forEach(e => console.log(`  - ${e}`))
  }
  
  // Backup original files
  if (enrollmentCount > 0) {
    const backupSuffix = `.backup-${Date.now()}`
    
    if (fs.existsSync(ENROLLMENTS_FILE)) {
      fs.renameSync(ENROLLMENTS_FILE, ENROLLMENTS_FILE + backupSuffix)
      console.log(`\nBacked up ${ENROLLMENTS_FILE}`)
    }
    
    if (fs.existsSync(USER_PROGRESS_FILE)) {
      fs.renameSync(USER_PROGRESS_FILE, USER_PROGRESS_FILE + backupSuffix)
      console.log(`Backed up ${USER_PROGRESS_FILE}`)
    }
  }
  
  console.log('\nMigration complete!')
}

migrate()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
