'use client'

import { useState } from 'react'
import { Comment } from '../types'
import { formatDate } from '@/shared/lib/utils'
import { ChevronUp, ChevronDown, Reply, User } from 'lucide-react'
import { CommentForm } from './comment-form'

interface CommentItemProps {
  comment: Comment
  postId: string
  depth?: number
  userVote?: 'up' | 'down' | null
  userVotes?: Record<string, 'up' | 'down' | null>
  onVote: (commentId: string, vote: 'up' | 'down') => void
  onReply: (content: string, parentId: string) => void
  parentAuthorName?: string // Имя автора родительского комментария
  parentId?: string // ID родительского комментария для ссылки
}

const MAX_DEPTH = 3

export function CommentItem({
  comment,
  postId,
  depth = 0,
  userVote,
  userVotes,
  onVote,
  onReply,
  parentAuthorName,
  parentId,
}: CommentItemProps) {
  const [showReplyForm, setShowReplyForm] = useState(false)
  const score = comment.upvotes - comment.downvotes
  const currentUserVote = userVote ?? userVotes?.[comment.id] ?? null

  const handleVote = (vote: 'up' | 'down') => {
    onVote(comment.id, vote)
  }

  const handleReply = (content: string) => {
    onReply(content, comment.id)
    setShowReplyForm(false)
  }

  const handleParentClick = (e: React.MouseEvent) => {
    e.preventDefault()
    if (parentId) {
      // Ищем конкретный комментарий по ID (внутренний div с комментарием)
      const parentCommentCard = document.getElementById(`comment-card-${parentId}`)
      if (parentCommentCard) {
        parentCommentCard.scrollIntoView({ behavior: 'smooth', block: 'center' })
        // Временно подсвечиваем только конкретный комментарий (не всю ветку)
        parentCommentCard.classList.add('ring-2', 'ring-primary', 'ring-offset-2', 'transition-all')
        setTimeout(() => {
          parentCommentCard.classList.remove('ring-2', 'ring-primary', 'ring-offset-2')
        }, 2000)
      }
    }
  }

  const canReply = depth < MAX_DEPTH

  return (
    <div className={`${depth > 0 ? 'ml-8 mt-4' : ''}`}>
      <div 
        id={`comment-card-${comment.id}`}
        className="bg-white rounded-lg p-4 border border-gray-200 scroll-mt-4"
      >
        {/* Заголовок комментария */}
        <div className="flex items-start gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-medium text-gray-900 text-sm">
                {comment.author.name}
              </span>
              <span className="text-xs text-gray-500">
                {formatDate(comment.createdAt)}
              </span>
              {parentAuthorName && parentId && (
                <>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-500">
                    ответ на{' '}
                    <button
                      onClick={handleParentClick}
                      className="font-medium text-primary hover:text-primary-dark hover:underline transition-colors"
                    >
                      {parentAuthorName}
                    </button>
                  </span>
                </>
              )}
            </div>
            <p className="text-gray-700 text-sm whitespace-pre-wrap break-words">
              {comment.content}
            </p>
          </div>
        </div>

        {/* Действия */}
        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100">
          {/* Голосование */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => handleVote('up')}
              className={`p-1 rounded transition-colors ${
                currentUserVote === 'up'
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
              title="Полезно"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium text-gray-700 min-w-[2ch] text-center">
              {score > 0 ? '+' : ''}
              {score}
            </span>
            <button
              onClick={() => handleVote('down')}
              className={`p-1 rounded transition-colors ${
                currentUserVote === 'down'
                  ? 'bg-red-100 text-red-600'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
              title="Не полезно"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Кнопка ответа */}
          {canReply && (
            <button
              onClick={() => setShowReplyForm(!showReplyForm)}
              className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary transition-colors"
            >
              <Reply className="w-4 h-4" />
              Ответить
            </button>
          )}
        </div>

        {/* Форма ответа */}
        {showReplyForm && canReply && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <CommentForm
              onSubmit={handleReply}
              placeholder={`Ответить ${comment.author.name}...`}
              replyTo={comment.id}
              onCancel={() => setShowReplyForm(false)}
            />
          </div>
        )}
      </div>

      {/* Вложенные комментарии */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-4 space-y-4">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              postId={postId}
              depth={depth + 1}
              userVotes={userVotes}
              onVote={onVote}
              onReply={onReply}
              parentAuthorName={comment.author.name}
              parentId={comment.id}
            />
          ))}
        </div>
      )}
    </div>
  )
}
