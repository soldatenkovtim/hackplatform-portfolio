'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Comment } from '../types'
import { apiClient } from '@/lib/api-client'

interface BackendComment {
  id: string
  topic_id?: string
  post_id?: string
  parent_id?: string | null
  author_id: string
  content: string
  upvotes: number
  downvotes: number
  created_at: string
  replies: BackendComment[]
}

export function useComments(topicId: string) {
  const [comments, setComments] = useState<Comment[]>([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { data: session } = useSession()

  // Загрузка комментариев из API
  const loadComments = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const backendComments = await apiClient.getTopicComments(topicId) as BackendComment[]
      
      // Преобразуем Backend комментарии в Frontend формат
      const transformedComments = transformBackendComments(backendComments)
      setComments(transformedComments)
    } catch (err: any) {
      console.error('Error loading comments:', err)
      setError(err.message || 'Error загрузки комментариев')
      // В случае ошибки оставляем пустой массив
      setComments([])
    } finally {
      setIsLoading(false)
      setIsLoaded(true)
    }
  }

  useEffect(() => {
    loadComments()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId])

  // Преобразование Backend комментариев в Frontend формат
  const transformBackendComments = (backendComments: BackendComment[]): Comment[] => {
    return backendComments.map(comment => ({
      id: comment.id,
      topicId: comment.topic_id || topicId,
      parentId: comment.parent_id || undefined,
      author: {
        name: 'Пользователь', // TODO: Загружать имя пользователя по author_id
        avatar: undefined,
      },
      content: comment.content,
      createdAt: comment.created_at,
      upvotes: comment.upvotes,
      downvotes: comment.downvotes,
      replies: comment.replies ? transformBackendComments(comment.replies) : [],
    }))
  }

  // Добавление комментария
  const addComment = async (content: string, parentId?: string): Promise<void> => {
    if (!content || !content.trim()) {
      setError('Комментарий не может быть пустым')
      return Promise.reject(new Error('Комментарий не может быть пустым'))
    }

    if (!session?.user) {
      const errorMsg = 'Необходимо войти для добавления комментария'
      setError(errorMsg)
      return Promise.reject(new Error(errorMsg))
    }

    setIsLoading(true)
    setError(null)

    try {
      // Создаем комментарий через API
      const commentData: {
        topic_id: string
        parent_id?: string
        content: string
      } = {
        topic_id: topicId,
        content: content.trim(),
      }
      
      // Добавляем parent_id только если он указан
      if (parentId !== undefined && parentId !== null) {
        commentData.parent_id = parentId
      }
      
      const newComment = await apiClient.createComment(commentData) as BackendComment

      // Перезагружаем комментарии для синхронизации с сервером
      // Это гарантирует, что мы получим правильный формат от backend
      await loadComments()
      
      // Возвращаем успешный результат
      return Promise.resolve()
    } catch (err: any) {
      console.error('Error adding comment:', err)
      let errorMessage = err.message || 'Error при добавлении комментария'
      
      // Улучшаем сообщения об ошибках для пользователя
      if (errorMessage.includes('fetch failed') || errorMessage.includes('ECONNREFUSED')) {
        errorMessage = 'Сервер недоступен. Убедитесь, что backend сервер запущен на порту 8000.'
      } else if (errorMessage.includes('503') || errorMessage.includes('Сервер недоступен')) {
        errorMessage = 'Сервер недоступен. Проверьте, запущен ли backend на порту 8000.'
      } else if (errorMessage.includes('401') || errorMessage.includes('Необходимо войти')) {
        errorMessage = 'Необходимо войти для добавления комментария'
      } else if (errorMessage.includes('400')) {
        errorMessage = 'Неверные данные. Проверьте, что все поля заполнены правильно.'
      }
      
      setError(errorMessage)
      // Показываем ошибку пользователю
      setTimeout(() => setError(null), 8000)
      
      // Пробрасываем ошибку дальше
      return Promise.reject(err)
    } finally {
      setIsLoading(false)
    }
  }

  const updateCommentInTree = (
    comment: Comment,
    parentId: string,
    newComment: Comment
  ): Comment => {
    if (comment.id === parentId) {
      return {
        ...comment,
        replies: [...(comment.replies || []), newComment],
      }
    }
    if (comment.replies) {
      return {
        ...comment,
        replies: comment.replies.map((reply) =>
          updateCommentInTree(reply, parentId, newComment)
        ),
      }
    }
    return comment
  }

  // Голосование (пока оставляем локально, можно добавить API endpoint)
  const voteComment = (commentId: string, vote: 'up' | 'down') => {
    // TODO: Добавить API endpoint для голосования
    setComments((prev) => {
      const updateVotes = (comment: Comment): Comment => {
        if (comment.id === commentId) {
          let newUpvotes = comment.upvotes
          let newDownvotes = comment.downvotes

          // Простое переключение голоса (без сохранения в БД пока)
          if (vote === 'up') {
            newUpvotes += 1
          } else {
            newDownvotes += 1
          }

          return {
            ...comment,
            upvotes: newUpvotes,
            downvotes: newDownvotes,
          }
        }
        if (comment.replies) {
          return {
            ...comment,
            replies: comment.replies.map(updateVotes),
          }
        }
        return comment
      }

      return prev.map(updateVotes)
    })
  }

  return {
    comments,
    addComment,
    voteComment,
    userVotes: {}, // TODO: Реализовать загрузку голосов пользователя
    isLoaded,
    isLoading,
    error,
    reload: loadComments,
  }
}

// Утилита для подсчета общего количества комментариев по topicId
// TODO: Обновить для работы с API вместо localStorage
export async function getCommentsCount(topicId: string): Promise<number> {
  try {
    const comments = await apiClient.getTopicComments(topicId)
    // Подсчитываем все комментарии включая ответы
    const countAll = (comments: any[]): number => {
      return comments.reduce((count, comment) => {
        return count + 1 + (comment.replies ? countAll(comment.replies) : 0)
      }, 0)
    }
    return countAll(comments as any[])
  } catch (error) {
    console.error('Error getting comments count:', error)
    return 0
  }
}
