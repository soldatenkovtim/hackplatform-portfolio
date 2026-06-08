'use client'

import { useState, useMemo } from 'react'
import { Card } from '@/shared/ui'
import { MessageSquare, Search, ChevronDown } from 'lucide-react'
import { useComments } from '../hooks/use-comments'
import { ReplyPost } from './reply-post'
import { CommentForm } from './comment-form'
import { Comment } from '../types'

interface RepliesListProps {
  topicId: string
}

type SortOption = 'best' | 'top' | 'new' | 'old' | 'controversial'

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

export function RepliesList({ topicId }: RepliesListProps) {
  const { comments, addComment, voteComment, userVotes, isLoaded, isLoading, error } = useComments(topicId)
  const [sortBy, setSortBy] = useState<SortOption>('best')
  const [searchQuery, setSearchQuery] = useState('')

  const totalCommentsCount = getTotalCommentsCount(comments)

  // Sort комментариев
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
      case 'controversial':
        // Сортируем по количеству ответов (больше ответов = более спорный)
        sorted.sort((a, b) => {
          const repliesA = a.replies?.length || 0
          const repliesB = b.replies?.length || 0
          return repliesB - repliesA
        })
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
      <div className="text-center py-8 text-gray-500">
        Загрузка ответов...
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Большая форма для написания ответа - улучшенный дизайн */}
      <div className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm">
        <CommentForm
          onSubmit={(content) => {
            addComment(content)
          }}
          placeholder="Присоединиться к обсуждению"
        />
      </div>

      {/* Filterы сортировки и поиск - увеличенная секция */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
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
                <option value="controversial">Спорные</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
            </div>
          </div>

          {/* Search комментариев - увеличенный */}
          <div className="relative flex-1 min-w-[250px]">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search комментариев"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border-2 border-gray-300 rounded-lg px-12 py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all hover:border-gray-400"
            />
          </div>
        </div>
      </div>

      {/* Заголовок с количеством комментариев и кнопкой */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          Комментарии ({totalCommentsCount})
        </h3>
        <button
          onClick={() => {
            // Прокручиваем к форме ввода
            const formElement = document.querySelector('textarea[placeholder="Присоединиться к обсуждению"]')
            if (formElement) {
              formElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
              ;(formElement as HTMLTextAreaElement).focus()
            }
          }}
          className="btn btn-primary btn-sm"
        >
          Написать комментарий
        </button>
      </div>

      {/* Список ответов */}
      {sortedComments.length === 0 ? (
        <Card>
          <div className="p-12 text-center text-gray-500">
            <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>
              {searchQuery 
                ? 'Комментарии не найдены' 
                : 'Пока нет ответов. Будьте первым!'}
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Показываем ВСЕ корневые комментарии без ограничений */}
          {sortedComments.map((comment) => (
            <ReplyPost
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
