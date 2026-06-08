'use client'

import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, Badge, Button } from '@/shared/ui'
import { formatRelativeTime } from '@/shared/lib/utils'
import { User, ArrowLeft, MessageSquare, TrendingUp, Clock } from 'lucide-react'
import { CommentsSection } from '@/entities/community/ui/comments-section'
import { TopicVotes } from '@/entities/community/ui'

// Mock данные для обсуждений
const mockDiscussions = [
  {
    id: 'disc-1',
    title: 'Лучшие практики работы с pandas',
    author: {
      id: 'user-1',
      name: 'Иван Иванов',
      username: 'ivan_python',
      avatar: null,
    },
    content: `Хочу поделиться опытом работы с pandas. Какие методы вы используете для оптимизации?

В последнее время я работаю с большими датасетами и заметил, что некоторые операции занимают очень много времени. Вот несколько техник, которые я использую:

1. **Использование категориальных типов данных** - это может значительно уменьшить потребление памяти
2. **Векторизация операций** - избегаю циклов, использую apply только когда необходимо
3. **Оптимизация чтения файлов** - использую chunksize для больших файлов

Какие еще методы оптимизации вы знаете? Поделитесь своим опытом!`,
    replies: 12,
    views: 245,
    upvotes: 34,
    downvotes: 2,
    createdAt: '2024-01-15T10:30:00',
    lastActivity: '2024-01-15T14:20:00',
    tags: ['pandas', 'python', 'optimization'],
    isPinned: true,
  },
  {
    id: 'disc-2',
    title: 'Вопрос по обработке временных рядов',
    author: {
      id: 'user-2',
      name: 'Елена Волкова',
      username: 'elena_ts',
      avatar: null,
    },
    content: `Как правильно обрабатывать пропуски в временных рядах? Есть ли готовые решения?

У меня есть временной ряд с пропусками данных. Нужно понять, как лучше их обработать:
- Интерполяция?
- Заполнение предыдущими значениями?
- Удаление пропусков?

Какие библиотеки вы рекомендуете?`,
    replies: 8,
    views: 156,
    upvotes: 18,
    downvotes: 1,
    createdAt: '2024-01-14T15:45:00',
    lastActivity: '2024-01-15T09:10:00',
    tags: ['time-series', 'data-cleaning'],
    isPinned: false,
  },
  {
    id: 'disc-3',
    title: 'Обзор новых библиотек для ML',
    author: {
      id: 'user-3',
      name: 'Сергей Новиков',
      username: 'sergey_ml',
      avatar: null,
    },
    content: `Какие новые библиотеки появились в 2024 году? Что стоит попробовать?

Интересуют библиотеки для:
- Обработки данных
- Машинного обучения
- Визуализации

Поделитесь своими находками!`,
    replies: 25,
    views: 389,
    upvotes: 52,
    downvotes: 3,
    createdAt: '2024-01-13T11:20:00',
    lastActivity: '2024-01-15T16:30:00',
    tags: ['ml', 'libraries', '2024'],
    isPinned: false,
  },
  {
    id: 'disc-4',
    title: 'Помощь с проектом по классификации изображений',
    author: {
      id: 'user-4',
      name: 'Анна Смирнова',
      username: 'anna_cv',
      avatar: null,
    },
    content: `Работаю над проектом по классификации изображений. Нужен совет по архитектуре модели.

Использую CNN, но точность не очень высокая. Какие архитектуры вы рекомендуете?
- ResNet?
- EfficientNet?
- Vision Transformer?

Также интересует вопрос по аугментации данных.`,
    replies: 15,
    views: 278,
    upvotes: 28,
    downvotes: 2,
    createdAt: '2024-01-12T09:15:00',
    lastActivity: '2024-01-14T18:45:00',
    tags: ['cv', 'cnn', 'classification'],
    isPinned: false,
  },
]

export default function GroupDiscussionPage() {
  const params = useParams()
  const router = useRouter()
  const groupId = params?.id as string | undefined
  const discussionId = params?.discussionId as string | undefined

  if (!groupId || !discussionId) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center py-12">
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  const discussion = mockDiscussions.find((d) => d.id === discussionId)

  if (!discussion) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <Link href={`/groups/${groupId}`}>
            <Button variant="ghost" className="mb-8">
              <ArrowLeft className="w-5 h-5 mr-2" />
              Вернуться к группе
            </Button>
          </Link>
          <Card>
            <div className="p-12 text-center">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                Обсуждение не найдено
              </h1>
              <p className="text-gray-600 mb-6">
                К сожалению, обсуждение с таким ID не существует.
              </p>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  // Разбиваем контент на параграфы
  const contentParagraphs = discussion.content.split('\n\n').filter((p) => p.trim())

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link href={`/groups/${groupId}`}>
          <Button variant="ghost" className="mb-8">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Вернуться к группе
          </Button>
        </Link>

        <Card>
          <div className="p-6">
            {/* Заголовок и метаинформация */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                {discussion.isPinned && (
                  <Badge variant="primary">Закреплено</Badge>
                )}
                {discussion.tags.map((tag) => (
                  <Badge key={tag} variant="primary" className="text-xs">
                    #{tag}
                  </Badge>
                ))}
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {discussion.title}
              </h1>

              {/* Автор и дата */}
              <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <Link
                      href={`/id/${discussion.author.username}`}
                      className="font-medium text-gray-900 hover:text-primary transition-colors"
                    >
                      {discussion.author.name}
                    </Link>
                    <div className="text-xs text-gray-500">
                      @{discussion.author.username}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{formatRelativeTime(discussion.createdAt)}</span>
                </div>
              </div>
            </div>

            {/* Содержание */}
            <div className="prose max-w-none mb-6">
              {contentParagraphs.map((paragraph, index) => {
                // Проверяем, является ли параграф заголовком
                if (paragraph.match(/^\d+\.\s+\*\*/)) {
                  const match = paragraph.match(/^\d+\.\s+\*\*(.+?)\*\*/)
                  if (match) {
                    return (
                      <h3 key={index} className="text-xl font-semibold text-gray-900 mt-6 mb-3">
                        {match[1]}
                      </h3>
                    )
                  }
                }
                // Обычный параграф
                return (
                  <p key={index} className="text-gray-700 leading-relaxed mb-4">
                    {paragraph}
                  </p>
                )
              })}
            </div>

            {/* Метаинформация и действия */}
            <div className="flex items-center gap-6 pt-4 border-t border-gray-200">
              {/* Голосование */}
              <div onClick={(e) => e.stopPropagation()}>
                <TopicVotes
                  topicId={`group-${groupId}-discussion-${discussion.id}`}
                  initialUpvotes={discussion.upvotes}
                  initialDownvotes={discussion.downvotes}
                  compact
                />
              </div>

              {/* Комментарии */}
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MessageSquare className="w-4 h-4" />
                <span>
                  {discussion.replies}{' '}
                  {discussion.replies === 1
                    ? 'ответ'
                    : discussion.replies < 5
                    ? 'ответа'
                    : 'ответов'}
                </span>
              </div>

              {/* Просмотры */}
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <TrendingUp className="w-4 h-4" />
                <span>{discussion.views} просмотров</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Комментарии */}
        <div id="comments" className="mt-6">
          <CommentsSection topicId={`group-${groupId}-discussion-${discussion.id}`} />
        </div>
      </div>
    </div>
  )
}
