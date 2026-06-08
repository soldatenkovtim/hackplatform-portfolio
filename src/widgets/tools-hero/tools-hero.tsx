'use client'

import { useState } from 'react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { Tag, ArrowUpDown, X } from 'lucide-react'
import { HeroToolsFilterButton } from '@/widgets/hero-tools-filter-button/hero-tools-filter-button'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

type ToolCategory = 'Trading' | 'Analysis' | 'Data Processing' | 'API' | 'Other'
type ToolType = 'API' | 'Library' | 'Screener' | 'Platform' | 'Other'
type SortOption = 'popularity' | 'date' | 'rating' | 'downloads' | null

const categoryLabels: Record<ToolCategory, string> = {
  Trading: 'Trading',
  Analysis: 'Analysis',
  'Data Processing': 'Data processing',
  API: 'API',
  Other: 'Other',
}

const typeLabels: Record<ToolType, string> = {
  API: 'API',
  Library: 'Library',
  Screener: 'Screener',
  Platform: 'Platform',
  Other: 'Other',
}

const sortOptionLabels: Record<Exclude<SortOption, null>, string> = {
  popularity: 'By popularity',
  date: 'By date',
  rating: 'By rating',
  downloads: 'By downloads',
}

interface ToolsHeroProps {
  onSearch?: (query: string) => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  categoryFilter: ToolCategory | null
  setCategoryFilter: (filter: ToolCategory | null) => void
  typeFilter: ToolType | null
  setTypeFilter: (filter: ToolType | null) => void
  sortBy: SortOption
  setSortBy: (sort: SortOption) => void
  selectedTags: string[]
  setSelectedTags: (tags: string[]) => void
  visibleTags: string[]
  clearFilters: () => void
}

