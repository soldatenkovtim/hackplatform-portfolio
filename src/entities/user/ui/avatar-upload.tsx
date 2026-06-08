'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import Cropper from 'react-easy-crop'
import type { Area } from 'react-easy-crop'
import { Button } from '@/shared/ui'
import { Upload, X, Check, Loader2, User, Plus } from 'lucide-react'

interface AvatarUploadProps {
  currentAvatar?: string | null
  onSave: (avatarUrl: string) => Promise<void>
  onCancel?: () => void
}

// Функция для создания изображения из blob
function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener('load', () => resolve(image))
    image.addEventListener('error', (error) => reject(error))
    image.src = url
  })
}

// Функция для обрезки изображения
function getCroppedImg(
  imageSrc: string,
  pixelCrop: Area,
  rotation = 0
): Promise<Blob> {
  return new Promise(async (resolve, reject) => {
    try {
      const image = await createImage(imageSrc)
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')

      if (!ctx) {
        reject(new Error('No 2d context'))
        return
      }

      const maxSize = Math.max(image.width, image.height)
      const safeArea = 2 * ((maxSize / 2) * Math.sqrt(2))

      canvas.width = safeArea
      canvas.height = safeArea

      ctx.translate(safeArea / 2, safeArea / 2)
      ctx.rotate((rotation * Math.PI) / 180)
      ctx.translate(-safeArea / 2, -safeArea / 2)

      ctx.drawImage(
        image,
        safeArea / 2 - image.width * 0.5,
        safeArea / 2 - image.height * 0.5
      )

      const data = ctx.getImageData(0, 0, safeArea, safeArea)

      canvas.width = pixelCrop.width
      canvas.height = pixelCrop.height

      ctx.putImageData(
        data,
        Math.round(0 - safeArea / 2 + image.width * 0.5 - pixelCrop.x),
        Math.round(0 - safeArea / 2 + image.height * 0.5 - pixelCrop.y)
      )

      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Canvas is empty'))
          return
        }
        resolve(blob)
      }, 'image/jpeg', 0.9)
    } catch (error) {
      reject(error)
    }
  })
}

export function AvatarUpload({ currentAvatar, onSave, onCancel }: AvatarUploadProps) {
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const onCropComplete = useCallback(
    (croppedArea: Area, croppedAreaPixels: Area) => {
      setCroppedAreaPixels(croppedAreaPixels)
    },
    []
  )

  // Устанавливаем начальную область обрезки при загрузке изображения
  useEffect(() => {
    if (imageSrc) {
      // Вычисляем начальную область обрезки после загрузки изображения
      const image = new Image()
      image.onload = () => {
        const minSize = Math.min(image.width, image.height)
        const x = (image.width - minSize) / 2
        const y = (image.height - minSize) / 2
        setCroppedAreaPixels({
          x,
          y,
          width: minSize,
          height: minSize,
        })
      }
      image.onerror = () => {
        setError('Error при загрузке изображения')
      }
      image.src = imageSrc
    } else {
      // Сбрасываем при удалении изображения
      setCroppedAreaPixels(null)
    }
  }, [imageSrc])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Проверяем тип файла
    if (!file.type.startsWith('image/')) {
      setError('Пожалуйста, выберите изображение')
      return
    }

    // Проверяем размер файла (макс 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Размер файла не должен превышать 5MB')
      return
    }

    setError(null)
    const reader = new FileReader()
    reader.addEventListener('load', () => {
      setImageSrc(reader.result as string)
    })
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if (!imageSrc) {
      setError('Пожалуйста, выберите изображение')
      return
    }

    setIsUploading(true)
    setError(null)

    try {
      // Ждем, пока croppedAreaPixels установится (если еще не установлен)
      let currentCroppedArea = croppedAreaPixels
      if (!currentCroppedArea) {
        // Ждем до 1 секунды для установки croppedAreaPixels
        for (let i = 0; i < 20; i++) {
          await new Promise(resolve => setTimeout(resolve, 50))
          // Проверяем состояние через замыкание
          if (croppedAreaPixels) {
            currentCroppedArea = croppedAreaPixels
            break
          }
        }
        
        if (!currentCroppedArea) {
          // Если все еще не установлен, вычисляем вручную
          const image = await createImage(imageSrc)
          const minSize = Math.min(image.width, image.height)
          const x = (image.width - minSize) / 2
          const y = (image.height - minSize) / 2
          currentCroppedArea = {
            x,
            y,
            width: minSize,
            height: minSize,
          }
          setCroppedAreaPixels(currentCroppedArea)
        }
      }

      // Обрезаем изображение
      const croppedBlob = await getCroppedImg(imageSrc, currentCroppedArea)
      
      // Создаем FormData для загрузки
      const formData = new FormData()
      formData.append('avatar', croppedBlob, 'avatar.jpg')

      // Загружаем на сервер
      const response = await fetch('/api/profile/avatar', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Error при загрузке аватара')
      }

      const data = await response.json()
      
      // Сбрасываем состояние редактора
      setImageSrc(null)
      setCrop({ x: 0, y: 0 })
      setZoom(1)
      setCroppedAreaPixels(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      
      // Сохраняем аватар
      await onSave(data.avatarUrl)
    } catch (error: any) {
      setError(error.message || 'Error при загрузке аватара')
    } finally {
      setIsUploading(false)
    }
  }

  const handleCancel = () => {
    setImageSrc(null)
    setCrop({ x: 0, y: 0 })
    setZoom(1)
    setCroppedAreaPixels(null)
    setError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    if (onCancel) {
      onCancel()
    }
  }

  if (imageSrc) {
    return (
      <div className="space-y-4">
        <div className="relative w-full h-48 sm:h-56 md:h-64 bg-gray-100 rounded-lg overflow-hidden">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
            cropShape="round"
            showGrid={false}
            style={{
              containerStyle: {
                width: '100%',
                height: '100%',
                position: 'relative',
              },
            }}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Масштаб
          </label>
          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full"
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-2">
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={isUploading}
            className="flex-1"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Loading...
              </>
            ) : (
              <>
                <Check className="w-4 h-4 mr-2" />
                Save
              </>
            )}
          </Button>
          <Button
            variant="secondary"
            onClick={handleCancel}
            disabled={isUploading}
          >
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        id="avatar-upload"
      />
      
      {currentAvatar ? (
        // Если фото есть - показываем затемненное фото с плашкой
        <div
          className="relative w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full cursor-pointer group overflow-hidden"
          onClick={() => fileInputRef.current?.click()}
        >
          <img
            src={currentAvatar}
            alt="Текущий аватар"
            className="w-full h-full rounded-full object-cover"
          />
          <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="bg-white bg-opacity-90 px-2 py-1 sm:px-3 sm:py-1.5 rounded-full">
              <span className="text-xs sm:text-sm font-medium text-gray-900">Изменить фото</span>
            </div>
          </div>
        </div>
      ) : (
        // Если фото нет - показываем большой плюс
        <div
          className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-primary hover:bg-gray-50 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <Plus className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-gray-400" />
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
          {error}
        </div>
      )}
    </div>
  )
}
