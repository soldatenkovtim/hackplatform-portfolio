export interface Topic {
  id: string
  title: string
  content: string
  author: string
  authorId?: string // ID пользователя для ссылки на профиль
  authorUsername?: string // Username пользователя для ссылки на профиль
  authorAvatar?: string
  replies: number
  views: number
  upvotes: number
  downvotes: number
  lastActivity: string
  createdAt: string
  category: string
  tags?: string[]
}

export interface Comment {
  id: string
  topicId: string
  parentId?: string // Для вложенных комментариев
  author: {
    name: string
    avatar?: string
  }
  content: string
  createdAt: string
  upvotes: number
  downvotes: number
  replies?: Comment[] // Вложенные комментарии
}

// Для совместимости с компонентами блога
export interface CommentWithPostId extends Omit<Comment, 'topicId'> {
  postId: string
}
