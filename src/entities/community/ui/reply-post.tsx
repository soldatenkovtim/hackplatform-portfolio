'use client'

import { useState } from 'react'
import { Comment } from '../types'
import { formatRelativeTime } from '@/shared/lib/utils'
import { ChevronUp, ChevronDown, Reply, User, ArrowLeft, ArrowRight, ChevronDown as ChevronDownIcon, Plus } from 'lucide-react'
import { CommentForm } from './comment-form'

interface ReplyPostProps {
  comment: Comment
  topicId: string
  depth?: number
  userVote?: 'up' | 'down' | null
  userVotes?: Record<string, 'up' | 'down' | null>
  onVote: (commentId: string, vote: 'up' | 'down') => void
  onReply: (content: string, parentId: string) => void
  parentAuthorName?: string
  parentId?: string
}

const MAX_DEPTH = 4 // Максимум 4 уровня вложенности от корневого комментария
const INITIAL_VISIBLE_REPLIES = 3 // Начальное количество видимых ответов
const REPLIES_PER_PAGE = 3 // Количество ответов, показываемых за раз

export function ReplyPost({
  comment,
  topicId,
  depth = 0,
  userVote,
  userVotes,
  onVote,
  onReply,
  parentAuthorName,
  parentId,
}: ReplyPostProps) {
  const [showReplyForm, setShowReplyForm] = useState(false)
  const [visibleRepliesCount, setVisibleRepliesCount] = useState(INITIAL_VISIBLE_REPLIES)
  const [isCollapsed, setIsCollapsed] = useState(false) // Флаг сворачивания для корневых комментариев
  const score = comment.upvotes - comment.downvotes
  const currentUserVote = userVote ?? userVotes?.[comment.id] ?? null
  const replies = comment.replies || []
  const repliesCount = replies.length
  
  // Ограничение глубины: после 4-го уровня (от корневого комментария) сворачиваем ветку
  // depth === 0 - корневой комментарий, depth === 1 - первый уровень ответов, и т.д.
  const isMaxDepth = depth >= MAX_DEPTH
  const canReply = !isMaxDepth
  
  // Показываем только первые visibleRepliesCount ответов
  const visibleReplies = replies.slice(0, visibleRepliesCount)
  const remainingReplies = repliesCount - visibleRepliesCount
  const hasMoreReplies = remainingReplies > 0
  
  // Подсчитываем общее количество вложенных комментариев (рекурсивно) для корневых комментариев
  const getTotalNestedCommentsCount = (comment: Comment): number => {
    let count = comment.replies?.length || 0
    if (comment.replies) {
      comment.replies.forEach((reply) => {
        count += getTotalNestedCommentsCount(reply)
      })
    }
    return count
  }
  
  const isRootComment = depth === 0
  const totalNestedComments = isRootComment ? getTotalNestedCommentsCount(comment) : 0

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
      const parentPost = document.getElementById(`reply-post-${parentId}`)
      if (parentPost) {
        parentPost.scrollIntoView({ behavior: 'smooth', block: 'center' })
        parentPost.classList.add('ring-2', 'ring-primary', 'ring-offset-2', 'transition-all')
        setTimeout(() => {
          parentPost.classList.remove('ring-2', 'ring-primary', 'ring-offset-2')
        }, 2000)
      }
    }
  }

  const handleShowMore = () => {
    // Показываем следующие 3 ответа
    setVisibleRepliesCount((prev) => Math.min(prev + REPLIES_PER_PAGE, repliesCount))
  }

  const handleToggleCollapse = () => {
    setIsCollapsed((prev) => !prev)
  }

  return (
    <div className={`relative ${depth > 0 ? 'pl-6' : ''}`}>
      {/* Вертикальная линия для вложенных ответов */}
      {depth > 0 && (
        <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-yellow-400" />
      )}
      
      <div 
        id={`reply-post-${comment.id}`}
        className="bg-white rounded-lg border border-gray-200"
      >
        <div className="p-4">
          {/* Основная структура: аватар слева, контент справа */}
          <div className="flex items-start gap-3">
            {/* Аватар */}
            {comment.author.avatar ? (
              <img
                src={comment.author.avatar}
                alt={comment.author.name}
                className="w-10 h-10 rounded-full flex-shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-purple-600" />
              </div>
            )}
            
            {/* Контент комментария */}
            <div className="flex-1 min-w-0">
              {/* Имя пользователя и время */}
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="font-bold text-gray-900">
                  {comment.author.name}
                </span>
                <span className="text-sm text-gray-500">
                  {formatRelativeTime(comment.createdAt)}
                </span>
                {parentAuthorName && parentId && (
                  <>
                    <span className="text-sm text-gray-500">
                      ответ на{' '}
                      <button
                        onClick={handleParentClick}
                        className="text-primary hover:underline font-medium"
                      >
                        {parentAuthorName}
                      </button>
                    </span>
                  </>
                )}
              </div>
              
              {/* Текст комментария */}
              <div className="text-gray-900 text-sm whitespace-pre-wrap break-words leading-relaxed mb-3">
                {comment.content}
              </div>

              {/* Действия - голосование и ответ */}
              <div className="flex items-center gap-4">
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
                    <ArrowLeft className="w-4 h-4" />
                    Ответить
                  </button>
                )}

                {/* Кнопка сворачивания для корневых комментариев */}
                {isRootComment && repliesCount > 0 && (
                  <button
                    onClick={handleToggleCollapse}
                    className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary transition-colors"
                    title={isCollapsed ? 'Развернуть ответы' : 'Свернуть ответы'}
                  >
                    <ChevronDownIcon className={`w-4 h-4 transition-transform ${isCollapsed ? 'rotate-[-90deg]' : ''}`} />
                    {isCollapsed ? 'Развернуть' : 'Свернуть'}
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
          </div>
        </div>

        {/* Вложенные ответы */}
        {repliesCount > 0 && !isMaxDepth && !isCollapsed && (
          <div className="border-t border-gray-100">
            <div className="pl-4">
              {visibleReplies.map((reply) => (
                <ReplyPost
                  key={reply.id}
                  comment={reply}
                  topicId={topicId}
                  depth={depth + 1}
                  userVotes={userVotes}
                  onVote={onVote}
                  onReply={onReply}
                  parentAuthorName={comment.author.name}
                  parentId={comment.id}
                />
              ))}
              
              {/* Кнопка "Ещё N ответов" - показываем если есть скрытые ответы */}
              {hasMoreReplies && (
                <button
                  onClick={handleShowMore}
                  className="w-full p-3 text-left text-sm text-primary hover:bg-gray-50 transition-colors font-medium"
                >
                  Ещё {remainingReplies} {remainingReplies === 1 ? 'ответ' : remainingReplies < 5 ? 'ответа' : 'ответов'}
                </button>
              )}
            </div>
          </div>
        )}
        
        {/* Кнопка "Показать ответы" для свернутых корневых комментариев */}
        {isRootComment && isCollapsed && totalNestedComments > 0 && (
          <div className="mt-2 ml-6">
            <button
              onClick={handleToggleCollapse}
              className="flex items-center gap-1 text-sm text-primary hover:text-primary-dark font-medium py-2 px-3 rounded-lg hover:bg-primary/5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Показать ответы ({totalNestedComments})
            </button>
          </div>
        )}
        
        {/* Кнопка "Продолжить ветку" после 4-го уровня - показываем вместо ответов */}
        {isMaxDepth && repliesCount > 0 && visibleRepliesCount === INITIAL_VISIBLE_REPLIES && (
          <div className="border-t border-gray-100">
            <div className="pl-4">
              <button
                onClick={() => {
                  // При клике на "Продолжить ветку" показываем все ответы
                  setVisibleRepliesCount(repliesCount)
                }}
                className="w-full p-3 text-left text-sm text-primary hover:bg-gray-50 transition-colors font-medium flex items-center gap-1"
              >
                Продолжить ветку ({repliesCount} {repliesCount === 1 ? 'ответ' : repliesCount < 5 ? 'ответа' : 'ответов'}) <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        
        {/* Показываем ответы после разворачивания ветки на MAX_DEPTH */}
        {isMaxDepth && repliesCount > 0 && visibleRepliesCount > INITIAL_VISIBLE_REPLIES && (
          <div className="border-t border-gray-100">
            <div className="pl-4">
              {visibleReplies.map((reply) => (
                <ReplyPost
                  key={reply.id}
                  comment={reply}
                  topicId={topicId}
                  depth={depth + 1}
                  userVotes={userVotes}
                  onVote={onVote}
                  onReply={onReply}
                  parentAuthorName={comment.author.name}
                  parentId={comment.id}
                />
              ))}
              
              {/* Кнопка "Ещё N ответов" для развернутых веток на MAX_DEPTH */}
              {hasMoreReplies && (
                <button
                  onClick={handleShowMore}
                  className="w-full p-3 text-left text-sm text-primary hover:bg-gray-50 transition-colors font-medium"
                >
                  Ещё {remainingReplies} {remainingReplies === 1 ? 'ответ' : remainingReplies < 5 ? 'ответа' : 'ответов'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
