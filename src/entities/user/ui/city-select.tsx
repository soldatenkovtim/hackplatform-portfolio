'use client'

import { useState, useRef, useEffect } from 'react'
import { russianCities } from '@/shared/lib/russian-cities'
import { Check, ChevronDown } from 'lucide-react'

interface CitySelectProps {
  value?: string | null
  onChange: (value: string | null) => void
  disabled?: boolean
  label?: string
}

export function CitySelect({ value, onChange, disabled, label = 'Местожительство' }: CitySelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredCities, setFilteredCities] = useState(russianCities)
  const containerRef = useRef<HTMLDivElement>(null)

  // Filterация городов по поисковому запросу
  useEffect(() => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      setFilteredCities(
        russianCities.filter(city => 
          city.toLowerCase().includes(query)
        )
      )
    } else {
      setFilteredCities(russianCities)
    }
  }, [searchQuery])

  // Закрытие при клике вне компонента
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setSearchQuery('')
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleSelect = (city: string) => {
    onChange(city)
    setIsOpen(false)
    setSearchQuery('')
  }

  const handleClear = () => {
    onChange(null)
    setSearchQuery('')
  }

  return (
    <div className="relative" ref={containerRef}>
      <label className="block text-sm font-medium mb-2" style={{ color: '#FFF' }}>
        {label}
      </label>
      <div className="relative">
        <input
          type="text"
          value={isOpen ? searchQuery : (value || '')}
          onChange={(e) => {
            setSearchQuery(e.target.value)
            if (!isOpen) {
              setIsOpen(true)
            }
          }}
          placeholder="Начните вводить название города"
          disabled={disabled}
          className="w-full px-4 py-3 pr-10 rounded-lg border transition-all"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#FFF',
          }}
          onFocus={(e) => {
            setIsOpen(true)
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
          }}
        />
        <button
          type="button"
          onClick={() => {
            if (!disabled) {
              setIsOpen(!isOpen)
              if (!isOpen) {
                setSearchQuery('')
              }
            }
          }}
          disabled={disabled}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 transition-colors"
          style={{ color: 'rgba(255, 255, 255, 0.6)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#FFF'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)'
          }}
        >
          <ChevronDown className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {isOpen && (
        <div 
          className="absolute z-50 w-full mt-1 rounded-lg shadow-lg max-h-60 overflow-auto"
          style={{
            backgroundColor: 'rgba(13, 5, 18, 0.95)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
          }}
        >
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="w-full px-4 py-2 text-left text-sm border-b transition-colors"
              style={{
                color: '#EF4444',
                borderColor: 'rgba(255, 255, 255, 0.1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent'
              }}
            >
              Delete город
            </button>
          )}
          {filteredCities.length === 0 ? (
            <div className="px-4 py-2 text-sm" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
              Город не найден
            </div>
          ) : (
            filteredCities.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => handleSelect(city)}
                className="w-full px-4 py-2 text-left text-sm flex items-center justify-between transition-colors"
                style={{
                  color: value === city ? '#FFF' : 'rgba(255, 255, 255, 0.72)',
                  backgroundColor: value === city ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                }}
                onMouseEnter={(e) => {
                  if (value !== city) {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (value !== city) {
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }
                }}
              >
                <span>{city}</span>
                {value === city && <Check className="w-4 h-4" style={{ color: '#FFF' }} />}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
