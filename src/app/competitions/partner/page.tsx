'use client'

import { useState, FormEvent, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Send, Upload, X, FileText } from 'lucide-react'

interface FormData {
  firstName: string
  lastName: string
  company: string
  email: string
  phone: string
  description: string
}

interface FormErrors {
  firstName?: string
  lastName?: string
  company?: string
  email?: string
  phone?: string
  description?: string
}

export default function PartnerFormPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    company: '',
    email: '',
    phone: '',
    description: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^[\d\s\-\+\(\)]+$/
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10
  }

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required'
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required'
    }

    if (!formData.company.trim()) {
      newErrors.company = 'Company name is required'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Enter a valid email address'
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required'
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = 'Enter a valid phone number'
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Describe what you want to host'
    } else if (formData.description.trim().length < 20) {
      newErrors.description = 'Description must be at least 20 characters'
    } else if (formData.description.trim().length > 2000) {
      newErrors.description = 'Description must not exceed 2000 characters'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    try {
      // Здесь будет отправка данных на сервер
      // await fetch('/api/competitions/partner', { method: 'POST', body: JSON.stringify(formData) })
      
      // Имитация отправки
      await new Promise((resolve) => setTimeout(resolve, 1000))
      
      setIsSubmitted(true)
    } catch (error) {
      console.error('Form submission error:', error)
      alert('An error occurred while submitting the form. Please try again later.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Очищаем ошибку при изменении поля
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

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
    
    const files = Array.from(e.dataTransfer.files)
    setSelectedFiles((prev) => [...prev, ...files])
  }, [])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      setSelectedFiles((prev) => [...prev, ...Array.from(files)])
    }
  }, [])

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const renderInput = (
    label: string,
    name: keyof FormData,
    type: string = 'text',
    placeholder: string = ''
  ) => (
    <div className="w-full">
      <label htmlFor={name} className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={formData[name]}
        onChange={(e) => handleChange(name, e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 rounded-lg transition-all"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          border: errors[name] ? '1px solid rgba(239, 68, 68, 0.5)' : '1px solid rgba(255, 255, 255, 0.1)',
          color: '#FFF',
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = errors[name] ? 'rgba(239, 68, 68, 0.8)' : 'rgba(0, 82, 255, 0.5)'
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = errors[name] ? 'rgba(239, 68, 68, 0.5)' : 'rgba(255, 255, 255, 0.1)'
          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
        }}
        required
      />
      {errors[name] && (
        <p className="mt-1 text-sm" style={{ color: '#F87171' }}>{errors[name]}</p>
      )}
    </div>
  )

  if (isSubmitted) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <main className="container mx-auto px-4 py-12" style={{ marginTop: '35px' }}>
          <div
            className="max-w-2xl mx-auto text-center py-12 rounded-xl p-6"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="mb-6">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{
                  backgroundColor: 'rgba(34, 197, 94, 0.2)',
                }}
              >
                <Send className="w-8 h-8" style={{ color: '#4ADE80' }} />
              </div>
              <h1 className="text-3xl font-bold mb-2" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                Thank you for your application!
              </h1>
              <p className="mb-6" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                We received your application and will contact you shortly.
              </p>
            </div>
            <div className="flex gap-4 justify-center">
              <Link href="/competitions">
                <button
                  className="px-6 py-3 rounded-lg font-medium transition-all"
                  style={{
                    background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                    color: '#FFF',
                    border: 'none',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '0.9'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = '1'
                  }}
                >
                  Back to competitions
                </button>
              </Link>
              <button
                className="px-6 py-3 rounded-lg font-medium transition-all"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  color: 'rgba(255, 255, 255, 0.72)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
                onClick={() => {
      setIsSubmitted(false)
      setFormData({
        firstName: '',
        lastName: '',
        company: '',
        email: '',
        phone: '',
        description: '',
      })
      setSelectedFiles([])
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
                Submit еще одну заявку
              </button>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      <main className="container mx-auto px-4 py-12" style={{ marginTop: '35px' }}>
        {/* Кнопка назад */}
        <div className="mb-6">
          <Link href="/partners">
            <button
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                color: 'rgba(255, 255, 255, 0.72)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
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
              <ArrowLeft className="w-4 h-4" />
              Back to partners
            </button>
          </Link>
        </div>

        {/* Заголовок */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-4" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
            Host a competition together
          </h1>
          <p className="max-w-2xl mx-auto" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
            Fill out the form and we will contact you to discuss competition details
          </p>
        </div>

        {/* Форма */}
        <div
          className="max-w-2xl mx-auto rounded-xl p-6"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* First name и Last name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderInput('First name', 'firstName', 'text', 'Enter your first name')}
              {renderInput('Last name', 'lastName', 'text', 'Enter your last name')}
            </div>

            {/* Company */}
            {renderInput('Company', 'company', 'text', 'Your company name')}

            {/* Email и Телефон */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderInput('Email', 'email', 'email', 'example@company.com')}
              {renderInput('Phone number', 'phone', 'tel', '+7 (999) 123-45-67')}
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                Describe what you want to host
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Tell us about your competition, its goals, theme, and other details..."
                rows={6}
                className="w-full resize-none rounded-lg px-4 py-3 transition-all"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: errors.description ? '1px solid rgba(239, 68, 68, 0.5)' : '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#FFF',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = errors.description ? 'rgba(239, 68, 68, 0.8)' : 'rgba(0, 82, 255, 0.5)'
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = errors.description ? 'rgba(239, 68, 68, 0.5)' : 'rgba(255, 255, 255, 0.1)'
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                }}
                required
              />
              {errors.description && (
                <p className="mt-1 text-sm" style={{ color: '#F87171' }}>{errors.description}</p>
              )}
              <p className="mt-1 text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                Minimum 20 characters, maximum 2000. Characters: {formData.description.length} / 2000
              </p>
            </div>

            {/* Загрузка файлов */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                Attach files (optional)
              </label>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className="border-2 border-dashed rounded-lg p-6 text-center transition-colors"
                style={{
                  borderColor: isDragging
                    ? 'rgba(0, 82, 255, 0.5)'
                    : 'rgba(255, 255, 255, 0.2)',
                  backgroundColor: isDragging
                    ? 'rgba(0, 82, 255, 0.1)'
                    : 'rgba(255, 255, 255, 0.03)',
                }}
              >
                {selectedFiles.length > 0 ? (
                  <div className="space-y-3">
                    {selectedFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 rounded-lg"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                        }}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <FileText className="w-5 h-5 flex-shrink-0" style={{ color: '#A78BFA' }} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate" style={{ color: '#FFF' }}>
                              {file.name}
                            </p>
                            <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                              {(file.size / 1024 / 1024).toFixed(2)} МБ
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(index)}
                          className="p-1 rounded transition-colors flex-shrink-0"
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            color: 'rgba(255, 255, 255, 0.72)',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)'
                            e.currentTarget.style.color = '#F87171'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                            e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
                          }}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 text-sm font-medium rounded-lg transition-all"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        color: 'rgba(255, 255, 255, 0.72)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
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
                      Add more files
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Upload className="w-12 h-12 mx-auto" style={{ color: 'rgba(255, 255, 255, 0.5)' }} />
                    <div>
                      <p className="mb-1" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                        Drag files here or{' '}
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="font-medium transition-all hover:underline"
                          style={{
                            background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text',
                            color: 'transparent',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.opacity = '0.9'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.opacity = '1'
                          }}
                        >
                          choose on your device
                        </button>
                      </p>
                      <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                        Supported formats: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, ZIP, RAR (max. 10 MB per file)
                      </p>
                    </div>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar"
                />
              </div>
            </div>

            {/* Кнопка отправки */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                className="flex-1 px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                style={{
                  background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                  color: '#FFF',
                  border: 'none',
                  opacity: isSubmitting ? 0.5 : 1,
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                }}
                disabled={isSubmitting}
                onMouseEnter={(e) => {
                  if (!isSubmitting) {
                    e.currentTarget.style.opacity = '0.9'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSubmitting) {
                    e.currentTarget.style.opacity = '1'
                  }
                }}
              >
                {isSubmitting ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit заявку
                  </>
                )}
              </button>
              <Link href="/competitions">
                <button
                  type="button"
                  className="px-6 py-3 rounded-lg font-medium transition-all"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    color: 'rgba(255, 255, 255, 0.72)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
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
                  Cancel
                </button>
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
