'use client'

import { useState } from 'react'
import { Card, Button } from '@/shared/ui'
import { X, Loader2, ChevronDown, ChevronUp } from 'lucide-react'
import { BanReason } from '@/entities/user/types'

interface BanReasonOption {
  value: BanReason
  label: string
  description: string
}

const BAN_REASONS: BanReasonOption[] = [
  {
    value: 'spam',
    label: 'Спам',
    description: 'Распространение спама, рекламы или нежелательного контента',
  },
  {
    value: 'harassment',
    label: 'Харассмент',
    description: 'Оскорбления, угрозы или преследование других пользователей',
  },
  {
    value: 'fake_account',
    label: 'Фейковый аккаунт',
    description: 'Поддельный или мошеннический аккаунт',
  },
  {
    value: 'violation_of_rules',
    label: 'Нарушение правил',
    description: 'Систематическое нарушение правил платформы',
  },
  {
    value: 'inappropriate_content',
    label: 'Неподходящий контент',
    description: 'Публикация неподходящего или запрещенного контента',
  },
  {
    value: 'other',
    label: 'Другое',
    description: 'Иная причина блокировки',
  },
]

interface BlockUserModalProps {
  isOpen: boolean
  onClose: () => void
  userName: string
  userId: string
  onBlock: (reason: BanReason, comment: string) => Promise<void>
}

export function BlockUserModal({
  isOpen,
  onClose,
  userName,
  userId,
  onBlock,
}: BlockUserModalProps) {
  const [selectedReason, setSelectedReason] = useState<BanReason | null>(null)
  const [comment, setComment] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)
  const [isBlocking, setIsBlocking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleBlock = async () => {
    if (!selectedReason) {
      setError('Пожалуйста, выберите причину блокировки')
      return
    }

    if (!comment.trim()) {
      setError('Пожалуйста, укажите комментарий с объяснением причины блокировки')
      return
    }

    setError(null)
    setIsBlocking(true)

    try {
      await onBlock(selectedReason, comment.trim())
      // Сброс формы после успешной блокировки
      setSelectedReason(null)
      setComment('')
      setIsExpanded(false)
      onClose()
    } catch (err: any) {
      setError(err.message || 'Error при блокировке пользователя')
    } finally {
      setIsBlocking(false)
    }
  }

  const handleClose = () => {
    if (!isBlocking) {
      setSelectedReason(null)
      setComment('')
      setIsExpanded(false)
      setError(null)
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleClose}
    >
      <Card className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <div className="p-6">
          {/* Заголовок */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-900">
              Заблокировать пользователя
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              disabled={isBlocking}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Информация о пользователе */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Пользователь:</p>
            <p className="font-semibold text-gray-900">{userName}</p>
          </div>

          {/* Аккордеон с причинами блокировки */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Причина блокировки <span className="text-red-500">*</span>
            </label>
            
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
                disabled={isBlocking}
              >
                <span className="font-medium text-gray-900">
                  {selectedReason
                    ? BAN_REASONS.find((r) => r.value === selectedReason)?.label
                    : 'Выберите причину блокировки'}
                </span>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-500" />
                )}
              </button>

              {isExpanded && (
                <div className="border-t border-gray-200 bg-white">
                  {BAN_REASONS.map((reason) => (
                    <button
                      key={reason.value}
                      type="button"
                      onClick={() => {
                        setSelectedReason(reason.value)
                        setIsExpanded(false)
                        setError(null)
                      }}
                      className={`w-full text-left p-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0 ${
                        selectedReason === reason.value
                          ? 'bg-primary/5 border-l-4 border-l-primary'
                          : ''
                      }`}
                      disabled={isBlocking}
                    >
                      <div className="font-medium text-gray-900 mb-1">
                        {reason.label}
                      </div>
                      <div className="text-sm text-gray-600">
                        {reason.description}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Поле для комментария */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Комментарий <span className="text-red-500">*</span>
            </label>
            <textarea
              value={comment}
              onChange={(e) => {
                setComment(e.target.value)
                setError(null)
              }}
              placeholder="Опишите подробнее причину блокировки пользователя..."
              rows={4}
              disabled={isBlocking}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
            <p className="mt-2 text-xs text-gray-500">
              Комментарий будет сохранен в истории блокировок и может быть использован для модерации
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Кнопки действий */}
          <div className="flex gap-3">
            <Button
              variant="primary"
              onClick={handleBlock}
              disabled={isBlocking || !selectedReason || !comment.trim()}
              className="flex-1"
            >
              {isBlocking ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Блокировка...
                </>
              ) : (
                'Заблокировать пользователя'
              )}
            </Button>
            <Button
              variant="secondary"
              onClick={handleClose}
              disabled={isBlocking}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
