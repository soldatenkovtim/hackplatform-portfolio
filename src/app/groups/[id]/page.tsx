'use client'

import { useState, useMemo } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, Badge, Button, Input } from '@/shared/ui'
import {
  Users,
  Search,
  Plus,
  UserPlus,
  ArrowLeft,
  MessageSquare,
  User,
  Shield,
  Calendar,
  TrendingUp,
  Clock,
  Settings,
  MoreVertical,
} from 'lucide-react'
import { formatRelativeTime, formatNumber, getPluralForm } from '@/shared/lib/utils'

// Mock данные для групп
const mockGroups = [
  {
    id: '1',
    name: 'Data Science Россия',
    membersCount: 1250,
    description: 'Community специалистов по анализу данных. Обсуждаем методы, делимся опытом и помогаем друг другу.',
    category: 'Data Science',
    tags: ['python', 'ml', 'analytics'],
    isMember: true,
    createdAt: '2023-01-15',
    recentActivity: '2 часа назад',
  },
  {
    id: '2',
    name: 'ML Hackers',
    membersCount: 890,
    description: 'Группа для обмена опытом в машинном обучении. Практические кейсы и решения.',
    category: 'Machine Learning',
    tags: ['ml', 'deep-learning', 'neural-networks'],
    isMember: true,
    createdAt: '2023-02-20',
    recentActivity: '5 часов назад',
  },
  {
    id: '3',
    name: 'Kaggle Competitions',
    membersCount: 2100,
    description: 'Обсуждение соревнований Kaggle. Обмен решениями и стратегиями.',
    category: 'Competitions',
    tags: ['kaggle', 'competitions', 'data-science'],
    isMember: true,
    createdAt: '2023-01-10',
    recentActivity: '1 час назад',
  },
  {
    id: '4',
    name: 'Python для ML',
    membersCount: 3400,
    description: 'Изучение Python для машинного обучения. От основ до продвинутых техник.',
    category: 'Education',
    tags: ['python', 'tutorial', 'beginner'],
    isMember: true,
    createdAt: '2022-12-05',
    recentActivity: '30 минут назад',
  },
  {
    id: '5',
    name: 'Time Series Analysis',
    membersCount: 650,
    description: 'Анализ временных рядов. Методы прогнозирования и обработки данных.',
    category: 'Data Science',
    tags: ['time-series', 'forecasting', 'statistics'],
    isMember: false,
    createdAt: '2023-03-12',
    recentActivity: '3 часа назад',
  },
  {
    id: '6',
    name: 'Computer Vision',
    membersCount: 1200,
    description: 'Компьютерное зрение и обработка изображений. CNN, YOLO, и другие технологии.',
    category: 'Machine Learning',
    tags: ['cv', 'image-processing', 'cnn'],
    isMember: false,
    createdAt: '2023-02-28',
    recentActivity: '4 часа назад',
  },
  {
    id: '7',
    name: 'NLP Community',
    membersCount: 980,
    description: 'Обработка естественного языка. Transformers, BERT, GPT и другие модели.',
    category: 'Machine Learning',
    tags: ['nlp', 'transformers', 'bert'],
    isMember: false,
    createdAt: '2023-03-01',
    recentActivity: '6 часов назад',
  },
  {
    id: '8',
    name: 'Algo Trading',
    membersCount: 750,
    description: 'Алгоритмическая торговля. Стратегии, бэктестинг и автоматизация.',
    category: 'Trading',
    tags: ['trading', 'algorithms', 'finance'],
    isMember: false,
    createdAt: '2023-03-15',
    recentActivity: '1 день назад',
  },
]

// Mock данные для администраторов
const mockAdmins = [
  {
    id: 'admin-1',
    name: 'Алексей Петров',
    username: 'alexey_ml',
    avatar: null,
    role: 'Создатель',
    joinedAt: '2023-01-15',
  },
  {
    id: 'admin-2',
    name: 'Мария Сидорова',
    username: 'maria_ds',
    avatar: null,
    role: 'Модератор',
    joinedAt: '2023-01-20',
  },
  {
    id: 'admin-3',
    name: 'Дмитрий Козлов',
    username: 'dmitry_ai',
    avatar: null,
    role: 'Модератор',
    joinedAt: '2023-02-01',
  },
]