export function ToolsHero({
  onSearch,
  searchQuery,
  setSearchQuery,
  categoryFilter,
  setCategoryFilter,
  typeFilter,
  setTypeFilter,
  sortBy,
  setSortBy,
  selectedTags,
  setSelectedTags,
  visibleTags,
  clearFilters,
}: ToolsHeroProps) {
  const [showFilters, setShowFilters] = useState(false)

  const handleSearch = () => {
    onSearch?.(searchQuery)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag))
    } else {
      setSelectedTags([...selectedTags, tag])
    }
  }

  const hasActiveFilters = selectedTags.length > 0 || categoryFilter !== null || typeFilter !== null || sortBy !== null

  return (
    <section className="tools-hero">
      {/* Background image with opacity */}
      <div className="hero-bg" />

      {/* Content - text block */}
      <div className="text-content">
        <h1 className={`hero-title ${interTight.className}`}>Tools</h1>
        <p className="hero-description">
          Explore a collection of open tools for data analysis
          <br />
          and machine learning
        </p>
      </div>

      {/* Search and filter controls */}
      <div className="search-controls">
        {/* Search row */}
        <div className="search-row">
          <div className="search-input-wrapper">
            <input
              type="text"
              placeholder="Search by name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="search-input"
            />
            <button type="button" onClick={handleSearch} className="search-button">
              Search
            </button>
          </div>

          <HeroToolsFilterButton active={showFilters} onClick={() => setShowFilters(!showFilters)} />
        </div>

        {/* Filter dropdown panel */}
        {showFilters && (
          <div className="filter-panel">
            <div className="filter-panel-header">
              <span className="filter-panel-title">Filters</span>
              <button type="button" onClick={() => setShowFilters(false)} className="filter-close-btn">
                <X size={20} />
              </button>
            </div>

            {/* Категория */}
            <div className="filter-section">
              <label className="filter-label">
                <Tag size={16} />
                CATEGORY
              </label>
              <div className="filter-options">
                {(['Trading', 'Analysis', 'Data Processing', 'API', 'Other'] as const).map((category) => {
                  const isSelected = categoryFilter === category
                  return (
                    <button
                      key={category}
                      onClick={() => setCategoryFilter(categoryFilter === category ? null : category)}
                      className={`filter-chip ${isSelected ? 'selected' : ''}`}
                      type="button"
                    >
                      {categoryLabels[category]}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Тип */}
            <div className="filter-section">
              <label className="filter-label">
                <Tag size={16} />
                TYPE
              </label>
              <div className="filter-options">
                {(['API', 'Library', 'Screener', 'Platform', 'Other'] as const).map((type) => {
                  const isSelected = typeFilter === type
                  return (
                    <button
                      key={type}
                      onClick={() => setTypeFilter(typeFilter === type ? null : type)}
                      className={`filter-chip ${isSelected ? 'selected' : ''}`}
                      type="button"
                    >
                      {typeLabels[type]}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Теги */}
            {visibleTags.length > 0 && (
              <div className="filter-section">
                <label className="filter-label">
                  <Tag size={16} />
                  TAGS
              </label>
                <div className="filter-options">
                  {visibleTags.map((tag) => {
                    const isSelected = selectedTags.includes(tag)
                    return (
                      <button
                        key={tag}
                        onClick={() => handleTagToggle(tag)}
                        className={`filter-chip tag ${isSelected ? 'selected' : ''}`}
                        type="button"
                      >
                        {tag}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Sort */}
            <div className="filter-section">
              <label className="filter-label">
                <ArrowUpDown size={16} />
                SORT BY
              </label>
              <div className="filter-options">
                {(['popularity', 'date', 'rating', 'downloads'] as const).map((option) => {
                  const isSelected = sortBy === option
                  return (
                    <button
                      key={option}
                      onClick={() => setSortBy(sortBy === option ? null : option)}
                      className={`filter-chip ${isSelected ? 'selected' : ''}`}
                      type="button"
                    >
                      {sortOptionLabels[option]}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Кнопки */}
            <div className="filter-actions">
              {hasActiveFilters && (
                <button onClick={clearFilters} className="filter-action-btn clear" type="button">
                  Clear
                </button>
              )}
              <button onClick={() => setShowFilters(false)} className="filter-action-btn apply" type="button">
                Apply
              </button>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .tools-hero {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: flex-start;
          align-self: stretch;
          width: 100%;
          height: auto;
          min-height: 600px;
          padding: 140px 20px 48px 20px;
          gap: 32px;
          background-color: #0d0512;
          overflow: visible;
        }

        .hero-bg {
          position: absolute;
          inset: 0;
          opacity: 0.6;
          background-image: url('/competitions/hero-bg.webp');
          background-size: cover;
          background-position: right bottom;
          background-repeat: no-repeat;
          pointer-events: none;
        }

        .text-content {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          gap: 24px;
          width: 100%;
          max-width: 1130px;
        }

        .hero-title {
          color: #fff;
          font-family: 'Inter Tight', sans-serif;
          font-size: 36px;
          font-style: normal;
          font-weight: 400;
          line-height: 40px;
          letter-spacing: -0.72px;
          margin: 0;
        }

        .hero-description {
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 15px;
          font-style: normal;
          font-weight: 400;
          line-height: 22px;
          letter-spacing: -0.15px;
          margin: 0;
        }

        .search-controls {
          position: relative;
          z-index: 10;
          display: flex;
          flex-direction: column;
          gap: 20px;
          align-items: flex-start;
          width: 100%;
        }

        .search-row {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          align-items: center;
          width: 100%;
        }

        .search-input-wrapper {
          display: flex;
          flex: 1 1 auto;
          min-width: 0;
          width: 100%;
          min-height: 56px;
          padding: 8px 8px 8px 16px;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
          background: rgba(89, 67, 119, 0.26);
          border-radius: 8px;
          transition: background-color 0.2s ease;
          box-sizing: border-box;
        }

        .search-input-wrapper:focus-within {
          background: rgba(89, 67, 119, 0.4);
        }

        .search-input {
          flex: 1;
          width: 100%;
          min-width: 0;
          padding: 8px 0;
          background: transparent;
          border: none;
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.128px;
          outline: none;
        }

        .search-input::placeholder {
          color: rgba(255, 255, 255, 0.45);
        }

        /* Filter panel styles */
        .filter-panel {
          position: absolute;
          top: 76px;
          left: 0;
          width: 100%;
          max-width: 640px;
          padding: 20px;
          background: rgba(13, 5, 18, 0.95);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          z-index: 100;
          animation: slideDown 0.2s ease-out;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .filter-panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .filter-panel-title {
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 600;
        }

        .filter-close-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          background: rgba(255, 255, 255, 0.05);
          border: none;
          border-radius: 8px;
          color: rgba(255, 255, 255, 0.6);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .filter-close-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
        }

        .filter-section {
          margin-bottom: 20px;
        }

        .filter-label {
          display: flex;
          align-items: center;
          gap: 8px;
          color: rgba(255, 255, 255, 0.9);
          font-family: 'Inter', sans-serif;
          font-size: 12px;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 12px;
        }

        .filter-options {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .filter-chip {
          padding: 8px 16px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 400;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .filter-chip:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .filter-chip.selected {
          background: rgba(255, 255, 255, 0.15);
          border-color: rgba(255, 255, 255, 0.3);
          color: #fff;
        }

        .filter-chip.tag {
          background: rgba(128, 31, 219, 0.1);
          border-color: rgba(128, 31, 219, 0.2);
          color: #c084fc;
        }

        .filter-chip.tag:hover {
          background: rgba(128, 31, 219, 0.15);
          border-color: rgba(128, 31, 219, 0.3);
        }

        .filter-chip.tag.selected {
          background: rgba(128, 31, 219, 0.2);
          border-color: rgba(128, 31, 219, 0.4);
        }

        .filter-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .filter-action-btn {
          padding: 10px 20px;
          border-radius: 8px;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .filter-action-btn.clear {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #fff;
        }

        .filter-action-btn.clear:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .filter-action-btn.apply {
          background: #ffc759;
          border: none;
          color: #000;
        }

        .filter-action-btn.apply:hover {
          background: #ffcd6b;
        }

        .search-button {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 40px;
          padding: 0 20px;
          border: none;
          border-radius: 6px;
          background: #fff;
          color: rgba(0, 0, 0, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.16px;
          cursor: pointer;
          transition: background-color 0.2s ease, transform 0.1s ease;
          white-space: nowrap;
        }

        .search-button:hover {
          background: #f2f2f7;
        }

        .search-button:active {
          transform: scale(0.98);
        }

        /* Tablet styles */
        @media (min-width: 640px) {
          .tools-hero {
            padding: 190px 24px 64px 24px;
            min-height: 650px;
            gap: 40px;
          }

          .hero-bg {
            background-position: center right;
          }

          .hero-title {
            font-size: 48px;
            line-height: 52px;
            letter-spacing: -0.96px;
          }

          .hero-description {
            font-size: 16px;
            line-height: 24px;
            letter-spacing: -0.16px;
          }
        }

        /* Desktop styles */
        @media (min-width: 768px) {
          .tools-hero {
            padding: 40px 40px 40px max(40px, (100% - 1130px) / 2);
            min-height: 750px;
            gap: 50px;
          }

          .text-content {
            margin-top: 180px;
          }

          .hero-title {
            font-size: 52px;
            line-height: 56px;
            letter-spacing: -1.04px;
          }

          .hero-description {
            font-size: 17px;
            line-height: 24px;
            letter-spacing: -0.17px;
          }

          .search-controls {
            width: auto;
          }

          .search-row {
            flex-wrap: nowrap;
            gap: 20px;
          }

          .search-input-wrapper {
            width: 416px;
          }

          .filter-button {
            width: auto;
            padding: 8px 16px;
          }
        }

        /* Large desktop styles */
        @media (min-width: 1024px) {
          .tools-hero {
            height: 852px;
            min-height: 852px;
            padding: 246px 40px 422px max(40px, (100% - 1130px) / 2);
            gap: 50px;
          }

          .text-content {
            margin-top: 0;
          }

          .hero-title {
            font-size: 62px;
            line-height: 64px;
            letter-spacing: -1.24px;
          }
        }
      `}</style>
    </section>
  )
}
