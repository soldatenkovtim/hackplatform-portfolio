'use client'

import { useState, useRef, useCallback } from 'react'
import { Vacancy } from '@/entities/competition/types'
import { X, Upload, FileText, CheckCircle2 } from 'lucide-react'
import { Button } from '@/shared/ui'
import {
  submitVacancyApplicationSimple,
  type VacancyApplicationContext,
} from '@/shared/lib/vacancy-application-api'

interface ApplyVacancyModalProps {
  vacancy: Vacancy
  isOpen: boolean
  onClose: () => void
  onApply?: (file: File, coverLetter?: string) => void
  applicationContext?: VacancyApplicationContext
}

export function ApplyVacancyModal({
  vacancy,
  isOpen,
  onClose,
  onApply,
  applicationContext,
}: ApplyVacancyModalProps) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [coverLetter, setCoverLetter] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ fullName?: string; email?: string }>({})
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = e.dataTransfer.files
    if (files.length > 0) {
      const file = files[0]
      // Проверяем, что это PDF или DOC/DOCX
      if (file.type === 'application/pdf' || 
          file.type === 'application/msword' || 
          file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        setSelectedFile(file)
      } else {
        alert('Пожалуйста, загрузите файл в формате PDF или DOC/DOCX')
      }
    }
  }, [])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      const file = files[0]
      if (file.type === 'application/pdf' || 
          file.type === 'application/msword' || 
          file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        setSelectedFile(file)
      } else {
        alert('Пожалуйста, загрузите файл в формате PDF или DOC/DOCX')
      }
    }
  }, [])

  const handleSubmit = async () => {
    const errs: { fullName?: string; email?: string } = {}
    if (!fullName.trim()) errs.fullName = 'Обязательное поле'
    if (!email.trim()) errs.email = 'Обязательное поле'
    if (Object.keys(errs).length) {
      setFieldErrors(errs)
      return
    }

    if (!selectedFile) {
      alert('Пожалуйста, загрузите резюме')
      return
    }

    setIsSubmitting(true)

    try {
      if (onApply) {
        await onApply(selectedFile, coverLetter)
      } else {
        const ctx: VacancyApplicationContext = applicationContext ?? {
          vacancyId: vacancy.id,
          vacancyTitle: vacancy.title,
        }
        await submitVacancyApplicationSimple(
          {
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim() || undefined,
            coverLetter: coverLetter.trim() || undefined,
            resumeFile: selectedFile,
          },
          ctx,
        )
      }

      setIsSuccess(true)
      setTimeout(() => {
        handleClose()
      }, 2000)
    } catch (error) {
      console.error('Error submitting application:', error)
      alert('Произошла ошибка при отправке отклика')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (isSubmitting) return
    
    setFullName('')
    setEmail('')
    setPhone('')
    setSelectedFile(null)
    setCoverLetter('')
    setIsDragging(false)
    setIsSuccess(false)
    setFieldErrors({})
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 p-4" style={{ zIndex: 210 }}>
      <div
        className="rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        style={{
          backgroundColor: '#0D0512',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Заголовок */}
        <div
          className="flex items-center justify-between p-6"
          style={{
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <h2 className="text-2xl font-bold" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
            Откликнуться на вакансию
          </h2>
          <button
            onClick={handleClose}
            className="p-2 rounded-lg transition-colors"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              color: 'rgba(255, 255, 255, 0.72)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
              e.currentTarget.style.color = '#FFF'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
            }}
            aria-label="Close"
            disabled={isSubmitting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Информация о вакансии */}
        <div
          className="p-6"
          style={{
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
          }}
        >
          <h3 className="font-semibold mb-2 text-lg" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
            {vacancy.title}
          </h3>
          {vacancy.location && (
            <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
              📍 {vacancy.location}
            </p>
          )}
        </div>

        {/* Контент */}
        <div className="p-6 space-y-6">
          {isSuccess ? (
            <div className="text-center py-8">
              <CheckCircle2 className="w-16 h-16 mx-auto mb-4" style={{ color: '#34D399' }} />
              <h3 className="text-xl font-semibold mb-2" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                Отклик успешно отправлен!
              </h3>
              <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                Мы рассмотрим вашу заявку и свяжемся с вами в ближайшее время.
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                    Имя и Фамилия <span style={{ color: '#EF5541' }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value)
                      if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: undefined }))
                    }}
                    onBlur={() => {
                      if (!fullName.trim()) setFieldErrors((p) => ({ ...p, fullName: 'Обязательное поле' }))
                    }}
                    className="w-full rounded-lg p-3"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: fieldErrors.fullName
                        ? '1px solid #EF5541'
                        : '1px solid rgba(255, 255, 255, 0.1)',
                      color: 'rgba(255, 255, 255, 0.9)',
                    }}
                  />
                  {fieldErrors.fullName && (
                    <p className="mt-1 text-xs" style={{ color: '#EF5541' }}>{fieldErrors.fullName}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                    E-mail <span style={{ color: '#EF5541' }}>*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }))
                    }}
                    onBlur={() => {
                      if (!email.trim()) setFieldErrors((p) => ({ ...p, email: 'Обязательное поле' }))
                    }}
                    className="w-full rounded-lg p-3"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: fieldErrors.email
                        ? '1px solid #EF5541'
                        : '1px solid rgba(255, 255, 255, 0.1)',
                      color: 'rgba(255, 255, 255, 0.9)',
                    }}
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-xs" style={{ color: '#EF5541' }}>{fieldErrors.email}</p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                    Телефон
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-lg p-3"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: 'rgba(255, 255, 255, 0.9)',
                    }}
                  />
                </div>
              </div>

              {/* Загрузка резюме */}
              <div>
                <label className="block text-sm font-medium mb-3" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                  Резюме <span style={{ color: '#EF5541' }}>*</span>
                </label>
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    isDragging ? 'border-purple-500 bg-purple-500/10' : 'border-gray-600'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  style={{
                    backgroundColor: isDragging ? 'rgba(139, 92, 246, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                    borderColor: isDragging ? '#8B5CF6' : 'rgba(255, 255, 255, 0.1)',
                  }}
                >
                  {selectedFile ? (
                    <div className="flex items-center justify-center gap-3">
                      <FileText className="w-8 h-8" style={{ color: '#A78BFA' }} />
                      <div className="text-left">
                        <p className="font-medium" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                          {selectedFile.name}
                        </p>
                        <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                          {(selectedFile.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedFile(null)}
                        className="ml-4 p-2 rounded-lg transition-colors"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          color: 'rgba(255, 255, 255, 0.72)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                          e.currentTarget.style.color = '#FFF'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                          e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
                        }}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-12 h-12 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }} />
                      <p className="mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                        Перетащите файл сюда или{' '}
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="underline"
                          style={{ color: '#A78BFA' }}
                        >
                          выберите файл
                        </button>
                      </p>
                      <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                        PDF, DOC, DOCX (макс. 10 МБ)
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </>
                  )}
                </div>
              </div>

              {/* Сопроводительное письмо */}
              <div>
                <label className="block text-sm font-medium mb-3" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                  Сопроводительное письмо (необязательно)
                </label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Расскажите, почему вы подходите на эту позицию..."
                  rows={6}
                  className="w-full rounded-lg p-4 resize-none"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: 'rgba(255, 255, 255, 0.9)',
                  }}
                />
              </div>

              {/* Кнопки */}
              <div className="flex gap-4 pt-4">
                <Button
                  variant="ghost"
                  onClick={handleClose}
                  disabled={isSubmitting}
                  style={{
                    flex: 1,
                    color: 'rgba(255, 255, 255, 0.72)',
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  onClick={handleSubmit}
                  disabled={!selectedFile || !fullName.trim() || !email.trim() || isSubmitting}
                  style={{
                    flex: 1,
                    background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                    color: '#FFF',
                    border: 'none',
                  }}
                >
                  {isSubmitting ? 'Отправка...' : 'Submit отклик'}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
