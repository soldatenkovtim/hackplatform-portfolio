export type ReactionType = 'like' | 'love' | 'insightful' | 'helpful' | 'celebrate'

export interface BlogPostReactions {
  like: number
  love: number
  insightful: number
  helpful: number
  celebrate: number
}

export interface BlogPost {
  id: string
  title: string
  excerpt: string
  content: string
  author: {
    name: string
    position?: string
    avatar?: string
  }
  publishedAt: string
  category: string
  tags: string[]
  imageUrl?: string
  readTime?: number
  reactions?: BlogPostReactions
  upvotes?: number
  downvotes?: number
  commentsCount?: number
}

export interface Comment {
  id: string
  postId: string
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