// Mock данные для участников
const mockMembers = [
  {
    id: 'member-1',
    name: 'Иван Иванов',
    username: 'ivan_python',
    avatar: null,
    joinedAt: '2023-02-10',
    isAdmin: false,
  },
  {
    id: 'member-2',
    name: 'Елена Волкова',
    username: 'elena_ts',
    avatar: null,
    joinedAt: '2023-02-15',
    isAdmin: false,
  },
  {
    id: 'member-3',
    name: 'Сергей Новиков',
    username: 'sergey_ml',
    avatar: null,
    joinedAt: '2023-02-20',
    isAdmin: false,
  },
  {
    id: 'member-4',
    name: 'Анна Смирнова',
    username: 'anna_cv',
    avatar: null,
    joinedAt: '2023-03-01',
    isAdmin: false,
  },
  {
    id: 'member-5',
    name: 'Петр Козлов',
    username: 'peter_ds',
    avatar: null,
    joinedAt: '2023-03-05',
    isAdmin: false,
  },
]

// Mock данные для обсуждений в группе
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
    content: 'Хочу поделиться опытом работы с pandas. Какие методы вы используете для оптимизации?',
    replies: 12,
    views: 245,
    upvotes: 34,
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
    content: 'Как правильно обрабатывать пропуски в временных рядах? Есть ли готовые решения?',
    replies: 8,
    views: 156,
    upvotes: 18,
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
    content: 'Какие новые библиотеки появились в 2024 году? Что стоит попробовать?',
    replies: 25,
    views: 389,
    upvotes: 52,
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
    content: 'Работаю над проектом по классификации изображений. Нужен совет по архитектуре модели.',
    replies: 15,
    views: 278,
    upvotes: 28,
    createdAt: '2024-01-12T09:15:00',
    lastActivity: '2024-01-14T18:45:00',
    tags: ['cv', 'cnn', 'classification'],
    isPinned: false,
  },
]

// Mock данные для постов в группе
const mockPosts = [
  {
    id: 'post-1',
    author: {
      id: 'admin-1',
      name: 'Алексей Петров',
      username: 'alexey_ml',
      avatar: null,
    },
    content: 'Приветствую всех в нашей группе! Рад видеть такое активное сообщество. Не забывайте делиться опытом и помогать новичкам.',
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
    content: 'Отличная статья про feature engineering! Рекомендую к прочтению: https://example.com/article',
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
    content: 'Напоминаю о правилах группы: будьте вежливы, помогайте друг другу, делитесь полезными материалами.',
    createdAt: '2024-01-13T10:15:00',
    likes: 89,
    comments: 12,
    isPinned: true,
  },
]

type TabType = 'discussions' | 'posts' | 'members'

