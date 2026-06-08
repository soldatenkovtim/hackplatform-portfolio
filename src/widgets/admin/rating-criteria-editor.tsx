'use client'

import { Plus, Trash2 } from 'lucide-react'
import type { CompetitionRatingCriterion } from '@/entities/competition/types'
import {
  RATING_CRITERIA_MAX,
  RATING_CRITERION_PRESETS,
  type RatingCriterionPresetKey,
} from '@/entities/competition/lib/rating-criteria'

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

const PRESET_OPTIONS = Object.entries(RATING_CRITERION_PRESETS) as [
  RatingCriterionPresetKey,
  (typeof RATING_CRITERION_PRESETS)[RatingCriterionPresetKey],
][]

interface RatingCriteriaEditorProps {
  criteria: CompetitionRatingCriterion[]
  onChange: (criteria: CompetitionRatingCriterion[]) => void
  dark?: boolean
}

export function RatingCriteriaEditor({
  criteria,
  onChange,
  dark = false,
}: RatingCriteriaEditorProps) {
  const labelStyle = dark ? { color: 'rgba(255,255,255,0.72)' as const } : undefined
  const hintStyle = dark ? { color: 'rgba(255,255,255,0.5)' as const } : { color: '#6b7280' as const }
  const cardStyle = dark
    ? { backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }
    : { border: '1px solid #e5e7eb' }

  const usedPresetKeys = new Set(
    criteria.map((c) => c.presetKey).filter(Boolean) as RatingCriterionPresetKey[],
  )

  const addPreset = (presetKey: RatingCriterionPresetKey) => {
    if (criteria.length >= RATING_CRITERIA_MAX) return
    if (usedPresetKeys.has(presetKey)) return
    const preset = RATING_CRITERION_PRESETS[presetKey]
    onChange([
      ...criteria,
      {
        id: presetKey,
        presetKey,
        label: preset.label,
        leftLabel: preset.leftLabel,
        rightLabel: preset.rightLabel,
      },
    ])
  }

  const addCustom = () => {
    if (criteria.length >= RATING_CRITERIA_MAX) return
    onChange([
      ...criteria,
      {
        id: newId('rating'),
        label: 'New rating item',
        leftLabel: 'Poor',
        rightLabel: 'Excellent',
      },
    ])
  }

  const updateCriterion = (id: string, patch: Partial<CompetitionRatingCriterion>) => {
    onChange(criteria.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  }

  const removeCriterion = (id: string) => {
    onChange(criteria.filter((c) => c.id !== id))
  }

  const atLimit = criteria.length >= RATING_CRITERIA_MAX

  return (
    <div className="space-y-4">
      <p className="text-sm" style={hintStyle}>
        Participants rate the competition on these items (desktop — 1–10 scale, mobile —
        1–5). The &quot;Your comment&quot; field in the rating form is always available and does not count toward the limit.
        Maximum — {RATING_CRITERIA_MAX} items.
      </p>

      {criteria.map((criterion, index) => (
        <div key={criterion.id} className="rounded-lg p-4 space-y-3" style={cardStyle}>
          <div className="flex items-start justify-between gap-2">
            <span className="text-sm font-medium" style={labelStyle}>
              Item {index + 1}
              {criterion.presetKey ? (
                <span className="ml-2 text-xs font-normal text-violet-400">template</span>
              ) : (
                <span className="ml-2 text-xs font-normal text-zinc-500">custom</span>
              )}
            </span>
            <button
              type="button"
              onClick={() => removeCriterion(criterion.id)}
              className="p-1.5 rounded-md text-red-400 hover:bg-red-500/10"
              aria-label="Delete item"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" style={labelStyle}>
              Title
            </label>
            <input
              type="text"
              value={criterion.label}
              onChange={(e) => updateCriterion(criterion.id, { label: e.target.value })}
              className="input w-full"
              placeholder="e.g. Championship rating"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1" style={labelStyle}>
                Left label
              </label>
              <input
                type="text"
                value={criterion.leftLabel ?? ''}
                onChange={(e) => updateCriterion(criterion.id, { leftLabel: e.target.value })}
                className="input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={labelStyle}>
                Right label
              </label>
              <input
                type="text"
                value={criterion.rightLabel ?? ''}
                onChange={(e) => updateCriterion(criterion.id, { rightLabel: e.target.value })}
                className="input w-full"
              />
            </div>
          </div>
        </div>
      ))}

      {atLimit ? (
        <p className="text-sm text-amber-400/90">
          Limit reached: no more than {RATING_CRITERIA_MAX} rating items.
        </p>
      ) : null}

      <div className="space-y-2">
        <p className="text-sm font-medium" style={labelStyle}>
          Add from templates
        </p>
        <div className="flex flex-wrap gap-2">
          {PRESET_OPTIONS.map(([key, preset]) => {
            const disabled = atLimit || usedPresetKeys.has(key)
            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={() => addPreset(key)}
                className="rounded-md border border-violet-500/40 px-3 py-1.5 text-xs text-violet-300 hover:bg-violet-500/10 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                + {preset.label}
              </button>
            )
          })}
        </div>
      </div>

      <button
        type="button"
        disabled={atLimit}
        onClick={addCustom}
        className="inline-flex items-center gap-2 text-sm font-medium text-violet-400 hover:text-violet-300 disabled:opacity-40"
      >
        <Plus className="w-4 h-4" />
        Add custom item
      </button>
    </div>
  )
}
