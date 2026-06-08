'use client'

import { CompetitionTheme, CompetitionLevel } from '@/entities/competition'
import { Filter } from 'lucide-react'
import { useState } from 'react'

interface CompetitionFiltersProps {
  search: string
  onFilterChange: (filters: {
    search: string
    theme?: CompetitionTheme
    level?: CompetitionLevel
  }) => void
}

export function CompetitionFilters({ search, onFilterChange }: CompetitionFiltersProps) {
  const [theme, setTheme] = useState<CompetitionTheme | undefined>()
  const [level, setLevel] = useState<CompetitionLevel | undefined>()

  const handleThemeChange = (value: CompetitionTheme | undefined) => {
    setTheme(value)
    onFilterChange({ search, theme: value, level })
  }

  const handleLevelChange = (value: CompetitionLevel | undefined) => {
    setLevel(value)
    onFilterChange({ search, theme, level: value })
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-soft mb-8">
      <div className="flex items-center gap-4 mb-6">
        <Filter className="w-5 h-5 text-gray-600" />
        <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Theme
            </label>
            <select
              value={theme || ''}
              onChange={(e) =>
                handleThemeChange(
                  e.target.value ? (e.target.value as CompetitionTheme) : undefined
                )
              }
              className="input"
            >
              <option value="">All themes</option>
              <option value="Data">Data</option>
              <option value="AI">AI</option>
              <option value="ML">ML</option>
              <option value="Python">Python</option>
              <option value="Analytics">Analytics</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Difficulty level
            </label>
            <select
              value={level || ''}
              onChange={(e) =>
                handleLevelChange(
                  e.target.value ? (e.target.value as CompetitionLevel) : undefined
                )
              }
              className="input"
            >
              <option value="">All levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}
