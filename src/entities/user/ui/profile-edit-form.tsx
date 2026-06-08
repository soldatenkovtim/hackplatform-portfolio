'use client'

import { useState, useEffect } from 'react'
import { getProfanityRejectionReason } from '@/shared/lib/profanity-filter'
import { AvatarUpload } from './avatar-upload'
import { CitySelect } from './city-select'
import { Save, X, Check, Loader2 } from 'lucide-react'

interface ProfileEditFormProps {
  initialName: string
  initialUsername?: string
  initialAvatar?: string | null
  initialPosition?: string | null
  initialCompany?: string | null
  initialCity?: string | null
  onSave: (data: { name: string; username?: string; avatar?: string | null; position?: string | null; company?: string | null; city?: string | null }) => Promise<void>
  onCancel: () => void
  onAvatarChange?: (avatarUrl: string | null) => Promise<void>
}

export function ProfileEditForm({ initialName, initialUsername, initialAvatar, initialPosition, initialCompany, initialCity, onSave, onCancel, onAvatarChange }: ProfileEditFormProps) {
  const [name, setName] = useState(initialName)
  const [username, setUsername] = useState(initialUsername || '')
  const [avatar, setAvatar] = useState<string | null>(initialAvatar || null)
  const [position, setPosition] = useState(initialPosition || '')
  const [company, setCompany] = useState(initialCompany || '')
  const [city, setCity] = useState<string | null>(initialCity || null)
  const [isCheckingUsername, setIsCheckingUsername] = useState(false)
  const [usernameError, setUsernameError] = useState<string | null>(null)
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // Проверка username при изменении
  useEffect(() => {
    if (!username) {
      setUsernameError(null)
      setUsernameAvailable(null)
      return
    }

    // Валидация формата
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      setUsernameError('Username должен содержать только буквы, цифры и подчеркивания, от 3 до 20 символов')
      setUsernameAvailable(false)
      return
    }

    const profanityError = getProfanityRejectionReason(username, 'username')
    if (profanityError) {
      setUsernameError(profanityError)
      setUsernameAvailable(false)
      return
    }

    // Проверка на сервере
    const checkUsername = async () => {
      setIsCheckingUsername(true)
      setUsernameError(null)
      
      try {
        const response = await fetch(`/api/profile/check-username?username=${encodeURIComponent(username)}`)
        const data = await response.json()
        
        if (data.available) {
          setUsernameAvailable(true)
          setUsernameError(null)
        } else {
          setUsernameAvailable(false)
          setUsernameError(data.error || 'Этот username уже занят')
        }
      } catch (error) {
        setUsernameError('Error при проверке username')
        setUsernameAvailable(false)
      } finally {
        setIsCheckingUsername(false)
      }
    }

    const timeoutId = setTimeout(checkUsername, 500) // Debounce
    return () => clearTimeout(timeoutId)
  }, [username])

  const handleSave = async () => {
    setSaveError(null)
    
    if (!name.trim()) {
      setSaveError('Имя не может быть пустым')
      return
    }

    const nameProfanity = getProfanityRejectionReason(name, 'name')
    if (nameProfanity) {
      setSaveError(nameProfanity)
      return
    }

    if (username && usernameError) {
      setSaveError('Исправьте ошибки в username')
      return
    }

    setIsSaving(true)
    try {
      await onSave({
        name: name.trim(),
        username: username.trim() || undefined,
        avatar: avatar !== initialAvatar ? avatar : undefined,
        position: position.trim() || null,
        company: company.trim() || null,
        city: city,
      })
    } catch (error: any) {
      setSaveError(error.message || 'Error при сохранении')
    } finally {
      setIsSaving(false)
    }
  }

  const handleAvatarSave = async (avatarUrl: string) => {
    setAvatar(avatarUrl)
    // Автоматически обновляем профиль с новым аватаром
    if (onAvatarChange) {
      try {
        await onAvatarChange(avatarUrl)
      } catch (error) {
        console.error('Error updating avatar in profile:', error)
      }
    }
  }

  const handleAvatarDelete = async () => {
    try {
      const response = await fetch('/api/profile/avatar', {
        method: 'DELETE',
      })
      if (response.ok) {
        setAvatar(null)
        // Автоматически обновляем профиль
        if (onAvatarChange) {
          try {
            await onAvatarChange(null)
          } catch (error) {
            console.error('Error updating avatar in profile:', error)
          }
        }
      }
    } catch (error) {
      console.error('Error deleting avatar:', error)
    }
  }

  const hasChanges = name !== initialName || username !== (initialUsername || '') || avatar !== (initialAvatar || null) || position !== (initialPosition || '') || company !== (initialCompany || '') || city !== (initialCity || null)

  return (
    <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
      {/* Аватар слева */}
      <div className="flex-shrink-0">
        <AvatarUpload
          currentAvatar={avatar}
          onSave={handleAvatarSave}
          onCancel={handleAvatarDelete}
        />
      </div>

      {/* Поля редактирования справа */}
      <div className="flex-1 w-full space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
            Имя
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Введите ваше имя"
            disabled={isSaving}
            className="w-full px-4 py-3 rounded-lg border transition-all"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#FFF',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
            }}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
            Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="username (необязательно)"
            disabled={isSaving}
            className="w-full px-4 py-3 rounded-lg border transition-all"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#FFF',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
            }}
          />
          {isCheckingUsername && (
            <p className="mt-1 text-sm flex items-center gap-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
              <Loader2 className="w-3 h-3 animate-spin" />
              Проверка...
            </p>
          )}
          {username && !isCheckingUsername && usernameAvailable !== null && (
            <p className={`mt-1 text-sm flex items-center gap-1 ${
              usernameAvailable ? '' : ''
            }`} style={{ color: usernameAvailable ? '#10B981' : '#EF4444' }}>
              {usernameAvailable ? (
                <>
                  <Check className="w-3 h-3" />
                  Username доступен
                </>
              ) : (
                <>
                  <X className="w-3 h-3" />
                  {usernameError}
                </>
              )}
            </p>
          )}
          {usernameError && (
            <p className="mt-1 text-sm" style={{ color: '#EF4444' }}>{usernameError}</p>
          )}
        </div>

        {/* Должность и Компания в одном блоке */}
        <div>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                Должность
              </label>
              <input
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Нынешняя должность"
                disabled={isSaving}
                className="w-full px-4 py-3 rounded-lg border transition-all"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#FFF',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                }}
              />
            </div>
            <div className="pb-2 font-medium" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
              в
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
                Компания
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Нынешняя компания"
                disabled={isSaving}
                className="w-full px-4 py-3 rounded-lg border transition-all"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#FFF',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                }}
              />
            </div>
          </div>
        </div>

        <div>
          <CitySelect
            value={city}
            onChange={setCity}
            disabled={isSaving}
          />
        </div>

        {saveError && (
          <div 
            className="px-4 py-3 rounded-lg border"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              borderColor: 'rgba(239, 68, 68, 0.3)',
              color: '#EF4444',
            }}
          >
            {saveError}
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || !hasChanges || Boolean(username && usernameError)}
            className="flex-1 px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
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
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Сохранение...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#FFF',
            }}
            onMouseEnter={(e) => {
              if (!e.currentTarget.disabled) {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
            }}
          >
            <X className="w-4 h-4" />
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
