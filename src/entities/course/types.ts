export type CourseCategory = 'Trading' | 'Finance' | 'Programming' | 'Data Science' | 'Other'
export type CourseLevel = 'beginner' | 'intermediate' | 'advanced'
export type CourseStatus = 'upcoming' | 'active' | 'completed'
export type CourseLanguage = 'ru' | 'en'

export interface Course {
  id: string
  title: string
  description: string
  shortDescription: string
  category: CourseCategory
  level: CourseLevel
  status: CourseStatus
  language: CourseLanguage
  duration?: string // например "8 недель", "40 часов"
  lessonsCount?: number
  studentsCount: number
  rating?: number
  tags: string[]
  startDate?: string
  author: string
  imageUrl?: string
  price?: number
  isFree?: boolean
  enrollmentUrl?: string
}

export type QuestionType = 'single-choice' | 'multiple-choice' | 'text' | 'code'

export interface Question {
  id: string
  type: QuestionType
  question: string
  options?: string[] // для single-choice и multiple-choice
  correctAnswer?: string | string[] // правильный ответ
  explanation?: string // объяснение правильного ответа
  points: number
}

export interface Test {
  id: string
  title: string
  description?: string
  questions: Question[]
  passingScore?: number // минимальный балл для прохождения
  timeLimit?: number // лимит времени в минутах
}

export interface Lesson {
  id: string
  courseId: string
  title: string
  description: string
  content: string // HTML или markdown контент урока
  order: number // порядок урока в курсе
  duration?: string // длительность урока
  videoUrl?: string
  resources?: Array<{
    title: string
    url: string
    type: 'document' | 'video' | 'code' | 'link'
  }>
  test?: Test // тестовое задание для урока
}
