import { Tool } from '../types'
import { User, Star, Download, Calendar, Code } from 'lucide-react'
import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { formatNumber } from '@/shared/lib/utils'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const typeLabels: Record<string, string> = {
  'API': 'API',
  'Library': 'Библиотека',
  'Screener': 'Скринер',
  'Platform': 'Платформа',
  'Other': 'Другое',
}

interface ToolCardProps {
  tool: Tool
}

export function ToolCard({ tool }: ToolCardProps) {
  // Форматируем дату обновления
  const uploadDate = new Date(tool.uploadDate)
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - uploadDate.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  const updatedText = diffDays === 0 ? 'Обновлено сегодня' : 
                     diffDays === 1 ? 'Обновлено вчера' : 
                     diffDays < 7 ? `Обновлено ${diffDays} дн. назад` :
                     diffDays < 30 ? `Обновлено ${Math.floor(diffDays / 7)} нед. назад` :
                     `Обновлено ${Math.floor(diffDays / 30)} мес. назад`
  
  return (
    <Link href={`/tools/${tool.id}`}>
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
        <div className="h-32 relative overflow-hidden">
          {/* Фоновое изображение */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
              width: '100%',
              height: '100%',
              backgroundImage: 'url(/competitions/finam-challenge.webp)',
              backgroundSize: 'contain',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          />
          {/* Затемнение для лучшей читаемости */}
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute bottom-2 left-2 flex gap-2">
            <span
              className="px-3 py-1.5 rounded-full text-xs font-medium"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#FFF',
              }}
            >
              {tool.category}
            </span>
            <span
              className="px-3 py-1.5 rounded-full text-xs font-medium"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#FFF',
              }}
            >
              {typeLabels[tool.type]}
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
            {tool.title}
          </h3>
          
          {/* Автор */}
          <div className="flex items-center gap-1.5 text-sm mb-3" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
            <User className="w-3.5 h-3.5" />
            <span className="truncate">{tool.author}</span>
          </div>

          {/* Метаданные */}
          <div className="space-y-2 mb-3">
            {/* Рейтинг */}
            {tool.rating && (
              <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                <span className="font-medium">Usability {tool.rating}</span>
              </div>
            )}
            
            {/* Дата обновления */}
            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
              <Calendar className="w-3.5 h-3.5" />
              <span>{updatedText}</span>
            </div>
            
            {/* Версия и язык */}
            {tool.version && (
              <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                <Code className="w-3.5 h-3.5" />
                <span>
                  v{tool.version}
                  {tool.language && tool.language.length > 0 && ` · ${tool.language.join(', ')}`}
                </span>
              </div>
            )}
          </div>

          {/* Футер с количеством скачиваний */}
          <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
              <Download className="w-3.5 h-3.5" />
              <span>{formatNumber(tool.downloadCount)}</span>
            </div>
            {tool.rating && (
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                <span className="text-xs font-medium" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>{tool.rating}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
