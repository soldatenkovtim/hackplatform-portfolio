'use client'

import { Card, Button, Badge } from '@/shared/ui'
import { Edit, Ban, Unlock, Globe, Lock, Calendar, Clock, User } from 'lucide-react'
import { formatJoinDate, formatRelativeTime } from '@/shared/lib/utils'
import { ProfileEditForm } from './profile-edit-form'

// Проверка онлайн-статуса (онлайн если активность < 5 минут назад)
function isUserOnline(lastSeenAt?: string): boolean {
  if (!lastSeenAt) return false
  const lastSeen = new Date(lastSeenAt)
  const now = new Date()
  const diffMinutes = (now.getTime() - lastSeen.getTime()) / (1000 * 60)
  return diffMinutes < 5
}

interface UserProfile {
  id: string
  name: string
  username?: string
  email: string
  avatar?: string | null
  position?: string | null
  company?: string | null
  city?: string | null
  bio?: string | null
  createdAt: string
  lastSeenAt?: string
  karma?: number
  isBlocked?: boolean
}

interface ProfileHeaderProps {
  profile: UserProfile
  isOwnProfile: boolean
  isAdmin: boolean
  isEditing: boolean
  onEdit: () => void
  onBlock: () => void
  onUnblock: () => void
  onSave: (data: { name: string; username?: string; avatar?: string | null; position?: string | null; company?: string | null; city?: string | null }) => Promise<void>
  onCancel: () => void
  onAvatarChange: (avatarUrl: string | null) => Promise<void>
}

export function ProfileHeader({
  profile,
  isOwnProfile,
  isAdmin,
  isEditing,
  onEdit,
  onBlock,
  onUnblock,
  onSave,
  onCancel,
  onAvatarChange,
}: ProfileHeaderProps) {
  const displaySubtitle = profile.username ? `@${profile.username}` : null

  return (
    <Card className="mb-8 relative">
      {!isEditing ? (
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 p-6">
          {/* Кнопки действий в правом верхнем углу */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            {isOwnProfile && (
              <Button variant="ghost" size="sm" onClick={onEdit}>
                <Edit className="w-4 h-4" />
              </Button>
            )}
            {isAdmin && !isOwnProfile && (
              <>
                {profile.isBlocked ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onUnblock}
                    className="text-green-600 hover:text-green-700 hover:bg-green-50"
                    title="Разблокировать пользователя"
                  >
                    <Unlock className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onBlock}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    title="Заблокировать пользователя"
                  >
                    <Ban className="w-4 h-4" />
                  </Button>
                )}
              </>
            )}
          </div>

          {/* Аватар */}
          <div className="flex-shrink-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 bg-primary rounded-full flex items-center justify-center overflow-hidden">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <User className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 text-white" />
              )}
            </div>
          </div>

          {/* Информация о профиле */}
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-2">{profile.name}</h2>
            {displaySubtitle && (
              <p className="text-primary font-medium text-lg mb-2">@{profile.username}</p>
            )}
            {(profile.position || profile.company) && (
              <div className="mb-3 text-gray-700 text-base">
                {profile.position && <span className="font-medium">{profile.position}</span>}
                {profile.position && profile.company && <span className="mx-2">в</span>}
                {profile.company && <span>{profile.company}</span>}
              </div>
            )}
            {profile.city && (
              <div className="mb-3 text-gray-600 text-sm">📍 {profile.city}</div>
            )}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-gray-600 mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{formatJoinDate(profile.createdAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                {isUserOnline(profile.lastSeenAt) ? (
                  <>
                    <span 
                      className="w-2 h-2 rounded-full" 
                      style={{ backgroundColor: '#10b981' }}
                    />
                    <span style={{ color: '#10b981' }}>В сети</span>
                  </>
                ) : profile.lastSeenAt ? (
                  <>
                    <Clock className="w-4 h-4" />
                    <span>Последний раз в сети: {formatRelativeTime(profile.lastSeenAt)}</span>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6">
          <ProfileEditForm
            initialName={profile.name}
            initialUsername={profile.username}
            initialAvatar={profile.avatar}
            initialPosition={profile.position}
            initialCompany={profile.company}
            initialCity={profile.city}
            onSave={onSave}
            onCancel={onCancel}
            onAvatarChange={onAvatarChange}
          />
        </div>
      )}
    </Card>
  )
}
