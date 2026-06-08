'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, Button, Input, Badge } from '@/shared/ui'
import { X, Plus, Hash } from 'lucide-react'
import { Topic } from '../types'
import { useSession } from 'next-auth/react'
import { formatRelativeTime } from '@/shared/lib/utils'

interface CreateTopicModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  availableCategories: string[]
  availableTags: string[]
}

export function CreateTopicModal({
  isOpen,
  onClose,
  onSuccess,
  availableCategories,
  availableTags,
}: CreateTopicModalProps) {
  const { data: session } = useSession()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState<string>('')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null)

  // Автофокус на textarea при открытии
  useEffect(() => {
    if (isOpen && contentTextareaRef.current) {
      setTimeout(() => {
        contentTextareaRef.current?.focus()
      }, 100)
    }
  }, [isOpen])

  // Сброс формы при закрытии
  useEffect(() => {
    if (!isOpen) {
      setTitle('')
      setContent('')
      setCategory('')
      setTags([])
      setTagInput('')
      setErrors({})
    }
  }, [isOpen])

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!title.trim()) {
      newErrors.title = 'Название темы обязательно'
    } else if (title.trim().length < 5) {
      newErrors.title = 'Название должно быть не менее 5 символов'
    }

    if (!content.trim()) {
      newErrors.content = 'Содержание темы обязательно'
    } else if (content.trim().length < 20) {
      newErrors.content = 'Содержание должно быть не менее 20 символов'
    }

    if (!category) {
      newErrors.category = 'Выберите категорию'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleAddTag = () => {
    const tag = tagInput.trim()
    if (!tag) return

    // Убираем # если пользователь его добавил
    const cleanTag = tag.startsWith('#') ? tag.slice(1) : tag

    if (cleanTag.length < 2) {
      setErrors((prev) => ({
        ...prev,
        tagInput: 'Тег должен быть не менее 2 символов',
      }))
      return
    }

    if (tags.includes(cleanTag)) {
      setErrors((prev) => ({
        ...prev,
        tagInput: 'Этот тег уже добавлен',
      }))
      return
    }

    if (tags.length >= 5) {
      setErrors((prev) => ({
        ...prev,
        tagInput: 'Можно добавить не более 5 тегов',
      }))
      return
    }

    setTags([...tags, cleanTag])
    setTagInput('')
    setErrors((prev) => {
      const { tagInput, ...rest } = prev
      return rest
    })
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove))
  }

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTag()
    }
  }

  const handleSubmit = async () => {
    if (!validate()) return

    setIsSubmitting(true)

    try {
      // Получаем профиль пользователя для получения username
      let authorUsername: string | undefined
      let authorId: string | undefined
      
      try {
        const profileResponse = await fetch('/api/profile')
        if (profileResponse.ok) {
          const profileData = await profileResponse.json()
          authorId = profileData.id
          authorUsername = profileData.username || undefined
        }
      } catch (error) {
        console.error('Error fetching profile for topic creation:', error)
      }

      // Получаем текущие темы из localStorage
      const stored = localStorage.getItem('community_topics')
      const existingTopics: Topic[] = stored ? JSON.parse(stored) : []

      // Создаем новую тему
      const newTopic: Topic = {
        id: `topic-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: title.trim(),
        content: content.trim(),
        author: session?.user?.name || session?.user?.email || 'Анонимный пользователь',
        authorId: authorId || (session?.user as any)?.id || session?.user?.email || undefined,
        authorUsername: authorUsername,
        authorAvatar: session?.user?.image || undefined,
        replies: 0,
        views: 0,
        upvotes: 0,
        downvotes: 0,
        lastActivity: formatRelativeTime(new Date()), // Для обратной совместимости, но не используется
        createdAt: new Date().toISOString(),
        category,
        tags: tags.length > 0 ? tags : undefined,
      }

      // Добавляем новую тему в начало списка
      const updatedTopics = [newTopic, ...existingTopics]

      // Сохраняем в localStorage
      localStorage.setItem('community_topics', JSON.stringify(updatedTopics))

      // Отправляем событие для обновления списка тем
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('topicsUpdated'))
      }

      // Закрываем модальное окно и вызываем callback
      onSuccess()
      onClose()
    } catch (error) {
      console.error('Error creating topic:', error)
      setErrors((prev) => ({
        ...prev,
        submit: 'Error при создании темы. Попробуйте еще раз.',
      }))
    } finally {
      setIsSubmitting(false)
    }
  }

  // Отладочный вывод
  useEffect(() => {
    if (isOpen) {
      console.log('CreateTopicModal is open', { isOpen, availableCategories, availableTags })
    }
  }, [isOpen, availableCategories, availableTags])

  if (!isOpen) return null

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={(e) => {
        // Закрываем при клике на фон
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <Card 
        className="w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Заголовок */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Создать новую тему</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Форма */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Название */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Название темы <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (errors.title) {
                  setErrors((prev) => {
                    const { title, ...rest } = prev
                    return rest
                  })
                }
              }}
              placeholder="Введите название темы..."
              className={errors.title ? 'border-red-500' : ''}
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-500">{errors.title}</p>
            )}
          </div>

          {/* Категория */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Категория <span className="text-red-500">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {availableCategories.length > 0 ? (
                availableCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat)
                      if (errors.category) {
                        setErrors((prev) => {
                          const { category, ...rest } = prev
                          return rest
                        })
                      }
                    }}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      category === cat
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))
              ) : (
                <p className="text-sm text-gray-500">Нет доступных категорий</p>
              )}
            </div>
            {errors.category && (
              <p className="mt-1 text-sm text-red-500">{errors.category}</p>
            )}
          </div>

          {/* Теги */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Теги (необязательно, до 5 тегов)
            </label>
            <div className="flex gap-2 mb-2">
              <div className="flex-1 relative">
                <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="text"
                  value={tagInput}
                  onChange={(e) => {
                    setTagInput(e.target.value)
                    if (errors.tagInput) {
                      setErrors((prev) => {
                        const { tagInput, ...rest } = prev
                        return rest
                      })
                    }
                  }}
                  onKeyDown={handleTagInputKeyDown}
                  placeholder="Введите тег и нажмите Enter..."
                  className={`pl-8 ${errors.tagInput ? 'border-red-500' : ''}`}
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleAddTag}
                disabled={!tagInput.trim() || tags.length >= 5}
              >
                <Plus className="w-4 h-4" />
                Добавить
              </Button>
            </div>
            {errors.tagInput && (
              <p className="mt-1 text-sm text-red-500">{errors.tagInput}</p>
            )}

            {/* Выбранные теги */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="primary"
                    className="flex items-center gap-1.5 px-3 py-1"
                  >
                    <Hash className="w-3 h-3" />
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1 hover:opacity-70"
                      aria-label={`Delete тег ${tag}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            {/* Предложенные теги */}
            {availableTags.length > 0 && tags.length < 5 && (
              <div className="mt-3">
                <p className="text-xs text-gray-500 mb-2">Популярные теги:</p>
                <div className="flex flex-wrap gap-2">
                  {availableTags
                    .filter((tag) => !tags.includes(tag))
                    .slice(0, 10)
                    .map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          if (tags.length < 5 && !tags.includes(tag)) {
                            setTags([...tags, tag])
                          }
                        }}
                        className="px-2 py-1 rounded text-xs bg-purple-50 text-purple-600 hover:bg-purple-100 border border-purple-200 transition-colors"
                      >
                        <Hash className="w-3 h-3 inline mr-1" />
                        {tag}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Содержание */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Содержание <span className="text-red-500">*</span>
            </label>
            <textarea
              ref={contentTextareaRef}
              value={content}
              onChange={(e) => {
                setContent(e.target.value)
                if (errors.content) {
                  setErrors((prev) => {
                    const { content, ...rest } = prev
                    return rest
                  })
                }
              }}
              placeholder="Опишите вашу тему подробно... Вы можете использовать Markdown для форматирования."
              rows={12}
              className={`w-full px-4 py-3 bg-white text-gray-900 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-gray-400 ${
                errors.content ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.content && (
              <p className="mt-1 text-sm text-red-500">{errors.content}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Минимум 20 символов. Поддерживается Markdown.
            </p>
          </div>

          {/* Общая ошибка */}
          {errors.submit && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{errors.submit}</p>
            </div>
          )}
        </div>

        {/* Футер с кнопками */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="min-w-[120px]"
          >
            {isSubmitting ? 'Создание...' : 'Создать тему'}
          </Button>
        </div>
      </Card>
    </div>
  )
}
