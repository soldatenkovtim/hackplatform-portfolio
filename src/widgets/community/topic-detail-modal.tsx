'use client'

import { useEffect } from 'react'
import { Card, Badge, Button } from '@/shared/ui'
import {
  X,
  User,
  Clock,
  MessageSquare,
  TrendingUp,
  ArrowLeft,
} from 'lucide-react'
import { CommentsSection } from '@/entities/blog/ui/comments-section'
import { formatDate } from '@/shared/lib/utils'

export interface Topic {
  id: string
  title: string
  content: string
  author: string
  authorAvatar?: string
  replies: number
  views: number
  lastActivity: string
  createdAt: string
  category: string
  tags?: string[]
}

interface TopicDetailModalProps {
  topic: Topic | null
  isOpen: boolean
  onClose: () => void
}

export function TopicDetailModal({
  topic,
  isOpen,
  onClose,
}: TopicDetailModalProps) {
  // Закрытие по Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  // Блокировка скролла фона
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen || !topic) return null

  // Разбиваем контент на параграфы
  const contentParagraphs = topic.content.split('\n\n').filter((p) => p.trim())

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Заголовок модального окна */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <Badge variant="primary">{topic.category}</Badge>
              {topic.tags?.slice(0, 3).map((tag) => (
                <Badge key={tag}>#{tag}</Badge>
              ))}
            </div>
            <h2 className="text-2xl font-bold text-gray-900">{topic.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="ml-4 p-2 hover:bg-gray-200 rounded-full transition-colors"
            aria-label="Close"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Контент с прокруткой */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Информация об авторе и теме */}
            <div className="flex items-center gap-4 text-sm text-gray-600 pb-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                {topic.authorAvatar ? (
                  <img
                    src={topic.authorAvatar}
                    alt={topic.author}
                    className="w-8 h-8 rounded-full"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-4 h-4 text-primary" />
                  </div>
                )}
                <span className="font-medium text-gray-900">{topic.author}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>Created {formatDate(topic.createdAt)}</span>
              </div>
              <div className="flex items-center gap-1">
                <MessageSquare className="w-4 h-4" />
                <span>{topic.replies} replies</span>
              </div>
              <div className="flex items-center gap-1">
                <TrendingUp className="w-4 h-4" />
                <span>{topic.views} views</span>
              </div>
            </div>

            {/* Основной контент темы */}
            <Card>
              <div className="p-6">
                <div className="prose prose-lg max-w-none">
                  {contentParagraphs.map((paragraph, index) => {
                    // Проверяем, является ли параграф заголовком
                    if (paragraph.startsWith('## ')) {
                      return (
                        <h2
                          key={index}
                          className="text-2xl font-bold text-gray-900 mt-6 mb-3 first:mt-0"
                        >
                          {paragraph.replace('## ', '')}
                        </h2>
                      )
                    }
                    if (paragraph.startsWith('### ')) {
                      return (
                        <h3
                          key={index}
                          className="text-xl font-semibold text-gray-900 mt-4 mb-2"
                        >
                          {paragraph.replace('### ', '')}
                        </h3>
                      )
                    }
                    // Проверяем, является ли параграф списком
                    if (paragraph.startsWith('- ')) {
                      const items = paragraph
                        .split('\n')
                        .filter((line) => line.trim().startsWith('- '))
                      return (
                        <ul key={index} className="list-disc list-inside space-y-2 my-4">
                          {items.map((item, itemIndex) => (
                            <li key={itemIndex} className="text-gray-700">
                              {item.replace(/^-\s*/, '')}
                            </li>
                          ))}
                        </ul>
                      )
                    }
                    // Обычный параграф
                    return (
                      <p key={index} className="text-gray-700 leading-relaxed mb-4">
                        {paragraph}
                      </p>
                    )
                  })}
                </div>
              </div>
            </Card>

            {/* Комментарии */}
            <div id="comments">
              <CommentsSection postId={`topic-${topic.id}`} />
            </div>
          </div>
        </div>

        {/* Футер с кнопкой закрытия */}
        <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end">
          <Button variant="ghost" onClick={onClose}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}
