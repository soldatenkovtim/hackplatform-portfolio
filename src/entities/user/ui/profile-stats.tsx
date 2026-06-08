'use client'

import { Card, Badge } from '@/shared/ui'
import { Globe, Lock } from 'lucide-react'

interface ProfileStatsProps {
  stats: {
    competitionsParticipated: number
    competitionsWon: number
    totalScore: number
    solutionsSubmitted: number
  }
  isOwnProfile: boolean
  isVisible: boolean
  visibilitySetting: boolean
  onToggleVisibility: () => void
}

export function ProfileStats({
  stats,
  isOwnProfile,
  isVisible,
  visibilitySetting,
  onToggleVisibility,
}: ProfileStatsProps) {
  if (!isVisible) return null

  return (
    <Card className="relative">
      {isOwnProfile && (
        <div className="absolute top-4 right-4">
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
        </div>
      )}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="font-semibold text-gray-900">Статистика</h3>
          {isOwnProfile && (
            <Badge variant={visibilitySetting ? 'primary' : 'secondary'} className="text-xs">
              {visibilitySetting ? 'Публично' : 'Приватно'}
            </Badge>
          )}
        </div>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Участий:</span>
            <span className="font-semibold">{stats.competitionsParticipated}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Побед:</span>
            <span className="font-semibold text-green-600">{stats.competitionsWon}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Решений:</span>
            <span className="font-semibold">{stats.solutionsSubmitted}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Общий счёт:</span>
            <span className="font-semibold text-primary">{stats.totalScore}</span>
          </div>
        </div>
      </div>
    </Card>
  )
}
