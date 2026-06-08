'use client'

import { Card, Button, Badge } from '@/shared/ui'
import { FileText, Globe, Lock } from 'lucide-react'

interface Solution {
  id: string
  competitionTitle: string
  submittedAt: string
  score: number
  status: string
}

interface ProfileSolutionsProps {
  solutions: Solution[]
  isOwnProfile: boolean
  isVisible: boolean
  visibilitySetting: boolean
  onToggleVisibility: () => void
}

export function ProfileSolutions({
  solutions,
  isOwnProfile,
  isVisible,
  visibilitySetting,
  onToggleVisibility,
}: ProfileSolutionsProps) {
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
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-gray-900">История решений</h2>
            {isOwnProfile && (
              <Badge variant={visibilitySetting ? 'primary' : 'secondary'} className="text-xs">
                {visibilitySetting ? 'Публично' : 'Приватно'}
              </Badge>
            )}
          </div>
          <Button variant="ghost" size="sm">
            Все решения
          </Button>
        </div>
        <div className="space-y-4">
          {solutions.map((solution) => (
            <div
              key={solution.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">{solution.competitionTitle}</h3>
                <p className="text-sm text-gray-600">
                  {new Date(solution.submittedAt).toLocaleString('ru-RU')}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="font-semibold text-primary">{solution.score}</div>
                  <Badge variant="success" className="text-xs">
                    {solution.status}
                  </Badge>
                </div>
                <Button variant="ghost" size="sm">
                  <FileText className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
