'use client'

import { useState } from 'react'
import { Card, Button, Badge } from '@/shared/ui'
import { Edit, Globe, Lock, Save, X, Loader2 } from 'lucide-react'

interface ProfileBioProps {
  bio: string | null
  isOwnProfile: boolean
  isVisible: boolean
  visibilitySetting: boolean
  onToggleVisibility: () => void
  onSave: (bio: string) => Promise<void>
}

export function ProfileBio({
  bio,
  isOwnProfile,
  isVisible,
  visibilitySetting,
  onToggleVisibility,
  onSave,
}: ProfileBioProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editingBio, setEditingBio] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  if (!isVisible) return null

  const handleStartEditing = () => {
    setEditingBio(bio || '')
    setIsEditing(true)
  }

  const handleCancel = () => {
    setEditingBio('')
    setIsEditing(false)
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSave(editingBio.trim() || '')
      setIsEditing(false)
    } catch (error: any) {
      alert(error.message || 'Error при сохранении био')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card className="mb-8 relative">
      {!isEditing ? (
        <>
          {isOwnProfile && (
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <button
                onClick={onToggleVisibility}
                className="p-1.5 rounded hover:bg-gray-100 transition-colors"
                title={visibilitySetting ? 'Сделать приватным' : 'Сделать публичным'}
              >
                {visibilitySetting ? (
                  <Globe className="w-4 h-4 text-primary" />
                ) : (
                  <Lock className="w-4 h-4 text-gray-500" />
                )}
              </button>
              <Button variant="ghost" size="sm" onClick={handleStartEditing}>
                <Edit className="w-4 h-4" />
              </Button>
            </div>
          )}
          <div className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-xl font-semibold text-gray-900">О себе</h3>
              {isOwnProfile && (
                <Badge variant={visibilitySetting ? 'primary' : 'secondary'} className="text-xs">
                  {visibilitySetting ? 'Публично' : 'Приватно'}
                </Badge>
              )}
            </div>
            {bio ? (
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{bio}</p>
            ) : (
              <p className="text-gray-500 italic">
                Этот пользователь пока ничего не написал о себе... Как говорят, счастье любит тишину?
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">О себе</h3>
          <textarea
            value={editingBio}
            onChange={(e) => setEditingBio(e.target.value)}
            placeholder="Расскажите о себе..."
            rows={5}
            disabled={isSaving}
            className="input w-full resize-none mb-4"
          />
          <p className="text-xs text-gray-500 mb-4">
            Поделитесь информацией о себе, своих интересах и опыте
          </p>
          <div className="flex gap-2">
            <Button variant="primary" onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Сохранение...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </>
              )}
            </Button>
            <Button variant="secondary" onClick={handleCancel} disabled={isSaving}>
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}
