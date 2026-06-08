'use client'

import { useState, useMemo } from 'react'
import { Card } from '@/shared/ui'
import { MessageSquare, Search, ChevronDown } from 'lucide-react'
import { useComments } from '../hooks/use-comments'
import { CommentItem } from './comment-item'
import { CommentForm } from './comment-form'
import { Comment } from '../types'

interface CommentsSectionProps {
  topicId: string
}

type SortOption = 'best' | 'top' | 'new' | 'old'

// Подсчитываем общее количество комментариев (включая ответы)
const getTotalCommentsCount = (commentsList: Comment[]): number => {
  let count = commentsList.length
  commentsList.forEach((comment) => {
    if (comment.replies && comment.replies.length > 0) {
      count += getTotalCommentsCount(comment.replies)
    }
  })
  return count
}

export function CommentsSection({ topicId }: CommentsSectionProps) {
  const { comments, addComment, voteComment, userVotes, isLoaded, isLoading, error } = useComments(topicId)
  const [sortBy, setSortBy] = useState<SortOption>('best')
  const [searchQuery, setSearchQuery] = useState('')

  // Sort и поиск комментариев
  const sortedComments = useMemo(() => {
    let sorted = [...comments]

    switch (sortBy) {
      case 'best':
        // Сортируем по score (upvotes - downvotes)
        sorted.sort((a, b) => {
          const scoreA = a.upvotes - a.downvotes
          const scoreB = b.upvotes - b.downvotes
          return scoreB - scoreA
        })
        break
      case 'top':
        // Сортируем по общему количеству upvotes
        sorted.sort((a, b) => b.upvotes - a.upvotes)
        break
      case 'new':
        // Сортируем по дате создания (новые первыми)
        sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        break
      case 'old':
        // Сортируем по дате создания (старые первыми)
        sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        break
    }

    // Search по контенту
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      sorted = sorted.filter((comment) =>
        comment.content.toLowerCase().includes(query) ||
        comment.author.name.toLowerCase().includes(query)
      )
    }

    return sorted
  }, [comments, sortBy, searchQuery])

  if (!isLoaded) {
    return (
      <div className="text-center py-8 text-gray-500">Загрузка комментариев...</div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Отображение ошибок */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Форма ввода и секция сортировки/поиска в одной Card */}
      <Card>
        <div className="p-3">
          {/* Форма ввода */}
          <div className="mb-4">
            <CommentForm
              onSubmit={(content) => {
                addComment(content)
              }}
              placeholder="Написать что-нибудь..."
              disabled={isLoading}
            />
          </div>

          {/* Разделитель */}
          <div className="border-t border-gray-200 my-4"></div>

          {/* Секция сортировки и поиска */}
          <div className="flex items-center gap-4 flex-wrap">
            {/* Sort */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Сортировать:</span>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-white border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm font-medium text-gray-700 appearance-none cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all min-w-[140px]"
                >
                  <option value="best">Лучшие</option>
                  <option value="top">Топ</option>
                  <option value="new">Новые</option>
                  <option value="old">Старые</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
              </div>
            </div>

            {/* Search */}
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search комментариев"
                  className="w-full bg-white border-2 border-gray-300 rounded-lg pl-10 pr-4 py-2.5 text-sm text-gray-700 placeholder-gray-400 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Список комментариев */}
      {sortedComments.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>
            {searchQuery
              ? 'Комментарии не найдены по вашему запросу'
              : 'Пока нет комментариев. Будьте первым!'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Показываем ВСЕ корневые комментарии без ограничений */}
          {sortedComments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              topicId={topicId}
              userVotes={userVotes}
              onVote={voteComment}
              onReply={addComment}
            />
          ))}
        </div>
      )}
    </div>
  )
}
