'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import { Competition } from '../types'
import { X, Upload, FileText, Link as LinkIcon, Check, AlertCircle, Loader2, MoreHorizontal, Download, Pencil, Trash2, Archive, FileIcon, Presentation } from 'lucide-react'

interface UploadSolutionModalProps {
  competition: Competition
  isOpen: boolean
  onClose: () => void
  onUpload?: (file: File, description: string) => void
  onUploadSuccess?: () => void
}

type UploadStatus = 'idle' | 'uploading' | 'success' | 'error'
type UploadMode = 'select' | 'files' | 'link' | 'browse'

interface IntegrationOption {
  id: string
  name: string
  description: string
  icon: string
  bgColor?: string
}

interface UploadedFile {
  id: string
  name: string
  size: string
  uploadedBy: string
  uploadedByInitial: string
  date: string
  type: 'figma' | 'pdf' | 'zip' | 'ai' | 'pptx' | 'csv' | 'docx' | 'py' | 'ipynb' | 'other'
}

const integrations: IntegrationOption[] = [
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Sync Docs, Sheets, and Slides',
    icon: '/icons/integrations/google-drive.svg',
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Import pages and databases',
    icon: '/icons/integrations/notion.svg',
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Index public channels & threads',
    icon: '/icons/integrations/slack.svg',
  },
  {
    id: 'figma',
    name: 'Figma',
    description: 'Read comments and file text',
    icon: '/icons/integrations/figma.svg',
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Sync repositories and issues',
    icon: '/icons/integrations/github.svg',
  },
  {
    id: 'confluence',
    name: 'Confluence',
    description: 'Enterprise knowledge base',
    icon: '/icons/integrations/confluence.svg',
  },
]

// Определение типа файла по расширению
function getFileTypeFromName(fileName: string): UploadedFile['type'] {
  const ext = fileName.split('.').pop()?.toLowerCase() || ''
  const typeMap: Record<string, UploadedFile['type']> = {
    fig: 'figma',
    pdf: 'pdf',
    zip: 'zip',
    ai: 'ai',
    pptx: 'pptx',
    ppt: 'pptx',
    csv: 'csv',
    docx: 'docx',
    doc: 'docx',
    py: 'py',
    ipynb: 'ipynb',
  }
  return typeMap[ext] || 'other'
}

