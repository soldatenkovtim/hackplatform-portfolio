'use client'

import { Stream } from '../types'
import { Eye, Calendar, Clock, User } from 'lucide-react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import Link from 'next/link'
import { formatNumber } from '@/shared/lib/utils'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface StreamCardProps {
  stream: Stream
}

export function StreamCard({ stream }: StreamCardProps) {
  const statusLabels: Record<Stream['status'], string> = {
    'live': 'В эфире',
    'upcoming': 'Скоро',
    'recorded': 'Запись',
  }

  const formatDate = (dateString?: string): string => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  }

  return (
    <Link href={`/tools/streams/${stream.id}`}>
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
        {/* Изображение/превью */}
        <div className="h-48 relative overflow-hidden">
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
              width: '100%',
              height: '100%',
              backgroundImage: stream.thumbnailUrl 
                ? `url(${stream.thumbnailUrl})` 
                : 'url(/competitions/courses.webp)',
              backgroundSize: 'cover',
              backgroundPosition: 'center center',
              backgroundRepeat: 'no-repeat',
            }}
          />
          <div className="absolute inset-0 bg-black/40" />
          
          {/* Статус бейдж */}
          <div className="absolute top-2 right-2">
            <span
              className="px-3 py-1.5 rounded-full text-xs font-medium"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#FFF',
              }}
            >
              {statusLabels[stream.status]}
            </span>
          </div>

          {/* Категория */}
          <div className="absolute bottom-2 left-2">
            <span
              className="px-3 py-1.5 rounded-full text-xs font-medium"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#FFF',
              }}
            >
              {stream.category}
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
            {stream.title}
          </h3>
          
          {/* Автор */}
          <div className="flex items-center gap-1.5 text-sm mb-3" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
            <User className="w-3.5 h-3.5" />
            <span className="truncate">{stream.author}</span>
          </div>

          {/* Метаданные */}
          <div className="space-y-2 mb-3">
            {/* Дата/время */}
            {stream.status === 'upcoming' && stream.scheduledDate && (
              <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                <Calendar className="w-3.5 h-3.5" />
                <span>{formatDate(stream.scheduledDate)}</span>
              </div>
            )}
            {stream.status === 'recorded' && stream.startDate && (
              <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                <Calendar className="w-3.5 h-3.5" />
                <span>{formatDate(stream.startDate)}</span>
              </div>
            )}
            
            {/* Длительность для записей */}
            {stream.status === 'recorded' && stream.duration && (
              <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                <Clock className="w-3.5 h-3.5" />
                <span>{stream.duration}</span>
              </div>
            )}
          </div>

          {/* Футер с просмотрами */}
          <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
              <Eye className="w-3.5 h-3.5" />
              <span>{formatNumber(stream.viewCount)}</span>
            </div>
            {stream.likeCount !== undefined && (
              <div className="flex items-center gap-1 text-xs" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                <span>❤️ {stream.likeCount}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
