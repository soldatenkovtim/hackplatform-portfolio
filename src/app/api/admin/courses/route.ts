import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { Course } from '@/entities/course/types'
import { getAllCourses } from '@/entities/course/data'
import fs from 'fs'
import path from 'path'
import { dataPath } from '@/shared/lib/runtime-data-dir'

const DATA_FILE = dataPath('courses.json')

const isFsAvailable = typeof fs !== 'undefined' && typeof fs.existsSync === 'function'

function loadCoursesFromFile(): Course[] {
  if (!isFsAvailable) return []
  try {
    const dataDir = path.dirname(DATA_FILE)
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'))
    }
  } catch (e) {
    console.error('Error loading courses:', e)
  }
  return []
}

function saveCoursesToFile(courses: Course[]) {
  if (!isFsAvailable) return
  try {
    const dataDir = path.dirname(DATA_FILE)
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
    fs.writeFileSync(DATA_FILE, JSON.stringify(courses, null, 2), 'utf-8')
  } catch (e) {
    console.error('Error saving courses:', e)
  }
}

/** Возвращает объединённый список: дефолтные курсы из кода + переопределения из .data/courses.json (по id) */
function getMergedCourses(): Course[] {
  const defaultList = getAllCourses()
  const overlay = loadCoursesFromFile()
  const byId = new Map<string, Course>()
  defaultList.forEach((c) => byId.set(c.id, c))
  overlay.forEach((c) => byId.set(c.id, c))
  return Array.from(byId.values())
}

// GET — список курсов для админки (дефолт + сохранённые правки)
export async function GET(request: NextRequest) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck
  const list = getMergedCourses()
  return NextResponse.json(list)
}

// POST — создать новый курс (сохраняем в .data/courses.json)
export async function POST(request: NextRequest) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck
  try {
    const body = await request.json()
    const id = `course-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
    const tags = Array.isArray(body.tags) ? body.tags : (typeof body.tags === 'string' ? body.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : [])
    const newCourse: Course = {
      id,
      title: body.title || 'Новый курс',
      description: body.description || '',
      shortDescription: body.shortDescription || body.description?.slice(0, 150) || '',
      category: body.category || 'Other',
      level: body.level || 'intermediate',
      status: body.status || 'active',
      language: body.language || 'en',
      duration: body.duration,
      lessonsCount: body.lessonsCount,
      studentsCount: typeof body.studentsCount === 'number' ? body.studentsCount : 0,
      rating: body.rating,
      tags,
      startDate: body.startDate,
      author: body.author || 'Collab',
      imageUrl: body.imageUrl,
      price: body.price,
      isFree: body.isFree !== false,
      enrollmentUrl: body.enrollmentUrl,
    }
    const list = loadCoursesFromFile()
    list.push(newCourse)
    saveCoursesToFile(list)
    return NextResponse.json(newCourse, { status: 201 })
  } catch (e) {
    console.error('Error creating course:', e)
    return NextResponse.json({ error: 'Error при создании курса' }, { status: 500 })
  }
}
