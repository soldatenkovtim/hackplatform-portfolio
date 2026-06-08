'use client'

import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { getStreamById } from '@/entities/stream'
import { Badge } from '@/shared/ui'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { formatNumber } from '@/shared/lib/utils'
import {
  ArrowLeft,
  Calendar,
  User,
  Tag,
  Clock,
  Play,
  Eye,
  Video,
  ExternalLink,
} from 'lucide-react'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

export default function StreamPage() {
  const params = useParams()
  const router = useRouter()
  const streamId = params?.id as string | undefined

  const stream = streamId ? getStreamById(streamId) : null

  // Если стрим не найден
  if (streamId && !stream) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <section className="py-20 page-section" style={{ backgroundColor: '#0D0512', marginTop: '40px' }}>
          <div className="page-container">
            <Link
              href="/tools?tab=streams"
              className="inline-flex items-center gap-2 transition-colors mb-8"
              style={{ color: 'rgba(255, 255, 255, 0.72)' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#FFF' }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)' }}
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to streams</span>
            </Link>
            <div 
              className="rounded-xl p-12 text-center"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <h1 
                className={`${interTight.className} text-3xl mb-4`}
                style={{
                  color: '#FFF',
                  fontFamily: 'Inter Tight, sans-serif',
                  fontWeight: 400,
                }}
              >
                Stream not found
              </h1>
              <p className="mb-6" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                Unfortunately, a stream with this ID does not exist.
              </p>
              <Link href="/tools?tab=streams">
                <span style={{ color: '#A78BFA' }} className="hover:underline">
                  Back to streams list
                </span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    )
  }

  // Если ID еще не загружен
  if (!streamId || !stream) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <section className="py-20 page-section" style={{ backgroundColor: '#0D0512', marginTop: '40px' }}>
          <div className="page-container">
            <div className="text-center py-12">
              <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Loading...</p>
            </div>
          </div>
        </section>
      </div>
    )
  }

  const categoryColors: Record<string, string> = {
    'Trading': 'from-blue-500 to-cyan-500',
    'Programming': 'from-purple-500 to-pink-500',
    'Data Science': 'from-green-500 to-emerald-500',
    'Finance': 'from-indigo-500 to-blue-500',
    'Other': 'from-gray-500 to-slate-500',
  }
  const gradientClass = categoryColors[stream.category] || categoryColors['Other']

  const statusLabels: Record<string, string> = {
    'live': 'Live',
    'upcoming': 'Coming soon',
    'recorded': 'Recording',
  }

  const statusColors: Record<string, string> = {
    'live': 'bg-red-600 text-white border-red-600',
    'upcoming': 'bg-yellow-500 text-white border-yellow-500',
    'recorded': 'bg-gray-600 text-white border-gray-600',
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
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      <section className="py-20 page-section" style={{ backgroundColor: '#0D0512', marginTop: '40px' }}>
        <div className="page-container">
          {/* Кнопка назад */}
          <div className="mb-6">
            <Link href="/tools?tab=streams">
              <button
                className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  color: '#FFF',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                }}
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back to streams</span>
              </button>
            </Link>
          </div>

          {/* Шапка с изображением для стрима */}
          <div 
            className="relative mb-8 rounded-xl overflow-hidden"
            style={{
              height: '400px',
              marginBottom: '32px',
            }}
          >
            {/* Фоновое изображение */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
                width: '100%',
                backgroundImage: 'url(/competitions/courses.webp)',
                backgroundSize: 'cover',
                backgroundPosition: 'center center',
                backgroundRepeat: 'no-repeat',
                zIndex: 1,
              }}
            />
            {/* Затемнение для лучшей читаемости текста */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                zIndex: 2,
              }}
            />
            {/* Контент шапки */}
            <div
              style={{
                position: 'relative',
                zIndex: 3,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '40px',
              }}
            >
              <div className="flex items-center gap-3 mb-4 flex-wrap">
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
              <h1 
                className={`${interTight.className} text-4xl md:text-5xl mb-4`}
                style={{
                  color: '#FFF',
                  fontFamily: 'Inter Tight, sans-serif',
                  fontStyle: 'normal',
                  fontWeight: 400,
                  lineHeight: '1.15',
                }}
              >
                {stream.title}
              </h1>
              <p 
                className="text-lg max-w-2xl"
                style={{
                  color: 'rgba(255, 255, 255, 0.9)',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '1.125rem',
                  fontStyle: 'normal',
                  fontWeight: 400,
                  lineHeight: '1.5rem',
                  letterSpacing: '-0.17px',
                }}
              >
                {stream.shortDescription}
              </p>
            </div>
          </div>

          {/* Основной контент */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Левая колонка - основная информация */}
            <div className="lg:col-span-2 space-y-6">
              {/* Превью/изображение */}
              <div className="h-96 relative overflow-hidden rounded-xl">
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
                <div className="absolute top-4 right-4">
                  <Badge
                    variant="primary"
                    className={`text-sm ${statusColors[stream.status]}`}
                  >
                    {statusLabels[stream.status]}
                  </Badge>
                </div>

                {/* Иконка Play для записей */}
                {stream.status === 'recorded' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center cursor-pointer hover:bg-white/30 transition-all">
                      <Play className="w-12 h-12 text-white ml-1" fill="white" />
                    </div>
                  </div>
                )}

                {/* Категория */}
                <div className="absolute bottom-4 left-4">
                  <Badge variant="primary" className="text-sm bg-white/20 backdrop-blur-sm text-white border-white/30">
                    {stream.category}
                  </Badge>
                </div>
              </div>

              {/* Описание */}
              <div>
                <div 
                  className="prose prose-invert max-w-none"
                  style={{
                    color: 'rgba(255, 255, 255, 0.72)',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '1rem',
                    lineHeight: '1.6',
                  }}
                >
                  <div 
                    className="whitespace-pre-line"
                    style={{
                      color: 'rgba(255, 255, 255, 0.72)',
                    }}
                  >
                    {stream.description}
                  </div>
                </div>
              </div>

              {/* Кнопка просмотра/регистрации */}
              {stream.status === 'recorded' && stream.streamUrl && (
                <div>
                  <a
                    href={stream.streamUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all"
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFF',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1'
                    }}
                  >
                    <Play className="w-5 h-5" />
                    <span>Watch recording</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              )}

              {stream.status === 'upcoming' && stream.scheduledDate && (
                <div>
                  <div 
                    className="rounded-xl p-6"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    <h3 
                      className={`${interTight.className} text-xl mb-4`}
                      style={{
                        color: '#FFF',
                        fontFamily: 'Inter Tight, sans-serif',
                        fontWeight: 400,
                      }}
                    >
                      Webinar scheduled
                    </h3>
                    <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                      This webinar will take place {formatDate(stream.scheduledDate)}. 
                      Don&apos;t forget to add the event to your calendar!
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Правая колонка - метаданные */}
            <div className="space-y-6">
              <div 
                className="rounded-xl p-6"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <h3 
                  className={`${interTight.className} text-lg mb-4`}
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter Tight, sans-serif',
                    fontWeight: 400,
                  }}
                >
                  Information
                </h3>
                
                <div className="space-y-4">
                  {/* Автор */}
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                    <div>
                      <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Author</div>
                      <div style={{ color: '#FFF' }}>{stream.author}</div>
                    </div>
                  </div>

                  {/* Дата */}
                  {stream.status === 'recorded' && stream.startDate && (
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                      <div>
                        <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Event date</div>
                        <div style={{ color: '#FFF' }}>{formatDate(stream.startDate)}</div>
                      </div>
                    </div>
                  )}

                  {stream.status === 'upcoming' && stream.scheduledDate && (
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                      <div>
                        <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Scheduled</div>
                        <div style={{ color: '#FFF' }}>{formatDate(stream.scheduledDate)}</div>
                      </div>
                    </div>
                  )}

                  {/* Длительность */}
                  {stream.status === 'recorded' && stream.duration && (
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                      <div>
                        <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Duration</div>
                        <div style={{ color: '#FFF' }}>{stream.duration}</div>
                      </div>
                    </div>
                  )}

                  {/* Просмотры */}
                  <div className="flex items-center gap-3">
                    <Eye className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                    <div>
                      <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Views</div>
                      <div style={{ color: '#FFF' }}>{formatNumber(stream.viewCount)}</div>
                    </div>
                  </div>

                  {/* Лайки */}
                  {stream.likeCount !== undefined && (
                    <div className="flex items-center gap-3">
                      <span className="text-xl">❤️</span>
                      <div>
                        <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Likes</div>
                        <div style={{ color: '#FFF' }}>{formatNumber(stream.likeCount)}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Теги */}
              {stream.tags && stream.tags.length > 0 && (
                <div 
                  className="mb-8 rounded-xl p-6"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div className="flex items-center gap-2 mb-4">
                    <Tag className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                    <h3 className="font-semibold" style={{ color: '#FFF' }}>Tags</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {stream.tags.map((tag) => (
                      <Badge key={tag} variant="primary">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
