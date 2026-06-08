import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { Course } from '@/entities/course/types'
import { getCourseById } from '@/entities/course/data'
import fs from 'fs'
import path from 'path'
import { dataPath } from '@/shared/lib/runtime-data-dir'

const DATA_FILE = dataPath('courses.json')

const isFsAvailable = typeof fs !== 'undefined' && typeof fs.existsSync === 'function'

function loadCoursesFromFile(): Course[] {
  if (!isFsAvailable) return []
  try {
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

function getMergedCourse(id: string): Course | null {
  const base = getCourseById(id) ?? null
  const overlay = loadCoursesFromFile().find((c) => c.id === id) ?? null
  if (!base && !overlay) return null
  return { ...base, ...overlay, id } as Course
}

// GET — один курс по id (дефолт + правки из файла)
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const adminCheck = await requireAdmin(_request)
  if (adminCheck) return adminCheck
  const { id } = params
  const course = getMergedCourse(id)
  if (!course) {
    return NextResponse.json({ error: 'Курс не найден' }, { status: 404 })
  }
  return NextResponse.json(course)
}

// PUT — обновить курс (сохраняем правки в .data/courses.json)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck
  try {
    const { id } = params
    const body = await request.json()
    const base = getCourseById(id)
    const overlayList = loadCoursesFromFile()
    const idx = overlayList.findIndex((c) => c.id === id)

    const updated: Course = {
      ...(base ?? {}),
      ...(idx >= 0 ? overlayList[idx] : {}),
      ...body,
      id,
    } as Course

    if (idx >= 0) {
      overlayList[idx] = updated
    } else {
      overlayList.push(updated)
    }
    saveCoursesToFile(overlayList)
    return NextResponse.json(updated)
  } catch (e) {
    console.error('Error updating course:', e)
    return NextResponse.json(
      { error: 'Error при обновлении курса' },
      { status: 500 }
    )
  }
}
