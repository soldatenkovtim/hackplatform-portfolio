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

export function useComments(postId: string) {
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
      const backendComments = await apiClient.getPostComments(postId) as BackendComment[]
      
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
  }, [postId])

  // Преобразование Backend комментариев в Frontend формат
  // Для простой системы комментариев - убираем вложенность, делаем плоский список
  const transformBackendComments = (backendComments: BackendComment[]): Comment[] => {
    // Преобразуем все комментарии в плоский список, игнорируя вложенность
    const flatComments: Comment[] = []
    
    const flattenComments = (comments: BackendComment[]) => {
      comments.forEach(comment => {
        // Добавляем только корневые комментарии (без parent_id или с parent_id === null) для простой системы
        if (!comment.parent_id || comment.parent_id === null) {
          flatComments.push({
            id: comment.id,
            postId: comment.post_id || postId,
            parentId: undefined, // Убираем parent_id для простой системы
            author: {
              name: 'Пользователь', // TODO: Загружать имя пользователя по author_id
              avatar: undefined,
            },
            content: comment.content,
            createdAt: comment.created_at,
            upvotes: comment.upvotes,
            downvotes: comment.downvotes,
            replies: [], // Убираем вложенность
          })
        }
      })
    }
    
    flattenComments(backendComments)
    
    // Сортируем по дате создания (новые сверху)
    return flatComments.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }

  // Добавление комментария
  // Для простой системы комментариев - всегда создаем корневой комментарий (без parent_id)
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
        post_id: string
        parent_id?: string
        content: string
      } = {
        post_id: postId,
        content: content.trim(),
      }
      
      // Добавляем parent_id только если он определен и не null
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

  // Голосование (пока оставляем локально, можно добавить API endpoint)
  const voteComment = (commentId: string, vote: 'up' | 'down') => {
    // TODO: Добавить API endpoint для голосования
    setComments((prev) => {
      return prev.map((comment) => {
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
        return comment
      })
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
