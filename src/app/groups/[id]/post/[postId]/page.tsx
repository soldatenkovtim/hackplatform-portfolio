'use client'

import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card, Badge, Button } from '@/shared/ui'
import { formatRelativeTime } from '@/shared/lib/utils'
import { User, ArrowLeft, MessageSquare, TrendingUp, Heart } from 'lucide-react'
import { CommentsSection } from '@/entities/community/ui/comments-section'

// Mock данные для постов
const mockPosts = [
  {
    id: 'post-1',
    author: {
      id: 'admin-1',
      name: 'Алексей Петров',
      username: 'alexey_ml',
      avatar: null,
    },
    content: `Приветствую всех в нашей группе! Рад видеть такое активное сообщество. 

Не забывайте:
- Делиться опытом
- Помогать новичкам
- Задавать вопросы
- Участвовать в обсуждениях

Вместе мы сможем достичь большего! 🚀`,
    createdAt: '2024-01-10T08:00:00',
    likes: 156,
    comments: 23,
    isPinned: true,
  },
  {
    id: 'post-2',
    author: {
      id: 'user-5',
      name: 'Петр Козлов',
      username: 'peter_ds',
      avatar: null,
    },
    content: `Отличная статья про feature engineering! Рекомендую к прочтению: https://example.com/article

Особенно интересны разделы про:
- Создание новых признаков
- Отбор важных признаков
- Работа с категориальными переменными

Что думаете?`,
    createdAt: '2024-01-14T12:30:00',
    likes: 42,
    comments: 8,
    isPinned: false,
  },
  {
    id: 'post-3',
    author: {
      id: 'admin-2',
      name: 'Мария Сидорова',
      username: 'maria_ds',
      avatar: null,
    },
    content: `Напоминаю о правилах группы:

1. Будьте вежливы и уважительны
2. Помогайте друг другу
3. Делитесь полезными материалами
4. Следуйте тематике группы

Спасибо за понимание!`,
    createdAt: '2024-01-13T10:15:00',
    likes: 89,
    comments: 12,
    isPinned: true,
  },
]

export default function GroupPostPage() {
  const params = useParams()
  const groupId = params?.id as string | undefined
  const postId = params?.postId as string | undefined

  if (!groupId || !postId) {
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

  const post = mockPosts.find((p) => p.id === postId)

  if (!post) {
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
                Пост не найден
              </h1>
              <p className="text-gray-600 mb-6">
                К сожалению, пост с таким ID не существует.
              </p>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  // Разбиваем контент на параграфы
  const contentParagraphs = post.content.split('\n\n').filter((p) => p.trim())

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
            {/* Автор и метаинформация */}
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/id/${post.author.username}`}
                      className="font-semibold text-gray-900 hover:text-primary transition-colors"
                    >
                      {post.author.name}
                    </Link>
                    {post.isPinned && (
                      <Badge variant="primary" className="text-xs">
                        Закреплено
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-gray-500">
                    @{post.author.username} • {formatRelativeTime(post.createdAt)}
                  </div>
                </div>
              </div>
            </div>

            {/* Содержание */}
            <div className="prose max-w-none mb-6">
              {contentParagraphs.map((paragraph, index) => {
                // Проверяем, является ли параграф списком
                if (paragraph.match(/^\d+\./)) {
                  const items = paragraph.split('\n').filter((item) => item.trim())
                  return (
                    <ul key={index} className="list-decimal list-inside space-y-2 mb-4 text-gray-700">
                      {items.map((item, itemIndex) => (
                        <li key={itemIndex} className="leading-relaxed">
                          {item.replace(/^\d+\.\s*/, '')}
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

            {/* Действия */}
            <div className="flex items-center gap-4 text-sm text-gray-500 pt-4 border-t border-gray-200">
              <button className="flex items-center gap-1 hover:text-primary transition-colors">
                <Heart className="w-4 h-4" />
                <span>{post.likes}</span>
              </button>
              <div className="flex items-center gap-1">
                <MessageSquare className="w-4 h-4" />
                <span>{post.comments} комментариев</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Комментарии */}
        <div id="comments" className="mt-6">
          <CommentsSection topicId={`group-${groupId}-post-${post.id}`} />
        </div>
      </div>
    </div>
  )
}
