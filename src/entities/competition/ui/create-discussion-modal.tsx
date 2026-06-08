'use client'

import { useState, useRef, useEffect } from 'react'
import { X, Search, ChevronDown, Upload, File, Trash2 } from 'lucide-react'
import { useSession } from 'next-auth/react'

export interface CompetitionDiscussion {
  id: string
  competitionId: string
  title: string
  content: string
  author: string
  authorId?: string
  authorAvatar?: string
  replies: number
  createdAt: string
  tag?: 'new' | 'announcement' | 'question' | 'resolved'
  topic?: string
  attachment?: {
    name: string
    size: number
    type: string
  }
}

interface CreateDiscussionModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (discussion: CompetitionDiscussion) => void
  competitionId: string
}

const TOPICS = [
  'Трейдинг',
  'Разработка',
  'Анализ данных',
  'Machine Learning',
  'Общее',
]

export function CreateDiscussionModal({
  isOpen,
  onClose,
  onSuccess,
  competitionId,
}: CreateDiscussionModalProps) {
  const { data: session } = useSession()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [topic, setTopic] = useState(TOPICS[0])
  const [isTopicOpen, setIsTopicOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [attachedFile, setAttachedFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const titleInputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen && titleInputRef.current) {
      setTimeout(() => {
        titleInputRef.current?.focus()
      }, 100)
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) {
      setTitle('')
      setContent('')
      setTopic(TOPICS[0])
      setIsTopicOpen(false)
      setErrors({})
      setAttachedFile(null)
      setIsDragging(false)
    }
  }, [isOpen])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsTopicOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!title.trim()) {
      newErrors.title = 'Название обязательно'
    } else if (title.trim().length < 5) {
      newErrors.title = 'Название должно быть не менее 5 символов'
    }

    if (!content.trim()) {
      newErrors.content = 'Описание обязательно'
    } else if (content.trim().length < 10) {
      newErrors.content = 'Описание должно быть не менее 10 символов'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleFileSelect = (file: File) => {
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      setErrors(prev => ({ ...prev, file: 'Файл слишком большой. Максимальный размер: 10MB' }))
      return
    }
    setAttachedFile(file)
    setErrors(prev => {
      const { file: _, ...rest } = prev
      return rest
    })
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const handleSubmit = async () => {
    if (!validate()) return

    setIsSubmitting(true)

    try {
      const newDiscussion: CompetitionDiscussion = {
        id: `disc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        competitionId,
        title: title.trim(),
        content: content.trim(),
        author: session?.user?.name || session?.user?.email || 'Анонимный пользователь',
        authorId: (session?.user as any)?.id || session?.user?.email || undefined,
        authorAvatar: session?.user?.image || undefined,
        replies: 0,
        createdAt: new Date().toISOString(),
        tag: 'new',
        topic,
        attachment: attachedFile ? {
          name: attachedFile.name,
          size: attachedFile.size,
          type: attachedFile.type,
        } : undefined,
      }

      const storageKey = `competition_discussions_${competitionId}`
      const stored = localStorage.getItem(storageKey)
      const existingDiscussions: CompetitionDiscussion[] = stored ? JSON.parse(stored) : []
      const updatedDiscussions = [newDiscussion, ...existingDiscussions]
      localStorage.setItem(storageKey, JSON.stringify(updatedDiscussions))

      onSuccess(newDiscussion)
      onClose()
    } catch (error) {
      console.error('Error creating discussion:', error)
      setErrors((prev) => ({
        ...prev,
        submit: 'Error при создании обсуждения. Попробуйте еще раз.',
      }))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="w-full max-w-[510px] flex flex-col"
        style={{
          backgroundColor: '#151519',
          borderRadius: '12px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Заголовок */}
        <div
          className="flex items-center justify-between"
          style={{ 
            padding: '16px 24px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <h2
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '18px',
              fontWeight: 500,
              color: '#FFF',
              margin: 0,
              letterSpacing: '-0.44px',
              lineHeight: '28px',
            }}
          >
            Новое обсуждение
          </h2>
          <button
            onClick={onClose}
            className="transition-opacity"
            style={{
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'transparent',
              borderRadius: '10px',
              border: 'none',
              cursor: 'pointer',
              padding: '8px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '0.7'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '1'
            }}
          >
            <X className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
          </button>
        </div>

        {/* Форма */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* НАЗВАНИЕ */}
          <div>
            <label
              style={{
                display: 'block',
                fontFamily: 'Inter, sans-serif',
                fontSize: '12px',
                fontWeight: 600,
                color: '#71717a',
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.6px',
              }}
            >
              Название
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 12px 8px 16px',
                backgroundColor: 'rgba(79, 79, 89, 0.26)',
                borderRadius: '8px',
                border: errors.title ? '1px solid #ef4444' : '1px solid transparent',
              }}
            >
              <Search className="w-6 h-6 flex-shrink-0" style={{ color: '#6f6f7c' }} />
              <input
                ref={titleInputRef}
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
                placeholder="Search по названию"
                style={{
                  flex: 1,
                  padding: '8px 0',
                  backgroundColor: 'transparent',
                  border: 'none',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '16px',
                  color: '#FFF',
                  outline: 'none',
                  letterSpacing: '-0.128px',
                }}
              />
            </div>
            {errors.title && (
              <p style={{ marginTop: '6px', fontSize: '13px', color: '#ef4444' }}>{errors.title}</p>
            )}
          </div>

          {/* ОПИСАНИЕ */}
          <div>
            <label
              style={{
                display: 'block',
                fontFamily: 'Inter, sans-serif',
                fontSize: '12px',
                fontWeight: 600,
                color: '#71717a',
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.6px',
              }}
            >
              Описание
            </label>
            <textarea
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
              placeholder="Введите текст"
              rows={4}
              style={{
                width: '100%',
                padding: '12px 16px',
                backgroundColor: 'rgba(79, 79, 89, 0.26)',
                border: errors.content ? '1px solid #ef4444' : '1px solid transparent',
                borderRadius: '8px',
                fontFamily: 'Inter, sans-serif',
                fontSize: '16px',
                color: '#FFF',
                outline: 'none',
                resize: 'none',
                letterSpacing: '-0.15px',
                lineHeight: '20px',
              }}
            />
            {errors.content && (
              <p style={{ marginTop: '6px', fontSize: '13px', color: '#ef4444' }}>{errors.content}</p>
            )}
          </div>

          {/* ТЕМА */}
          <div style={{ position: 'relative', zIndex: 20 }}>
            <label
              style={{
                display: 'block',
                fontFamily: 'Inter, sans-serif',
                fontSize: '12px',
                fontWeight: 600,
                color: '#71717a',
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.6px',
              }}
            >
              Тема
            </label>
            <div ref={dropdownRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setIsTopicOpen(!isTopicOpen)
                }}
                style={{
                  width: '100%',
                  padding: '13px 16px',
                  backgroundColor: 'rgba(79, 79, 89, 0.26)',
                  border: 'none',
                  borderRadius: isTopicOpen ? '8px 8px 0 0' : '8px',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  color: '#f4f4f5',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  letterSpacing: '-0.15px',
                }}
              >
                <span>{topic}</span>
                <ChevronDown 
                  className="w-4 h-4" 
                  style={{ 
                    color: 'rgba(255, 255, 255, 0.5)',
                    transform: isTopicOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s',
                  }} 
                />
              </button>
              
              {isTopicOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    backgroundColor: '#1f1f23',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderTop: 'none',
                    borderRadius: '0 0 8px 8px',
                    overflow: 'hidden',
                    zIndex: 50,
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
                  }}
                >
                  {TOPICS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setTopic(t)
                        setIsTopicOpen(false)
                      }}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        backgroundColor: topic === t ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                        border: 'none',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        color: '#FFF',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'background-color 0.15s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = topic === t 
                          ? 'rgba(255, 255, 255, 0.12)' 
                          : 'rgba(255, 255, 255, 0.05)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = topic === t 
                          ? 'rgba(255, 255, 255, 0.08)' 
                          : 'transparent'
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ПРИКРЕПИТЬ ФАЙЛ (необязательно) */}
          <div>
            <label
              style={{
                display: 'block',
                fontFamily: 'Inter, sans-serif',
                fontSize: '12px',
                fontWeight: 600,
                color: '#71717a',
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.6px',
              }}
            >
              Прикрепить файл <span style={{ fontWeight: 400, textTransform: 'none' }}>(необязательно)</span>
            </label>
            
            <input
              ref={fileInputRef}
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFileSelect(file)
              }}
              style={{ display: 'none' }}
            />
            
            {!attachedFile ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  padding: '24px',
                  backgroundColor: isDragging ? 'rgba(101, 83, 201, 0.15)' : 'rgba(79, 79, 89, 0.26)',
                  border: isDragging ? '2px dashed #6553c9' : '2px dashed rgba(255, 255, 255, 0.15)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (!isDragging) {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                    e.currentTarget.style.backgroundColor = 'rgba(79, 79, 89, 0.35)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isDragging) {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
                    e.currentTarget.style.backgroundColor = 'rgba(79, 79, 89, 0.26)'
                  }
                }}
              >
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(101, 83, 201, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Upload className="w-5 h-5" style={{ color: '#a78bfa' }} />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: '#FFF',
                      margin: 0,
                      letterSpacing: '-0.14px',
                    }}
                  >
                    Перетащите файл или{' '}
                    <span style={{ color: '#a78bfa' }}>выберите</span>
                  </p>
                  <p
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '12px',
                      fontWeight: 400,
                      color: '#71717a',
                      margin: '4px 0 0 0',
                      letterSpacing: '-0.12px',
                    }}
                  >
                    Максимальный размер: 10MB
                  </p>
                </div>
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  backgroundColor: 'rgba(79, 79, 89, 0.26)',
                  borderRadius: '8px',
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(101, 83, 201, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <File className="w-5 h-5" style={{ color: '#a78bfa' }} />
                  </div>
                  <div className="flex flex-col">
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        fontWeight: 500,
                        color: '#FFF',
                        letterSpacing: '-0.14px',
                        maxWidth: '280px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {attachedFile.name}
                    </span>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '12px',
                        fontWeight: 400,
                        color: '#71717a',
                        letterSpacing: '-0.12px',
                      }}
                    >
                      {formatFileSize(attachedFile.size)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachedFile(null)}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'
                  }}
                >
                  <Trash2 className="w-4 h-4" style={{ color: '#f87171' }} />
                </button>
              </div>
            )}
            
            {errors.file && (
              <p style={{ marginTop: '6px', fontSize: '13px', color: '#ef4444' }}>{errors.file}</p>
            )}
          </div>

          {errors.submit && (
            <div
              style={{
                padding: '12px 16px',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                borderRadius: '8px',
              }}
            >
              <p style={{ fontSize: '14px', color: '#ef4444', margin: 0 }}>{errors.submit}</p>
            </div>
          )}

          {/* Кнопки */}
          <div
            className="flex items-center justify-between"
            style={{ marginTop: '8px' }}
          >
            <button
              onClick={onClose}
              disabled={isSubmitting}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                border: 'none',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
                fontWeight: 500,
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                color: '#FFF',
                opacity: isSubmitting ? 0.5 : 1,
                transition: 'all 0.2s',
                letterSpacing: '-0.056px',
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.18)'
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)'
              }}
            >
              Close
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                border: 'none',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
                fontWeight: 500,
                background: 'linear-gradient(336deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                color: '#FFF',
                opacity: isSubmitting ? 0.7 : 1,
                transition: 'all 0.2s',
                letterSpacing: '-0.056px',
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting) {
                  e.currentTarget.style.opacity = '0.9'
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = isSubmitting ? '0.7' : '1'
              }}
            >
              {isSubmitting ? 'Создание...' : 'Создать тему'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
