import { Course } from '../types'
import { BookOpen, User, Clock, Star } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { formatNumber } from '@/shared/lib/utils'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const levelLabels: Record<string, string> = {
  'beginner': 'Начальный',
  'intermediate': 'Средний',
  'advanced': 'Продвинутый',
}

const languageLabels: Record<string, string> = {
  'ru': 'Русский',
  'en': 'English',
}

interface CourseCardProps {
  course: Course
  actualStudentsCount?: number
}

export function CourseCard({ course, actualStudentsCount }: CourseCardProps) {
  return (
    <Link href={`/tools/${course.id}`}>
      <div 
        className="h-full transition-all duration-300 cursor-pointer overflow-hidden rounded-xl"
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
        {/* Изображение */}
        <div className="h-28 sm:h-32 relative overflow-hidden">
          {/* Фоновое изображение */}
          {course.imageUrl ? (
            <>
              <Image
                src={course.imageUrl}
                alt={course.title}
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-black/40" />
            </>
          ) : (
            <>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: 0,
                  bottom: 0,
                  width: '100%',
                  height: '100%',
                  backgroundImage: 'url(/competitions/courses.webp)',
                  backgroundSize: 'contain',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                }}
              />
              <div className="absolute inset-0 bg-black/40" />
            </>
          )}
          <div className="absolute bottom-2 left-2 flex gap-2">
            <span
              className="px-3 py-1.5 rounded-full text-xs font-medium"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#FFF',
              }}
            >
              {course.category}
            </span>
            <span
              className="px-3 py-1.5 rounded-full text-xs font-medium"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#FFF',
              }}
            >
              {languageLabels[course.language]}
            </span>
          </div>
        </div>
        
        <div className="p-4">
          {/* Заголовок */}
          <h3 
            className={`${interTight.className} text-base font-semibold mb-2 line-clamp-2 min-h-[2.5rem]`}
            style={{
              color: '#FFF',
              fontFamily: 'Inter Tight, sans-serif',
              fontWeight: 400,
            }}
          >
            {course.title}
          </h3>
          
          {/* Автор */}
          <div className="flex items-center gap-1.5 text-sm mb-3" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
            <User className="w-3.5 h-3.5" />
            <span className="truncate">{course.author}</span>
          </div>

          {/* Метаданные */}
          <div className="space-y-2 mb-3">
            {/* Уровень */}
            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
              <BookOpen className="w-3.5 h-3.5" />
              <span className="font-medium">{levelLabels[course.level]}</span>
            </div>
            
            {/* Длительность */}
            {course.duration && (
              <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                <Clock className="w-3.5 h-3.5" />
                <span>{course.duration}</span>
              </div>
            )}
            
            {/* Количество уроков */}
            {course.lessonsCount && (
              <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                <BookOpen className="w-3.5 h-3.5" />
                <span>{course.lessonsCount} уроков</span>
              </div>
            )}
          </div>

          {/* Футер с количеством студентов и рейтингом */}
          <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
              <User className="w-3.5 h-3.5" />
              <span>{formatNumber(actualStudentsCount ?? course.studentsCount)}</span>
            </div>
            {course.rating && (
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                <span className="text-xs font-medium" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>{course.rating}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