export default function GroupPage() {
  const params = useParams()
  const router = useRouter()
  const groupId = params?.id as string | undefined
  const [activeTab, setActiveTab] = useState<TabType>('discussions')
  const [searchQuery, setSearchQuery] = useState('')

  const group = mockGroups.find((g) => g.id === groupId)

  // Filterация обсуждений
  const filteredDiscussions = useMemo(() => {
    if (!searchQuery) return mockDiscussions
    const query = searchQuery.toLowerCase()
    return mockDiscussions.filter(
      (disc) =>
        disc.title.toLowerCase().includes(query) ||
        disc.content.toLowerCase().includes(query) ||
        disc.author.name.toLowerCase().includes(query) ||
        disc.tags.some((tag) => tag.toLowerCase().includes(query))
    )
  }, [searchQuery])

  // Filterация постов
  const filteredPosts = useMemo(() => {
    if (!searchQuery) return mockPosts
    const query = searchQuery.toLowerCase()
    return mockPosts.filter(
      (post) =>
        post.content.toLowerCase().includes(query) ||
        post.author.name.toLowerCase().includes(query)
    )
  }, [searchQuery])

  if (!groupId || !group) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">Группа не найдена</p>
            <Link href="/profile">
              <Button variant="primary">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Вернуться к группам
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Sort: сначала закрепленные
  const sortedDiscussions = [...filteredDiscussions].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1
    if (!a.isPinned && b.isPinned) return 1
    return new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime()
  })

  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1
    if (!a.isPinned && b.isPinned) return 1
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8">
        {/* Заголовок группы */}
        <div className="mb-6">
          <Link
            href="/profile"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Вернуться к группам
          </Link>

          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{group.name}</h1>
                  {group.isMember && (
                    <Badge variant="success" className="text-sm">
                      Участник
                    </Badge>
                  )}
                </div>
                <Badge variant="primary" className="mb-3">
                  {group.category}
                </Badge>
                <p className="text-gray-600 mb-4">{group.description}</p>
                <div className="flex items-center gap-6 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{formatNumber(group.membersCount)} {getPluralForm(group.membersCount, 'участник', 'участника', 'участников')}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Создана {formatRelativeTime(group.createdAt)}</span>
                  </div>
                </div>
                {group.tags && group.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {group.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                {group.isMember ? (
                  <>
                    <Button variant="secondary">
                      <Settings className="w-4 h-4 mr-2" />
                      Настройки
                    </Button>
                    <Button variant="primary">
                      <Plus className="w-4 h-4 mr-2" />
                      Создать обсуждение
                    </Button>
                  </>
                ) : (
                  <Button variant="primary">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Присоединиться
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Основной контент */}
          <div className="lg:col-span-3 space-y-6">
            {/* Вкладки */}
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab('discussions')}
                className={`px-6 py-3 font-medium transition-colors ${
                  activeTab === 'discussions'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <MessageSquare className="w-5 h-5 inline mr-2" />
                Обсуждения
              </button>
              <button
                onClick={() => setActiveTab('posts')}
                className={`px-6 py-3 font-medium transition-colors ${
                  activeTab === 'posts'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <MessageSquare className="w-5 h-5 inline mr-2" />
                Посты
              </button>
              <button
                onClick={() => setActiveTab('members')}
                className={`px-6 py-3 font-medium transition-colors ${
                  activeTab === 'members'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Users className="w-5 h-5 inline mr-2" />
                Участники
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder={`Search в ${activeTab === 'discussions' ? 'обсуждениях' : activeTab === 'posts' ? 'постах' : 'участниках'}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Обсуждения */}
            {activeTab === 'discussions' && (
              <div className="space-y-4">
                {sortedDiscussions.length === 0 ? (
                  <Card>
                    <div className="p-12 text-center">
                      <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Обсуждения не найдены
                      </h3>
                      <p className="text-gray-600 mb-4">
                        Попробуйте изменить параметры поиска
                      </p>
                      {group.isMember ? (
                        <Button variant="primary">
                          <Plus className="w-4 h-4 mr-2" />
                          Создать первое обсуждение
                        </Button>
                      ) : (
                        <Button variant="primary">
                          <UserPlus className="w-4 h-4 mr-2" />
                          Присоединиться к группе
                        </Button>
                      )}
                    </div>
                  </Card>
                ) : (
                  sortedDiscussions.map((discussion) => (
                    <Link
                      key={discussion.id}
                      href={`/groups/${groupId}/discussion/${discussion.id}`}
                    >
                      <Card hover className="transition-all hover:shadow-lg">
                        <div className="p-6">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                {discussion.isPinned && (
                                  <Badge variant="primary" className="text-xs">
                                    Закреплено
                                  </Badge>
                                )}
                                <h3 className="font-semibold text-lg text-gray-900 hover:text-primary transition-colors">
                                  {discussion.title}
                                </h3>
                              </div>
                              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                {discussion.content}
                              </p>
                            </div>
                          </div>

                        <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            <span>{discussion.author.name}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MessageSquare className="w-4 h-4" />
                            <span>{discussion.replies} ответов</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <TrendingUp className="w-4 h-4" />
                            <span>{discussion.views} просмотров</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{formatRelativeTime(discussion.lastActivity)}</span>
                          </div>
                        </div>

                        {discussion.tags && discussion.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {discussion.tags.map((tag) => (
                              <span
                                key={tag}
                                className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                        </div>
                      </Card>
                    </Link>
                  ))
                )}
              </div>
            )}

            {/* Посты */}
            {activeTab === 'posts' && (
              <div className="space-y-4">
                {sortedPosts.length === 0 ? (
                  <Card>
                    <div className="p-12 text-center">
                      <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Посты не найдены
                      </h3>
                      <p className="text-gray-600">
                        Попробуйте изменить параметры поиска
                      </p>
                    </div>
                  </Card>
                ) : (
                  sortedPosts.map((post) => (
                    <Link
                      key={post.id}
                      href={`/groups/${groupId}/post/${post.id}`}
                    >
                      <Card hover className="transition-all hover:shadow-lg">
                        <div className="p-6">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                                <User className="w-5 h-5 text-white" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-gray-900 hover:text-primary transition-colors">
                                    {post.author.name}
                                  </span>
                                  {post.isPinned && (
                                    <Badge variant="primary" className="text-xs">
                                      Закреплено
                                    </Badge>
                                  )}
                                </div>
                                <span className="text-xs text-gray-500">
                                  {formatRelativeTime(post.createdAt)}
                                </span>
                              </div>
                            </div>
                          </div>

                          <p className="text-gray-700 mb-4 whitespace-pre-wrap line-clamp-3">
                            {post.content}
                          </p>

                          <div className="flex items-center gap-4 text-sm text-gray-500 pt-3 border-t border-gray-200">
                            <div className="flex items-center gap-1">
                              <TrendingUp className="w-4 h-4" />
                              <span>{post.likes}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <MessageSquare className="w-4 h-4" />
                              <span>{post.comments}</span>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  ))
                )}
              </div>
            )}

            {/* Участники */}
            {activeTab === 'members' && (
              <div className="space-y-4">
                <Card>
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Участники ({group.membersCount})
                    </h3>
                    
                    {/* Administratorы */}
                    <div className="mb-6">
                      <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-primary" />
                        Administratorы ({mockAdmins.length})
                      </h4>
                      <div className="space-y-2">
                        {mockAdmins.map((admin) => (
                          <Link
                            key={admin.id}
                            href={`/id/${admin.username}`}
                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors border border-gray-200"
                          >
                            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-gray-900 truncate">
                                {admin.name}
                              </div>
                              <div className="text-xs text-gray-500">
                                @{admin.username}
                              </div>
                            </div>
                            <Badge variant="primary" className="text-xs">
                              {admin.role}
                            </Badge>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Обычные участники */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">
                        Участники ({mockMembers.length})
                      </h4>
                      <div className="space-y-2">
                        {mockMembers
                          .filter((member) => !searchQuery || 
                            member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            member.username.toLowerCase().includes(searchQuery.toLowerCase())
                          )
                          .map((member) => (
                            <Link
                              key={member.id}
                              href={`/id/${member.username}`}
                              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors border border-gray-200"
                            >
                              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                                <User className="w-5 h-5 text-gray-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-gray-900 truncate">
                                  {member.name}
                                </div>
                                <div className="text-xs text-gray-500">
                                  @{member.username}
                                </div>
                                <div className="text-xs text-gray-400 mt-1">
                                  Присоединился {formatRelativeTime(member.joinedAt)}
                                </div>
                              </div>
                            </Link>
                          ))}
                        {mockMembers.length < group.membersCount && (
                          <div className="text-center py-4 text-sm text-gray-500">
                            И еще {group.membersCount - mockMembers.length - mockAdmins.length} {getPluralForm(group.membersCount - mockMembers.length - mockAdmins.length, 'участник', 'участника', 'участников')}...
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            )}
          </div>

          {/* Боковая панель */}
          <div className="space-y-6">
            {/* Administratorы */}
            <Card>
              <div className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-gray-900">Administratorы</h3>
                </div>
                <div className="space-y-3">
                  {mockAdmins.map((admin) => (
                    <div
                      key={admin.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 truncate">
                          {admin.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          @{admin.username}
                        </div>
                        <Badge variant="primary" className="text-xs mt-1">
                          {admin.role}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Информация о группе */}
            <Card>
              <div className="p-6">
                <h3 className="font-semibold text-gray-900 mb-4">О группе</h3>
                <div className="space-y-3 text-sm text-gray-600">
                  <div>
                    <span className="font-medium">Категория:</span> {group.category}
                  </div>
                  <div>
                    <span className="font-medium">Участников:</span>{' '}
                    {formatNumber(group.membersCount)}
                  </div>
                  <div>
                    <span className="font-medium">Создана:</span>{' '}
                    {formatRelativeTime(group.createdAt)}
                  </div>
                  <div>
                    <span className="font-medium">Последняя активность:</span>{' '}
                    {group.recentActivity}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
