'use client'

import { useState } from 'react'
import { Button } from '@/shared/ui'
import { Send } from 'lucide-react'

interface CommentFormProps {
  onSubmit: (content: string) => void
  placeholder?: string
  replyTo?: string
  onCancel?: () => void
}

export function CommentForm({
  onSubmit,
  placeholder = 'Напишите комментарий...',
  replyTo,
  onCancel,
}: CommentFormProps) {
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    const trimmedContent = content.trim()
    if (!trimmedContent || isSubmitting) {
      console.log('Comment form: Cannot submit', { trimmedContent, isSubmitting })
      return
    }

    console.log('Comment form: Submitting comment', trimmedContent)
    setIsSubmitting(true)
    
    try {
      onSubmit(trimmedContent)
      setContent('')
      console.log('Comment form: Comment submitted successfully')
    } catch (error) {
      console.error('Comment form: Error submitting comment', error)
    } finally {
      setIsSubmitting(false)
      onCancel?.()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder}
        className="input min-h-[100px] resize-none"
        rows={4}
        disabled={isSubmitting}
      />
      <div className="flex items-center gap-2 justify-end">
        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
        <button
          type="submit"
          disabled={!content.trim() || isSubmitting}
          className="btn btn-primary btn-sm inline-flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4 mr-2 flex-shrink-0" />
          <span>{replyTo ? 'Ответить' : 'Submit'}</span>
        </button>
      </div>
    </form>
  )
}
