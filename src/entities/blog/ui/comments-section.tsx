'use client'

import { useState } from 'react'
import { Card } from '@/shared/ui'
import { MessageSquare } from 'lucide-react'
import { useComments } from '../hooks/use-comments'
import { CommentItem } from './comment-item'
import { CommentForm } from './comment-form'
import { Comment } from '../types'

interface CommentsSectionProps {
  postId: string
}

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

export function CommentsSection({ postId }: CommentsSectionProps) {
  const { comments, addComment, voteComment, userVotes, isLoaded, isLoading, error } = useComments(postId)
  const [showForm, setShowForm] = useState(false)

  const totalCommentsCount = getTotalCommentsCount(comments)

  if (!isLoaded) {
    return (
      <Card>
        <div className="p-6 text-center text-gray-500">Загрузка комментариев...</div>
      </Card>
    )
  }

  return (
    <Card>
      <div className="p-6">
        {/* Отображение ошибок */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            <strong>Error:</strong> {error}
          </div>
        )}

        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Комментарии ({totalCommentsCount})
          </h3>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="btn btn-primary btn-sm"
              disabled={isLoading}
            >
              Написать комментарий
            </button>
          )}
        </div>

        {/* Форма добавления комментария */}
        {showForm && (
          <div className="mb-6 pb-6 border-b border-gray-200">
            <CommentForm
              onSubmit={(content) => {
                addComment(content)
                setShowForm(false)
              }}
              onCancel={() => setShowForm(false)}
            />
          </div>
        )}

        {/* Список комментариев */}
        {comments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>Пока нет комментариев. Будьте первым!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                postId={postId}
                userVotes={userVotes}
                onVote={voteComment}
                onReply={addComment}
              />
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}
