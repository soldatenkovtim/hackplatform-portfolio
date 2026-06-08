'use client'

import { useState, useRef, useEffect } from 'react'

interface CommentFormProps {
  onSubmit: (content: string) => void
  placeholder?: string
  replyTo?: string
  onCancel?: () => void
  disabled?: boolean
}

export function CommentForm({
  onSubmit,
  placeholder = 'Напишите комментарий...',
  replyTo,
  onCancel,
  disabled = false,
}: CommentFormProps) {
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Автоматическое изменение размера textarea
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      // Сбрасываем высоту, чтобы получить правильный scrollHeight
      textarea.style.height = 'auto'
      // Устанавливаем новую высоту на основе содержимого
      const newHeight = Math.max(60, Math.min(textarea.scrollHeight, 400)) // Минимум 60px, максимум 400px
      textarea.style.height = `${newHeight}px`
    }
  }, [content, isFocused])

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value)
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    
    const trimmedContent = content.trim()
    if (!trimmedContent || isSubmitting) {
      return
    }

    setIsSubmitting(true)
    
    try {
      onSubmit(trimmedContent)
      setContent('')
      setIsFocused(false)
      // Сбрасываем высоту после отправки
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    } catch (error) {
      console.error('Error submitting comment', error)
    } finally {
      setIsSubmitting(false)
      onCancel?.()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Отправка по Enter (без Shift)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-0">
      <div className={`relative transition-all ${isFocused ? 'ring-2 ring-primary/20' : ''}`}>
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => !content && setIsFocused(false)}
          placeholder={placeholder}
          className={`w-full bg-gray-50 border-2 rounded-lg px-4 py-2.5 min-h-[60px] max-h-[400px] resize-none text-base text-gray-900 placeholder-gray-500 transition-all overflow-y-auto ${
            isFocused 
              ? 'border-primary bg-white shadow-sm' 
              : 'border-gray-200 hover:border-gray-300'
          } focus:outline-none focus:ring-2 focus:ring-primary/20`}
          rows={2}
          disabled={isSubmitting || disabled}
        />
      </div>
    </form>
  )
}
