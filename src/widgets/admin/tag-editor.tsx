'use client'

import { useState } from 'react'
import { ADMIN_POPULAR_TAGS } from '@/shared/lib/admin-popular-tags'

export interface AdminTagEditorProps {
  tags: string[]
  onChange: (tags: string[]) => void
  label?: string
  dark?: boolean
  placeholder?: string
  /** Дополнительные теги к списку (например, теги датасетов) */
  extraPopularTags?: string[]
}

/**
 * Выбор тегов как фильтры: один список кнопок, клик переключает выбран/не выбран.
 * Выбранные подсвечены. Без перетаскивания и отдельных «чипов».
 */
export function AdminTagEditor({
  tags,
  onChange,
  label = 'Tags',
  dark = true,
  placeholder = 'Add custom tag',
  extraPopularTags = [],
}: AdminTagEditorProps) {
  const [customInput, setCustomInput] = useState('')

  // Все теги для отображения: популярные + доп. + свои, которых нет в популярных
  const allTags = [
    ...new Set([
      ...ADMIN_POPULAR_TAGS,
      ...extraPopularTags,
      ...tags.filter((t) => !ADMIN_POPULAR_TAGS.includes(t) && !extraPopularTags.includes(t)),
    ]),
  ].sort()

  const toggleTag = (tag: string) => {
    const next = tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag]
    onChange(next)
  }

  const handleTagClick = (tag: string, e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.stopPropagation()
    const scrollY = window.scrollY
    const scrollX = window.scrollX
    toggleTag(tag)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.scrollTo(scrollX, scrollY)
      })
    })
  }

  const addCustomTag = () => {
    const v = customInput.trim()
    if (v && !tags.includes(v)) {
      onChange([...tags, v])
      setCustomInput('')
    }
  }

  const labelStyle = dark ? { color: 'rgba(255, 255, 255, 0.9)' as const } : undefined
  const hintStyle = dark ? { color: 'rgba(255, 255, 255, 0.5)' } : { color: '#6b7280' }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium mb-1" style={labelStyle}>
        {label}
      </label>
      <p className="text-xs mb-2" style={hintStyle}>
        Click a tag to select or deselect it
      </p>
      <div className="flex flex-wrap gap-1.5">
        {allTags.map((tag) => {
          const isSelected = tags.includes(tag)
          return (
            <button
              key={tag}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => handleTagClick(tag, e)}
              className="px-3 py-1.5 text-sm font-normal rounded-md border transition-colors"
              style={{
                backgroundColor: isSelected
                  ? dark ? 'rgba(168, 85, 247, 0.25)' : 'rgba(124, 58, 237, 0.15)'
                  : dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
                color: dark ? '#FFF' : '#111',
                borderColor: isSelected
                  ? dark ? 'rgba(168, 85, 247, 0.5)' : 'rgba(124, 58, 237, 0.4)'
                  : dark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.1)',
              }}
            >
              {tag}
            </button>
          )
        })}
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <input
          type="text"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addCustomTag()
            }
          }}
          placeholder={placeholder}
          className="px-3 py-1.5 rounded-md text-sm border outline-none w-40 min-w-[8rem]"
          style={
            dark
              ? { backgroundColor: 'rgba(255, 255, 255, 0.05)', borderColor: 'rgba(255, 255, 255, 0.2)', color: '#FFF' }
              : { backgroundColor: '#fff', borderColor: '#d1d5db', color: '#111' }
          }
        />
        <button
          type="button"
          onClick={addCustomTag}
          disabled={!customInput.trim()}
          className="px-3 py-1.5 text-sm rounded-md border transition-opacity disabled:opacity-40"
          style={
            dark
              ? { backgroundColor: 'rgba(255, 255, 255, 0.08)', color: '#FFF', borderColor: 'rgba(255, 255, 255, 0.2)' }
              : { backgroundColor: '#f3f4f6', color: '#374151', borderColor: '#e5e7eb' }
          }
        >
          Add
        </button>
      </div>
    </div>
  )
}
