'use client'

import { Plus, Trash2, BarChart3, Globe, ArrowRight } from 'lucide-react'
import type { CompetitionRegistrationCriterion } from '@/entities/competition/types'

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

interface RegistrationCriteriaEditorProps {
  criteria: CompetitionRegistrationCriterion[]
  onChange: (criteria: CompetitionRegistrationCriterion[]) => void
  dark?: boolean
}

export function RegistrationCriteriaEditor({
  criteria,
  onChange,
  dark = false,
}: RegistrationCriteriaEditorProps) {
  const labelStyle = dark ? { color: 'rgba(255,255,255,0.72)' as const } : undefined
  const hintStyle = dark ? { color: 'rgba(255,255,255,0.5)' as const } : { color: '#6b7280' as const }
  const cardStyle = dark
    ? { backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }
    : { border: '1px solid #e5e7eb' }
  const flagBoxStyle = dark
    ? { backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '10px 12px' }
    : { backgroundColor: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '10px 12px' }
  const mappingRowStyle = dark
    ? { backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: '6px', padding: '6px 10px' }
    : { backgroundColor: '#f3f4f6', borderRadius: '6px', padding: '6px 10px' }

  const hasMarketFilter = criteria.some((g) => g.isMarketFilter)
  const hasRatingCategory = criteria.some((g) => g.isRatingCategory)

  const addGroup = () => {
    onChange([
      ...criteria,
      {
        id: newId('group'),
        label: 'New criteria group',
        options: [{ id: newId('opt'), label: 'Option 1' }],
      },
    ])
  }

  const updateGroup = (
    groupId: string,
    patch: Partial<CompetitionRegistrationCriterion>,
  ) => {
    onChange(criteria.map((g) => (g.id === groupId ? { ...g, ...patch } : g)))
  }

  const removeGroup = (groupId: string) => {
    onChange(criteria.filter((g) => g.id !== groupId))
  }

  const toggleRatingCategory = (groupId: string, checked: boolean) => {
    if (checked) {
      onChange(
        criteria.map((g) => ({
          ...g,
          isRatingCategory: g.id === groupId ? true : undefined,
        })),
      )
    } else {
      updateGroup(groupId, { isRatingCategory: undefined })
    }
  }

  const toggleMarketFilter = (groupId: string, checked: boolean) => {
    if (checked) {
      onChange(
        criteria.map((g) => ({
          ...g,
          isMarketFilter: g.id === groupId ? true : undefined,
        })),
      )
    } else {
      updateGroup(groupId, { isMarketFilter: undefined })
    }
  }

  const addOption = (groupId: string) => {
    onChange(
      criteria.map((g) =>
        g.id === groupId
          ? { ...g, options: [...g.options, { id: newId('opt'), label: '' }] }
          : g,
      ),
    )
  }

  const updateOption = (
    groupId: string,
    optionId: string,
    label: string,
  ) => {
    onChange(
      criteria.map((g) =>
        g.id === groupId
          ? {
              ...g,
              options: g.options.map((o) =>
                o.id === optionId ? { ...o, label } : o,
              ),
            }
          : g,
      ),
    )
  }

  const updateOptionRatingLabel = (
    groupId: string,
    optionId: string,
    ratingLabel: string,
  ) => {
    onChange(
      criteria.map((g) =>
        g.id === groupId
          ? {
              ...g,
              options: g.options.map((o) =>
                o.id === optionId
                  ? { ...o, ratingLabel: ratingLabel || undefined }
                  : o,
              ),
            }
          : g,
      ),
    )
  }

  const removeOption = (groupId: string, optionId: string) => {
    onChange(
      criteria.map((g) =>
        g.id === groupId
          ? { ...g, options: g.options.filter((o) => o.id !== optionId) }
          : g,
      ),
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-sm" style={hintStyle}>
        Groups and options appear as checkboxes during registration for a trading championship
        (Profit / Loss result type). Each group can be assigned one of these roles:
      </p>
      <ul className="text-sm list-disc ml-5 space-y-1" style={hintStyle}>
        <li><strong style={labelStyle}>Rating category</strong> — tab chips below the search bar in the leaderboard (one group)</li>
        <li><strong style={labelStyle}>Market switcher</strong> — buttons next to the search bar in the leaderboard (one group)</li>
      </ul>

      {!hasMarketFilter && criteria.length > 0 && (
        <p className="text-sm text-amber-400/90" style={{ fontSize: '13px' }}>
          For a P/L competition, you must link one of the groups to the market switcher.
        </p>
      )}

      {criteria.map((group, groupIndex) => (
        <div key={group.id} className="rounded-lg p-4 space-y-3" style={cardStyle}>
          <div className="flex items-start justify-between gap-2">
            <span className="text-sm font-medium" style={labelStyle}>
              Group {groupIndex + 1}
            </span>
            <button
              type="button"
              onClick={() => removeGroup(group.id)}
              className="p-1.5 rounded-md text-red-400 hover:bg-red-500/10"
              aria-label="Delete group"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" style={labelStyle}>
              Group title
            </label>
            <input
              type="text"
              value={group.label}
              onChange={(e) => updateGroup(group.id, { label: e.target.value })}
              className="input w-full"
              placeholder="e.g. Your trading style"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium" style={labelStyle}>
              Options (checkboxes)
            </span>
            {group.options.map((option, optIndex) => (
              <div key={option.id} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={option.label}
                  onChange={(e) => updateOption(group.id, option.id, e.target.value)}
                  className="input flex-1"
                  placeholder={`Option ${optIndex + 1}`}
                />
                <button
                  type="button"
                  onClick={() => removeOption(group.id, option.id)}
                  disabled={group.options.length <= 1}
                  className="p-2 rounded-md text-red-400 hover:bg-red-500/10 disabled:opacity-30"
                  aria-label="Delete option"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addOption(group.id)}
              className="text-sm text-violet-400 hover:text-violet-300"
            >
              + Add option
            </button>
          </div>

          {/* Flags: rating category / market filter */}
          <div className="space-y-3 mt-2" style={flagBoxStyle}>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(group.isRatingCategory)}
                onChange={(e) => toggleRatingCategory(group.id, e.target.checked)}
                className="w-4 h-4 accent-violet-500"
                disabled={hasRatingCategory && !group.isRatingCategory}
              />
              <BarChart3 className="w-4 h-4" style={{ color: dark ? 'rgba(255,255,255,0.5)' : '#6b7280' }} />
              <span
                className="text-sm"
                style={{
                  ...(labelStyle ?? {}),
                  opacity: hasRatingCategory && !group.isRatingCategory ? 0.4 : 1,
                }}
              >
                Rating category
              </span>
              {hasRatingCategory && !group.isRatingCategory && (
                <span className="text-xs" style={hintStyle}>(taken)</span>
              )}
            </label>

            {group.isRatingCategory && (
              <div className="ml-6 space-y-2">
                <p className="text-xs" style={hintStyle}>
                  Options in this group will become tab chips below the search bar
                  in the leaderboard. Specify how they should be labeled:
                </p>
                {group.options.map((option) => (
                  <div key={option.id} className="flex items-center gap-2" style={mappingRowStyle}>
                    <span
                      className="text-sm shrink-0 min-w-0 truncate"
                      style={{ color: dark ? 'rgba(255,255,255,0.55)' : '#6b7280', maxWidth: '160px' }}
                      title={option.label}
                    >
                      {option.label || '(untitled)'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" style={{ color: dark ? 'rgba(255,255,255,0.25)' : '#d1d5db' }} />
                    <input
                      type="text"
                      value={option.ratingLabel ?? ''}
                      onChange={(e) => updateOptionRatingLabel(group.id, option.id, e.target.value)}
                      className="input flex-1 text-sm"
                      placeholder={option.label || 'Leaderboard label'}
                      style={{ minWidth: 0 }}
                    />
                  </div>
                ))}
              </div>
            )}

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(group.isMarketFilter)}
                onChange={(e) => toggleMarketFilter(group.id, e.target.checked)}
                className="w-4 h-4 accent-emerald-500"
                disabled={hasMarketFilter && !group.isMarketFilter}
              />
              <Globe className="w-4 h-4" style={{ color: dark ? 'rgba(255,255,255,0.5)' : '#6b7280' }} />
              <span
                className="text-sm"
                style={{
                  ...(labelStyle ?? {}),
                  opacity: hasMarketFilter && !group.isMarketFilter ? 0.4 : 1,
                }}
              >
                Market switcher
              </span>
              {hasMarketFilter && !group.isMarketFilter && (
                <span className="text-xs" style={hintStyle}>(taken)</span>
              )}
            </label>
            {group.isMarketFilter && (
              <div className="ml-6 space-y-2">
                <p className="text-xs" style={hintStyle}>
                  Options in this group will become switcher buttons next to the search bar
                  in the leaderboard. Specify how they should appear on the chips:
                </p>
                {group.options.map((option) => (
                  <div key={option.id} className="flex items-center gap-2" style={mappingRowStyle}>
                    <span
                      className="text-sm shrink-0 min-w-0 truncate"
                      style={{ color: dark ? 'rgba(255,255,255,0.55)' : '#6b7280', maxWidth: '160px' }}
                      title={option.label}
                    >
                      {option.label || '(untitled)'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" style={{ color: dark ? 'rgba(255,255,255,0.25)' : '#d1d5db' }} />
                    <input
                      type="text"
                      value={option.ratingLabel ?? ''}
                      onChange={(e) => updateOptionRatingLabel(group.id, option.id, e.target.value)}
                      className="input flex-1 text-sm"
                      placeholder={option.label || 'Button label'}
                      style={{ minWidth: 0 }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addGroup}
        className="inline-flex items-center gap-2 text-sm font-medium text-violet-400 hover:text-violet-300"
      >
        <Plus className="w-4 h-4" />
        Add criteria group
      </button>
    </div>
  )
}
