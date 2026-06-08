'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, Button, Badge } from '@/shared/ui'
import { 
  BookOpen, 
  ArrowLeft, 
  Plus, 
  X, 
  Upload, 
  FileText, 
  Video, 
  Image, 
  File,
  Trash2,
  Eye
} from 'lucide-react'
import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface LearningMaterial {
  id: string
  title: string
  description?: string
  type: 'pdf' | 'video' | 'image' | 'document' | 'other'
  fileUrl: string
  fileName: string
  fileSize: number
  createdAt: string
  updatedAt: string
}

export default function MaterialsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const initialized = useRef(false)
  const [materials, setMaterials] = useState<LearningMaterial[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Проверка авторизации
  useEffect(() => {
    if (initialized.current) return
    
    if (status === 'loading') return
    
    if (status === 'unauthenticated') {
      initialized.current = true
      router.push('/mentor/login')
      return
    }

    if (status === 'authenticated' && session?.user) {
      initialized.current = true
      
      const userRole = (session.user as any)?.role
      const userId = (session.user as any)?.id || session.user.email
      const userEmail = session.user.email
      
      const isMentor = userRole === 'mentor' || userId === 'mentor-1' || userEmail === 'mentor@example.com'
      
      if (isMentor) {
        setIsAuthorized(true)
      } else {
        router.push('/')
      }
    }
  }, [status, session, router])

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = e.dataTransfer.files
    if (files.length > 0) {
      setSelectedFile(files[0])
    }
  }, [])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      setSelectedFile(files[0])
    }
  }, [])

  if (status === 'loading' || !isAuthorized) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
        <section 
          className="py-20"
          style={{
            backgroundColor: '#0D0512',
            marginTop: '35px',
          }}
        >
          <div 
            className="page-container"
          >
            <div className="text-center" style={{ color: '#FFF' }}>Loading...</div>
          </div>
        </section>
      </div>
    )
  }

  const getFileType = (file: File): LearningMaterial['type'] => {
    if (file.type === 'application/pdf') return 'pdf'
    if (file.type.startsWith('video/')) return 'video'
    if (file.type.startsWith('image/')) return 'image'
    if (file.type.includes('document') || file.type.includes('word') || file.type.includes('excel') || file.type.includes('powerpoint')) {
      return 'document'
    }
    return 'other'
  }

  const getFileIcon = (type: LearningMaterial['type']) => {
    switch (type) {
      case 'pdf':
        return <FileText className="w-6 h-6" style={{ color: '#EF4444' }} />
      case 'video':
        return <Video className="w-6 h-6" style={{ color: '#A855F7' }} />
      case 'image':
        return <Image className="w-6 h-6" style={{ color: '#3B82F6' }} />
      case 'document':
        return <FileText className="w-6 h-6" style={{ color: '#10B981' }} />
      default:
        return <File className="w-6 h-6" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
    }
  }

  const getFileTypeLabel = (type: LearningMaterial['type']) => {
    switch (type) {
      case 'pdf':
        return 'PDF'
      case 'video':
        return 'Видео'
      case 'image':
        return 'Изображение'
      case 'document':
        return 'Документ'
      default:
        return 'Файл'
    }
  }

  const handleAddMaterial = async () => {
    if (!selectedFile || !title.trim()) {
      alert('Заполните название и выберите файл')
      return
    }

    setIsUploading(true)

    try {
      // В реальном приложении здесь будет загрузка на сервер
      // const formData = new FormData()
      // formData.append('file', selectedFile)
      // formData.append('title', title)
      // formData.append('description', description)
      // const response = await fetch('/api/mentor/materials', { method: 'POST', body: formData })

      // Пока создаем локально
      const fileType = getFileType(selectedFile)
      const newMaterial: LearningMaterial = {
        id: `material-${Date.now()}`,
        title: title.trim(),
        description: description.trim() || undefined,
        type: fileType,
        fileUrl: URL.createObjectURL(selectedFile), // В реальном приложении это будет URL с сервера
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      setMaterials(prev => [...prev, newMaterial])
      
      // Сброс формы
      setSelectedFile(null)
      setTitle('')
      setDescription('')
      setShowAddModal(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      console.error('Error uploading material:', error)
      alert('Error при загрузке материала')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDeleteMaterial = (id: string) => {
    if (confirm('Вы уверены, что хотите удалить этот материал?')) {
      setMaterials(prev => prev.filter(m => m.id !== id))
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' Б'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' КБ'
    return (bytes / (1024 * 1024)).toFixed(2) + ' МБ'
  }

  const getAcceptedTypes = () => {
    return '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.mp4,.avi,.mov,.wmv,.jpg,.jpeg,.png,.gif,.zip,.rar'
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      <section 
        className="py-20"
        style={{
          backgroundColor: '#0D0512',
          marginTop: '35px',
        }}
      >
        <div 
          className="page-container"
        >
          {/* Заголовок */}
          <div className="mb-12">
            <div className="flex items-center gap-4 mb-6">
              <Link href="/mentor/dashboard">
                <button
                  className="px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    color: '#FFF',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                  }}
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back к панели
                </button>
              </Link>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src="/new-icons/materials-icon.png" alt="" className="w-14 h-14 object-contain" style={{ mixBlendMode: 'lighten' }} />
                <div>
                  <h1 
                    className={`${interTight.className} text-3xl md:text-4xl letter-spacing-hero-title`}
                    style={{
                      color: '#FFF',
                      fontFamily: 'Inter Tight, sans-serif',
                      fontStyle: 'normal',
                      fontWeight: 400,
                      lineHeight: '1.15',
                      marginBottom: '0.5rem',
                    }}
                  >
                    Материалы обучения
                  </h1>
                  <p 
                    className="text-sm"
                    style={{
                      color: 'rgba(255, 255, 255, 0.72)',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  >
                    Создание и управление учебными материалами для студентов
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2"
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
                <Plus className="w-4 h-4" />
                Добавить новое
              </button>
            </div>
          </div>

          {/* Список материалов */}
          {materials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {materials.map((material) => (
                <div 
                  key={material.id} 
                  className="p-6 rounded-xl"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {getFileIcon(material.type)}
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1" style={{ color: '#FFF' }}>{material.title}</h3>
                        <span
                          className="text-xs px-2 py-1 rounded-full font-medium inline-block"
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                            color: 'rgba(255, 255, 255, 0.72)',
                          }}
                        >
                          {getFileTypeLabel(material.type)}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteMaterial(material.id)}
                      className="p-1.5 rounded transition-colors"
                      style={{ color: '#EF4444' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent'
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {material.description && (
                    <p className="text-sm mb-3 line-clamp-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{material.description}</p>
                  )}
                  
                  <div className="flex items-center justify-between text-xs mb-3" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                    <span>{material.fileName}</span>
                    <span>{formatFileSize(material.fileSize)}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <a
                      href={material.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1"
                    >
                      <button
                        className="w-full px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.1)',
                          color: '#FFF',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                        }}
                      >
                        <Eye className="w-4 h-4" />
                        Открыть
                      </button>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div 
              className="p-12 text-center rounded-xl"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <BookOpen className="w-16 h-16 mx-auto mb-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
              <p className="text-lg mb-2" style={{ color: '#FFF' }}>Нет материалов</p>
              <p className="text-sm mb-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Начните добавлять учебные материалы для ваших студентов</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2 mx-auto"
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
                <Plus className="w-4 h-4" />
                Добавить первый материал
              </button>
            </div>
          )}

          {/* Модальное окно добавления материала */}
          {showAddModal && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
              style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setShowAddModal(false)
                }
              }}
            >
              <div 
                className="w-full max-w-2xl rounded-xl"
                style={{
                  backgroundColor: 'rgba(13, 5, 18, 0.95)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold" style={{ color: '#FFF' }}>Добавить материал</h3>
                    <button
                      onClick={() => {
                        setShowAddModal(false)
                        setSelectedFile(null)
                        setTitle('')
                        setDescription('')
                        if (fileInputRef.current) {
                          fileInputRef.current.value = ''
                        }
                      }}
                      className="p-2 rounded-lg transition-colors"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        color: '#FFF',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                      }}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-6">
                    {/* Название */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Название материала *
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Например: Введение в машинное обучение"
                        className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#FFF',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                        }}
                      />
                    </div>

                    {/* Описание */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Описание (необязательно)
                      </label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Краткое описание материала, для кого он предназначен..."
                        rows={3}
                        className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2 resize-none"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#FFF',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                        }}
                      />
                    </div>

                    {/* Загрузка файла */}
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                        Файл *
                      </label>
                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className="border-2 border-dashed rounded-lg p-8 text-center transition-colors"
                        style={{
                          borderColor: isDragging
                            ? '#10B981'
                            : 'rgba(255, 255, 255, 0.2)',
                          backgroundColor: isDragging
                            ? 'rgba(16, 185, 129, 0.1)'
                            : 'rgba(255, 255, 255, 0.05)',
                        }}
                        onMouseEnter={(e) => {
                          if (!isDragging) {
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isDragging) {
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                          }
                        }}
                      >
                        {selectedFile ? (
                          <div className="space-y-3">
                            <div className="flex items-center justify-center gap-3">
                              {getFileIcon(getFileType(selectedFile))}
                              <div className="text-left">
                                <p className="font-medium" style={{ color: '#FFF' }}>{selectedFile.name}</p>
                                <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                                  {formatFileSize(selectedFile.size)} • {getFileTypeLabel(getFileType(selectedFile))}
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                setSelectedFile(null)
                                if (fileInputRef.current) {
                                  fileInputRef.current.value = ''
                                }
                              }}
                              className="px-4 py-2 rounded-lg font-medium transition-colors text-sm"
                              style={{
                                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                color: '#FFF',
                                border: '1px solid rgba(255, 255, 255, 0.2)',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                              }}
                            >
                              Delete файл
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <Upload className="w-12 h-12 mx-auto" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                            <div>
                              <p className="mb-1" style={{ color: '#FFF' }}>
                                Перетащите файл сюда или{' '}
                                <button
                                  onClick={() => fileInputRef.current?.click()}
                                  className="hover:underline font-medium"
                                  style={{ color: '#10B981' }}
                                >
                                  выберите на устройстве
                                </button>
                              </p>
                              <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                                Поддерживаемые форматы: PDF, видео (MP4, AVI, MOV), изображения (JPG, PNG), документы (DOC, DOCX, XLS, XLSX, PPT, PPTX), архивы (ZIP, RAR)
                              </p>
                              <p className="text-xs mt-1" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                                Максимальный размер: 100 МБ
                              </p>
                            </div>
                          </div>
                        )}
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept={getAcceptedTypes()}
                          onChange={handleFileSelect}
                          className="hidden"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        onClick={handleAddMaterial}
                        disabled={!selectedFile || !title.trim() || isUploading}
                        className="flex-1 px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                          background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                          color: '#FFF',
                          border: 'none',
                        }}
                        onMouseEnter={(e) => {
                          if (!e.currentTarget.disabled) {
                            e.currentTarget.style.opacity = '0.9'
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.opacity = '1'
                        }}
                      >
                        {isUploading ? (
                          <>
                            <Upload className="w-4 h-4 animate-pulse" />
                            Loading...
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4" />
                            Добавить материал
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setShowAddModal(false)
                          setSelectedFile(null)
                          setTitle('')
                          setDescription('')
                          if (fileInputRef.current) {
                            fileInputRef.current.value = ''
                          }
                        }}
                        disabled={isUploading}
                        className="px-6 py-3 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.1)',
                          color: '#FFF',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                        }}
                        onMouseEnter={(e) => {
                          if (!e.currentTarget.disabled) {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