// Форматирование размера файла
function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`
}

// Форматирование даты
function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const diffWeeks = Math.floor(diffDays / 7)
  
  if (diffMins < 1) return 'Только что'
  if (diffMins < 60) return `${diffMins} мин назад`
  if (diffHours < 24) return `${diffHours} ч назад`
  if (diffDays < 7) return `${diffDays} д назад`
  return `${diffWeeks} н назад`
}

const getFileTypeColor = (type: UploadedFile['type']): string => {
  const colors: Record<UploadedFile['type'], string> = {
    figma: 'rgba(173, 70, 255, 0.2)',
    pdf: 'rgba(251, 44, 54, 0.2)',
    zip: 'rgba(240, 177, 0, 0.2)',
    ai: 'rgba(255, 105, 0, 0.2)',
    pptx: 'rgba(43, 127, 255, 0.2)',
    csv: 'rgba(34, 197, 94, 0.2)',
    docx: 'rgba(43, 127, 255, 0.2)',
    py: 'rgba(59, 130, 246, 0.2)',
    ipynb: 'rgba(249, 115, 22, 0.2)',
    other: 'rgba(107, 114, 128, 0.2)',
  }
  return colors[type] || colors.other
}

const getFileTypeIconColor = (type: UploadedFile['type']): string => {
  const colors: Record<UploadedFile['type'], string> = {
    figma: '#AD46FF',
    pdf: '#FB2C36',
    zip: '#F0B100',
    ai: '#FF6900',
    pptx: '#2B7FFF',
    csv: '#22C55E',
    docx: '#2B7FFF',
    py: '#3B82F6',
    ipynb: '#F97316',
    other: '#6B7280',
  }
  return colors[type] || colors.other
}

export function UploadSolutionModal({ competition, isOpen, onClose, onUpload, onUploadSuccess }: UploadSolutionModalProps) {
  const { data: session } = useSession()
  const [uploadMode, setUploadMode] = useState<UploadMode>('select')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [isLoadingFiles, setIsLoadingFiles] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [renamingFileId, setRenamingFileId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // Pending changes - only applied when user clicks "Save"
  const [pendingDeleteIds, setPendingDeleteIds] = useState<Set<string>>(new Set())
  const [pendingRenames, setPendingRenames] = useState<Map<string, string>>(new Map())
  
  const [submissionsCount, setSubmissionsCount] = useState(0)
  const maxAttempts = 10
  
  // Текущий пользователь
  const currentUserEmail = session?.user?.email

  // Check if there are unsaved changes
  const hasUnsavedChanges = pendingDeleteIds.size > 0 || pendingRenames.size > 0

  // Загрузка файлов из API (только свои файлы)
  const loadSubmissions = useCallback(async () => {
    if (!competition?.id || !currentUserEmail) return
    
    setIsLoadingFiles(true)
    try {
      // Загружаем только свои файлы — фильтруем по user_id (email пользователя)
      const response = await fetch(
        `/api/submissions?competition_id=${competition.id}&user_id=${encodeURIComponent(currentUserEmail)}`
      )
      if (response.ok) {
        const data = await response.json()
        // API может вернуть массив напрямую или объект с submissions
        const submissions = Array.isArray(data) ? data : (data.submissions || [])
        
        // Преобразуем submissions в формат UploadedFile
        const files: UploadedFile[] = submissions.map((s: any) => ({
          id: s.id,
          name: s.fileName || s.title,
          size: formatFileSize(s.fileSize || 0),
          uploadedBy: s.userName || s.userEmail?.split('@')[0] || 'Пользователь',
          uploadedByInitial: (s.userName || s.userEmail || 'U')[0].toUpperCase(),
          date: formatRelativeDate(s.createdAt),
          type: getFileTypeFromName(s.fileName || ''),
        }))
        
        setUploadedFiles(files)
        setSubmissionsCount(files.length)
      }
    } catch (error) {
      console.error('Error loading submissions:', error)
    } finally {
      setIsLoadingFiles(false)
    }
  }, [competition?.id, currentUserEmail])

  // Загружаем файлы при открытии модалки или переходе в режим browse
  useEffect(() => {
    if (isOpen && competition?.id) {
      loadSubmissions()
    }
  }, [isOpen, competition?.id, loadSubmissions])

  useEffect(() => {
    const handleClickOutside = () => {
      setActiveDropdown(null)
    }
    if (activeDropdown) {
      document.addEventListener('click', handleClickOutside)
      return () => document.removeEventListener('click', handleClickOutside)
    }
  }, [activeDropdown])
  
  // Reset pending changes when entering browse mode
  useEffect(() => {
    if (uploadMode === 'browse') {
      setPendingDeleteIds(new Set())
      setPendingRenames(new Map())
      loadSubmissions()
    }
  }, [uploadMode, loadSubmissions])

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
      setSelectedFile(files[0])
      if (!title) {
        const fileName = files[0].name.replace(/\.[^/.]+$/, '')
        setTitle(fileName)
      }
    }
  }, [title])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      setSelectedFile(files[0])
      if (!title) {
        const fileName = files[0].name.replace(/\.[^/.]+$/, '')
        setTitle(fileName)
      }
    }
  }, [title])

  const handleUpload = async () => {
    if (uploadMode === 'files' && (!selectedFile || !title.trim())) {
      setErrorMessage('Пожалуйста, выберите файл и введите название')
      return
    }
    if (uploadMode === 'link' && !linkUrl.trim()) {
      setErrorMessage('Пожалуйста, введите ссылку')
      return
    }

    setUploadStatus('uploading')
    setErrorMessage('')

    try {
      const formData = new FormData()
      if (selectedFile) {
        formData.append('files', selectedFile)
      }
      formData.append('competition_id', competition.id)
      formData.append('competition_title', competition.title)
      formData.append('title', title.trim() || linkUrl.trim())
      formData.append('description', description.trim())
      if (linkUrl.trim()) {
        formData.append('link_url', linkUrl.trim())
      }

      const response = await fetch('/api/submissions', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Error при загрузке решения')
      }

      setUploadStatus('success')
      
      if (selectedFile) {
        onUpload?.(selectedFile, description)
      }
      
      setTimeout(() => {
        resetForm()
        onClose()
        onUploadSuccess?.()
      }, 2000)
    } catch (error) {
      console.error('Upload error:', error)
      setUploadStatus('error')
      setErrorMessage(error instanceof Error ? error.message : 'Произошла ошибка при загрузке')
    }
  }

  const resetForm = () => {
    setSelectedFile(null)
    setTitle('')
    setDescription('')
    setLinkUrl('')
    setUploadMode('select')
    setUploadStatus('idle')
    setErrorMessage('')
    setActiveDropdown(null)
    setRenamingFileId(null)
    setPendingDeleteIds(new Set())
    setPendingRenames(new Map())
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const handleIntegrationClick = (integration: IntegrationOption) => {
    console.log('Integration clicked:', integration.id)
  }

  const handleFilesClick = () => {
    setUploadMode('files')
  }

  const handleLinkClick = () => {
    setUploadMode('link')
  }

  const handleBrowseFiles = () => {
    setUploadMode('browse')
  }

  const handleBack = () => {
    if (uploadMode === 'browse') {
      handleDiscardChanges()
    } else {
      setUploadMode('select')
      setSelectedFile(null)
      setErrorMessage('')
    }
  }

  const handleFileAction = (fileId: string, action: 'download' | 'rename' | 'delete') => {
    setActiveDropdown(null)
    
    switch (action) {
      case 'download':
        console.log('Download file:', fileId)
        break
      case 'rename':
        const file = uploadedFiles.find(f => f.id === fileId)
        if (file) {
          setRenamingFileId(fileId)
          // Use pending rename value if exists, otherwise use original name
          setRenameValue(pendingRenames.get(fileId) || file.name)
        }
        break
      case 'delete':
        // Mark file for deletion (pending, not immediate)
        setPendingDeleteIds(prev => {
          const newSet = new Set(prev)
          newSet.add(fileId)
          return newSet
        })
        break
    }
  }

  const handleUndoDelete = (fileId: string) => {
    setPendingDeleteIds(prev => {
      const newSet = new Set(prev)
      newSet.delete(fileId)
      return newSet
    })
  }

  const handleRenameSubmit = (fileId: string) => {
    if (renameValue.trim()) {
      const originalFile = uploadedFiles.find(f => f.id === fileId)
      // Only add to pending if name actually changed
      if (originalFile && renameValue.trim() !== originalFile.name) {
        setPendingRenames(prev => {
          const newMap = new Map(prev)
          newMap.set(fileId, renameValue.trim())
          return newMap
        })
      }
    }
    setRenamingFileId(null)
    setRenameValue('')
  }

  const handleSaveChanges = () => {
    // Apply all pending deletions
    if (pendingDeleteIds.size > 0) {
      setUploadedFiles(prev => prev.filter(f => !pendingDeleteIds.has(f.id)))
    }
    
    // Apply all pending renames
    if (pendingRenames.size > 0) {
      setUploadedFiles(prev => 
        prev.map(f => {
          const newName = pendingRenames.get(f.id)
          return newName ? { ...f, name: newName } : f
        })
      )
    }
    
    // Clear pending changes
    setPendingDeleteIds(new Set())
    setPendingRenames(new Map())
    
    // Go back to select mode
    setUploadMode('select')
  }

  const handleDiscardChanges = () => {
    // Discard all pending changes
    setPendingDeleteIds(new Set())
    setPendingRenames(new Map())
    
    // Go back to select mode
    setUploadMode('select')
  }

  const toggleDropdown = (e: React.MouseEvent, fileId: string) => {
    e.stopPropagation()
    setActiveDropdown(activeDropdown === fileId ? null : fileId)
  }

  if (!isOpen) return null

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ 
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(6px)',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      <div
        className="rounded-lg max-h-[90vh] overflow-hidden flex flex-col"
        style={{
          backgroundColor: '#151519',
          boxShadow: '0px 25px 50px -12px rgba(0, 0, 0, 0.25)',
          width: uploadMode === 'browse' ? '1119px' : '672px',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{
            borderBottom: uploadMode === 'browse' ? 'none' : '1px solid rgba(255, 255, 255, 0.05)',
          }}
        >
          <div className="flex flex-col">
            <h2 
              className="text-lg font-medium"
              style={{ 
                color: '#FFF',
                letterSpacing: '-0.44px',
              }}
            >
              {uploadMode === 'browse' ? 'Файлы' : 'Загрузка результата'}
            </h2>
            {uploadMode !== 'browse' && (
              <p 
                className="text-sm"
                style={{ color: '#71717a' }}
              >
                {competition.title} ({submissionsCount} из {maxAttempts} попыток)
              </p>
            )}
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-lg transition-opacity hover:opacity-70"
            aria-label="Close"
          >
            <X className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.5)' }} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Success State */}
          {uploadStatus === 'success' && (
            <div className="text-center py-12 px-6">
              <div 
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: 'rgba(34, 197, 94, 0.2)' }}
              >
                <Check className="w-8 h-8" style={{ color: '#4ADE80' }} />
              </div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: '#4ADE80' }}>
                Решение успешно загружено!
              </h3>
              <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                Ваше решение отправлено на проверку
              </p>
            </div>
          )}

          {/* Error Message */}
          {errorMessage && uploadStatus !== 'success' && (
            <div
              className="mx-6 mt-6 mb-4 p-4 rounded-lg flex items-center gap-3"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
              }}
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" style={{ color: '#EF4444' }} />
              <p className="text-sm" style={{ color: '#EF4444' }}>{errorMessage}</p>
            </div>
          )}

          {/* Browse Files Mode */}
          {uploadStatus !== 'success' && uploadMode === 'browse' && (
            <div className="px-0">
              {/* Table Header */}
              <div 
                className="grid items-center px-6 py-3"
                style={{ 
                  gridTemplateColumns: '1fr 120px 180px 120px 100px',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                }}
              >
                <span className="text-xs font-semibold uppercase" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                  NAME
                </span>
                <span className="text-xs font-semibold uppercase" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                  РАЗМЕР
                </span>
                <span className="text-xs font-semibold uppercase" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                  ЗАГРУЖЕНО
                </span>
                <span className="text-xs font-semibold uppercase" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                  ДАТА
                </span>
                <span className="text-xs font-semibold uppercase text-right" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                  ДЕЙСТВИЯ
                </span>
              </div>

              {/* Table Body */}
              <div className="flex flex-col">
                {/* Loading state */}
                {isLoadingFiles && (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin" style={{ color: '#615FFF' }} />
                    <span className="ml-3 text-sm" style={{ color: '#71717a' }}>Загрузка файлов...</span>
                  </div>
                )}
                
                {/* Empty state */}
                {!isLoadingFiles && uploadedFiles.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12">
                    <FileText className="w-12 h-12 mb-3" style={{ color: '#3f3f46' }} />
                    <p className="text-sm" style={{ color: '#71717a' }}>Нет загруженных файлов</p>
                    <p className="text-xs mt-1" style={{ color: '#52525b' }}>Загрузите свое первое решение</p>
                  </div>
                )}
                
                {!isLoadingFiles && uploadedFiles.map((file) => {
                  const isMarkedForDeletion = pendingDeleteIds.has(file.id)
                  const pendingName = pendingRenames.get(file.id)
                  const displayName = pendingName || file.name
                  
                  return (
                    <div 
                      key={file.id}
                      className="grid items-center px-6 py-4"
                      style={{ 
                        gridTemplateColumns: '1fr 120px 180px 120px 100px',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        opacity: isMarkedForDeletion ? 0.5 : 1,
                        backgroundColor: isMarkedForDeletion ? 'rgba(239, 68, 68, 0.05)' : 'transparent',
                      }}
                    >
                      {/* Name */}
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-8 h-8 rounded flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: getFileTypeColor(file.type) }}
                        >
                          {file.type === 'pptx' ? (
                            <Presentation className="w-4 h-4" style={{ color: getFileTypeIconColor(file.type) }} />
                          ) : file.type === 'zip' ? (
                            <Archive className="w-4 h-4" style={{ color: getFileTypeIconColor(file.type) }} />
                          ) : (
                            <FileText className="w-4 h-4" style={{ color: getFileTypeIconColor(file.type) }} />
                          )}
                        </div>
                        {renamingFileId === file.id ? (
                          <input
                            type="text"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            onBlur={() => handleRenameSubmit(file.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleRenameSubmit(file.id)
                              if (e.key === 'Escape') {
                                setRenamingFileId(null)
                                setRenameValue('')
                              }
                            }}
                            autoFocus
                            className="text-sm font-medium bg-transparent border-b outline-none"
                            style={{ 
                              color: '#FFF',
                              borderColor: '#615FFF',
                            }}
                          />
                        ) : (
                          <span 
                            className="text-sm font-medium" 
                            style={{ 
                              color: isMarkedForDeletion ? 'rgba(255, 255, 255, 0.5)' : '#FFF',
                              textDecoration: isMarkedForDeletion ? 'line-through' : 'none',
                            }}
                          >
                            {displayName}
                            {pendingName && !isMarkedForDeletion && (
                              <span className="ml-2 text-xs" style={{ color: '#615FFF' }}>
                                (изменено)
                              </span>
                            )}
                          </span>
                        )}
                      </div>

                      {/* Size */}
                      <span 
                        className="text-sm" 
                        style={{ 
                          color: 'rgba(255, 255, 255, 0.72)',
                          textDecoration: isMarkedForDeletion ? 'line-through' : 'none',
                        }}
                      >
                        {file.size}
                      </span>

                      {/* Uploaded By */}
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: 'rgba(0, 0, 0, 0.48)' }}
                        >
                          <span className="text-[10px]" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                            {file.uploadedByInitial}
                          </span>
                        </div>
                        <span 
                          className="text-sm" 
                          style={{ 
                            color: 'rgba(255, 255, 255, 0.72)',
                            textDecoration: isMarkedForDeletion ? 'line-through' : 'none',
                          }}
                        >
                          {file.uploadedBy}
                        </span>
                      </div>

                      {/* Date */}
                      <span 
                        className="text-sm" 
                        style={{ 
                          color: 'rgba(255, 255, 255, 0.72)',
                          textDecoration: isMarkedForDeletion ? 'line-through' : 'none',
                        }}
                      >
                        {file.date}
                      </span>

                      {/* Actions */}
                      <div className="flex justify-end relative">
                        {isMarkedForDeletion ? (
                          <button 
                            onClick={() => handleUndoDelete(file.id)}
                            className="px-3 py-1.5 text-xs font-medium rounded transition-opacity hover:opacity-80"
                            style={{ 
                              backgroundColor: 'rgba(239, 68, 68, 0.2)',
                              color: '#EF4444',
                            }}
                          >
                            Отменить
                          </button>
                        ) : (
                          <>
                            <button 
                              onClick={(e) => toggleDropdown(e, file.id)}
                              className="p-2 rounded-lg transition-opacity hover:opacity-70"
                            >
                              <MoreHorizontal className="w-4 h-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                            </button>

                            {activeDropdown === file.id && (
                              <div 
                                className="absolute right-0 top-full mt-1 py-1 rounded-lg z-10 min-w-[160px]"
                                style={{ 
                                  backgroundColor: '#28282e',
                                  border: '1px solid rgba(255, 255, 255, 0.1)',
                                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                                }}
                              >
                                <button
                                  onClick={() => handleFileAction(file.id, 'download')}
                                  className="w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors hover:bg-white/5"
                                  style={{ color: '#FFF' }}
                                >
                                  <Download className="w-4 h-4" />
                                  Скачать
                                </button>
                                <button
                                  onClick={() => handleFileAction(file.id, 'rename')}
                                  className="w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors hover:bg-white/5"
                                  style={{ color: '#FFF' }}
                                >
                                  <Pencil className="w-4 h-4" />
                                  Переименовать
                                </button>
                                <button
                                  onClick={() => handleFileAction(file.id, 'delete')}
                                  className="w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors hover:bg-white/5"
                                  style={{ color: '#EF4444' }}
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {uploadStatus !== 'success' && uploadMode === 'select' && (
            <div className="px-6 pt-6 pb-0">
              {/* Integrations Grid */}
              <div className="flex flex-col gap-4 mb-6">
                {/* Row 1 */}
                <div className="flex gap-4">
                  {integrations.slice(0, 2).map((integration) => (
                    <button
                      key={integration.id}
                      onClick={() => handleIntegrationClick(integration)}
                      className="flex-1 flex items-center gap-4 p-4 rounded-[14px] transition-all hover:opacity-80"
                      style={{ backgroundColor: '#28282e' }}
                    >
                      <div 
                        className="w-12 h-12 rounded-[10px] flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: '#FFF' }}
                      >
                        <Image
                          src={integration.icon}
                          alt={integration.name}
                          width={28}
                          height={28}
                          className="object-contain"
                        />
                      </div>
                      <div className="flex flex-col items-start">
                        <span 
                          className="text-sm font-semibold"
                          style={{ color: '#FFF' }}
                        >
                          {integration.name}
                        </span>
                        <span 
                          className="text-xs"
                          style={{ color: '#71717a' }}
                        >
                          {integration.description}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
                {/* Row 2 */}
                <div className="flex gap-4">
                  {integrations.slice(2, 4).map((integration) => (
                    <button
                      key={integration.id}
                      onClick={() => handleIntegrationClick(integration)}
                      className="flex-1 flex items-center gap-4 p-4 rounded-[14px] transition-all hover:opacity-80"
                      style={{ backgroundColor: '#28282e' }}
                    >
                      <div 
                        className="w-12 h-12 rounded-[10px] flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: '#FFF' }}
                      >
                        <Image
                          src={integration.icon}
                          alt={integration.name}
                          width={28}
                          height={28}
                          className="object-contain"
                        />
                      </div>
                      <div className="flex flex-col items-start">
                        <span 
                          className="text-sm font-semibold"
                          style={{ color: '#FFF' }}
                        >
                          {integration.name}
                        </span>
                        <span 
                          className="text-xs"
                          style={{ color: '#71717a' }}
                        >
                          {integration.description}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
                {/* Row 3 */}
                <div className="flex gap-4">
                  {integrations.slice(4, 6).map((integration) => (
                    <button
                      key={integration.id}
                      onClick={() => handleIntegrationClick(integration)}
                      className="flex-1 flex items-center gap-4 p-4 rounded-[14px] transition-all hover:opacity-80"
                      style={{ backgroundColor: '#28282e' }}
                    >
                      <div 
                        className="w-12 h-12 rounded-[10px] flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: '#FFF' }}
                      >
                        <Image
                          src={integration.icon}
                          alt={integration.name}
                          width={28}
                          height={28}
                          className="object-contain"
                        />
                      </div>
                      <div className="flex flex-col items-start">
                        <span 
                          className="text-sm font-semibold"
                          style={{ color: '#FFF' }}
                        >
                          {integration.name}
                        </span>
                        <span 
                          className="text-xs"
                          style={{ color: '#71717a' }}
                        >
                          {integration.description}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Regular Upload Section */}
              <div 
                className="pt-6 pb-6"
                style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}
              >
                <h3 
                  className="text-sm font-medium mb-4"
                  style={{ color: '#FFF' }}
                >
                  Обычная загрузка
                </h3>
                <div className="flex gap-4">
                  {/* Files Upload */}
                  <button
                    onClick={handleFilesClick}
                    className="flex-1 flex items-center gap-3 p-4 rounded-[14px] transition-all hover:opacity-80"
                    style={{ backgroundColor: '#28282e' }}
                  >
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: 'rgba(97, 95, 255, 0.1)' }}
                    >
                      <FileText className="w-5 h-5" style={{ color: '#615FFF' }} />
                    </div>
                    <div className="flex flex-col items-start">
                      <span 
                        className="text-sm font-medium"
                        style={{ color: '#FFF' }}
                      >
                        Загрузка файлов
                      </span>
                      <span 
                        className="text-xs"
                        style={{ color: '#71717a' }}
                      >
                        PDF, CSV, DOCX
                      </span>
                    </div>
                  </button>

                  {/* Link */}
                  <button
                    onClick={handleLinkClick}
                    className="flex-1 flex items-center gap-3 p-4 rounded-[14px] transition-all hover:opacity-80"
                    style={{ backgroundColor: '#28282e' }}
                  >
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: 'rgba(0, 188, 125, 0.1)' }}
                    >
                      <LinkIcon className="w-5 h-5" style={{ color: '#00BC7D' }} />
                    </div>
                    <div className="flex flex-col items-start">
                      <span 
                        className="text-sm font-medium"
                        style={{ color: '#FFF' }}
                      >
                        Ссылка
                      </span>
                      <span 
                        className="text-xs"
                        style={{ color: '#71717a' }}
                      >
                        Crawl website
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Files Upload Mode */}
          {uploadStatus !== 'success' && uploadMode === 'files' && (
            <div className="space-y-6 px-6 pt-6 pb-6">
              <button
                onClick={handleBack}
                className="text-sm flex items-center gap-2 transition-opacity hover:opacity-70"
                style={{ color: '#71717a' }}
              >
                ← Back
              </button>

              {/* File Drop Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className="border-2 border-dashed rounded-[14px] p-8 text-center transition-colors"
                style={{
                  borderColor: isDragging ? 'rgba(97, 95, 255, 0.5)' : 'rgba(255, 255, 255, 0.1)',
                  backgroundColor: isDragging ? 'rgba(97, 95, 255, 0.1)' : '#28282e',
                }}
              >
                {selectedFile ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-center gap-3">
                      <FileText className="w-8 h-8" style={{ color: '#615FFF' }} />
                      <div className="text-left">
                        <p className="font-medium" style={{ color: '#FFF' }}>{selectedFile.name}</p>
                        <p className="text-sm" style={{ color: '#71717a' }}>
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} МБ
                        </p>
                      </div>
                    </div>
                    <button
                      className="px-3 py-1.5 text-sm font-medium rounded-lg transition-opacity hover:opacity-70"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.12)',
                        color: '#FFF',
                      }}
                      onClick={() => {
                        setSelectedFile(null)
                        if (fileInputRef.current) {
                          fileInputRef.current.value = ''
                        }
                      }}
                    >
                      Delete файл
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Upload className="w-12 h-12 mx-auto" style={{ color: 'rgba(255, 255, 255, 0.3)' }} />
                    <div>
                      <p className="mb-1" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                        Перетащите файл сюда или{' '}
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="font-medium transition-all hover:underline"
                          style={{ color: '#615FFF' }}
                        >
                          выберите на устройстве
                        </button>
                      </p>
                      <p className="text-sm" style={{ color: '#71717a' }}>
                        PDF, CSV, DOCX, .py, .ipynb, .zip (макс. 100 МБ)
                      </p>
                    </div>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".py,.ipynb,.zip,.pdf,.csv,.docx,.ppt,.pptx"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                  Название решения
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Введите название"
                  className="w-full px-4 py-3 rounded-lg transition-all outline-none"
                  style={{
                    backgroundColor: '#28282e',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#FFF',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(97, 95, 255, 0.5)'
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                  }}
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                  Описание (опционально)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Опишите ваше решение..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-lg resize-none transition-all outline-none"
                  style={{
                    backgroundColor: '#28282e',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#FFF',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(97, 95, 255, 0.5)'
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                  }}
                />
              </div>
            </div>
          )}

          {/* Link Mode */}
          {uploadStatus !== 'success' && uploadMode === 'link' && (
            <div className="space-y-6 px-6 pt-6 pb-6">
              <button
                onClick={handleBack}
                className="text-sm flex items-center gap-2 transition-opacity hover:opacity-70"
                style={{ color: '#71717a' }}
              >
                ← Back
              </button>

              {/* Link Input */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                  Ссылка на решение
                </label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://github.com/username/repository"
                  className="w-full px-4 py-3 rounded-lg transition-all outline-none"
                  style={{
                    backgroundColor: '#28282e',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#FFF',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(0, 188, 125, 0.5)'
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                  }}
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                  Описание (опционально)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Опишите ваше решение..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-lg resize-none transition-all outline-none"
                  style={{
                    backgroundColor: '#28282e',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#FFF',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(0, 188, 125, 0.5)'
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {uploadStatus !== 'success' && (
          <div
            className="flex items-center justify-end gap-3 px-6 py-5"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.04)',
            }}
          >
            {uploadMode === 'browse' && (
              <button
                onClick={handleDiscardChanges}
                className="px-4 py-2.5 text-sm font-medium rounded-lg transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.12)',
                  color: '#FFF',
                }}
              >
                {hasUnsavedChanges ? 'Отменить изменения' : 'Back'}
              </button>
            )}

            {uploadMode !== 'browse' && (
              <button
                onClick={handleClose}
                disabled={uploadStatus === 'uploading'}
                className="px-4 py-2.5 text-sm font-medium rounded-lg transition-opacity hover:opacity-80"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.12)',
                  color: '#FFF',
                }}
              >
                Close
              </button>
            )}
            
            {uploadMode === 'select' && (
              <button
                onClick={handleBrowseFiles}
                className="px-4 py-2.5 text-sm font-medium rounded-lg transition-opacity hover:opacity-90"
                style={{
                  background: 'linear-gradient(340deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                  color: '#FFF',
                }}
              >
                Просмотр файлов
              </button>
            )}

            {uploadMode === 'browse' && (
              <button
                onClick={handleSaveChanges}
                disabled={!hasUnsavedChanges}
                className="px-4 py-2.5 text-sm font-medium rounded-lg transition-opacity hover:opacity-90"
                style={{
                  background: 'linear-gradient(340deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                  color: '#FFF',
                  opacity: hasUnsavedChanges ? 1 : 0.5,
                  cursor: hasUnsavedChanges ? 'pointer' : 'not-allowed',
                }}
              >
                Save
              </button>
            )}

            {(uploadMode === 'files' || uploadMode === 'link') && (
              <button
                onClick={handleUpload}
                disabled={
                  uploadStatus === 'uploading' || 
                  (uploadMode === 'files' && (!selectedFile || !title.trim())) ||
                  (uploadMode === 'link' && !linkUrl.trim())
                }
                className="px-4 py-2.5 text-sm font-medium rounded-lg transition-opacity flex items-center gap-2"
                style={{
                  background: 'linear-gradient(340deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                  color: '#FFF',
                  opacity: (
                    uploadStatus === 'uploading' || 
                    (uploadMode === 'files' && (!selectedFile || !title.trim())) ||
                    (uploadMode === 'link' && !linkUrl.trim())
                  ) ? 0.5 : 1,
                  cursor: (
                    uploadStatus === 'uploading' || 
                    (uploadMode === 'files' && (!selectedFile || !title.trim())) ||
                    (uploadMode === 'link' && !linkUrl.trim())
                  ) ? 'not-allowed' : 'pointer',
                }}
              >
                {uploadStatus === 'uploading' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
