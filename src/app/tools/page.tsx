'use client'

import { useState, useMemo, useEffect, useRef, Suspense, type TransitionEvent } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { DatasetCategory, DatasetFormat, DatasetSize, getAllDatasets } from '@/entities/dataset'
import { getAllCourses, CourseCategory, CourseLevel, CourseLanguage } from '@/entities/course'
import { CourseCard } from '@/entities/course/ui/course-card'
import { getAllTools, ToolCategory, ToolType } from '@/entities/tool'
import { ToolCard } from '@/entities/tool/ui/tool-card'
import { Button, Input, Card } from '@/shared/ui'
import { Search, Filter, Download, User, Star, Building, Tag, ArrowUpDown, BookOpen, Database, GraduationCap, Wrench, Video, X, Clock, CalendarDays, FileText } from 'lucide-react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { formatNumber } from '@/shared/lib/utils'
import { HeroToolsFilterButton } from '@/widgets/hero-tools-filter-button/hero-tools-filter-button'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

type SortOption = 'popularity' | 'date' | 'rating' | 'size'
type CourseSortOption = 'popularity' | 'date' | 'rating' | 'students'
type ToolSortOption = 'popularity' | 'date' | 'rating' | 'downloads'
type TabType = 'datasets' | 'courses' | 'tools' | 'streams'

function DatasetsPageContent() {
  const searchParams = useSearchParams()
  const tabParam = searchParams?.get('tab') as TabType | null
  
  // Устанавливаем активную вкладку of URL параметра или по умолчанию 'datasets'
  const [activeTab, setActiveTab] = useState<TabType>(tabParam && ['datasets', 'courses', 'tools', 'streams'].includes(tabParam) ? tabParam : 'datasets')
  
  // Обновляем вкладку при изменении URL параметра и прокручиваем к контенту
  useEffect(() => {
    if (tabParam && ['datasets', 'courses', 'tools', 'streams'].includes(tabParam)) {
      setActiveTab(tabParam)
      // Прокручиваем к секции с контентом
      setTimeout(() => {
        const contentSection = document.getElementById('tools-content')
        if (contentSection) {
          contentSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 100)
    }
  }, [tabParam])

  // Состояние поиска для Hero
  const [heroSearchQuery, setHeroSearchQuery] = useState('')
  const [showHeroFilters, setShowHeroFilters] = useState(false)
  const [heroFilterPanelMounted, setHeroFilterPanelMounted] = useState(false)
  const [heroFilterPanelOpen, setHeroFilterPanelOpen] = useState(false)
  const showHeroFiltersRef = useRef(showHeroFilters)

  useEffect(() => {
    showHeroFiltersRef.current = showHeroFilters
  }, [showHeroFilters])

  useEffect(() => {
    if (showHeroFilters) {
      setHeroFilterPanelMounted(true)
      let cancelled = false
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!cancelled) setHeroFilterPanelOpen(true)
        })
      })
      return () => {
        cancelled = true
        cancelAnimationFrame(raf)
      }
    }
    setHeroFilterPanelOpen(false)
  }, [showHeroFilters])

  const onHeroFilterPanelTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (e.propertyName !== 'opacity' && e.propertyName !== 'transform') return
    if (!showHeroFiltersRef.current) {
      setHeroFilterPanelMounted(false)
    }
  }

  const [filters, setFilters] = useState<{
    search: string
    category?: DatasetCategory
    format?: DatasetFormat
    size?: DatasetSize
    source?: 'acme-exchange' | 'user' | 'external'
    tags?: string[]
    sortBy?: SortOption
  }>({ search: '', sortBy: 'popularity' })
  const [showFilters, setShowFilters] = useState(false)
  
  // Filterы для курсоat
  const [courseFilters, setCourseFilters] = useState<{
    search: string
    category?: CourseCategory
    level?: CourseLevel
    language?: CourseLanguage
    tags?: string[]
    sortBy?: CourseSortOption
  }>({ search: '', sortBy: 'popularity' })
  const [showCourseFilters, setShowCourseFilters] = useState(false)

  // Filterы для инструментоat
  const [toolFilters, setToolFilters] = useState<{
    search: string
    category?: ToolCategory
    type?: ToolType
    tags?: string[]
    sortBy?: ToolSortOption
  }>({ search: '', sortBy: 'popularity' })
  const [showToolFilters, setShowToolFilters] = useState(false)


  // Состояние для показа Suех элементоat
  const [showAllItems, setShowAllItems] = useState(false)
  const [streamsMoreClicked, setStreamsMoreClicked] = useState(false)
  
  // Подвкладка для секции трансляций: 'streams' | 'blog' | 'completed'
  type StreamsSubTab = 'streams' | 'blog' | 'completed'
  const [streamsSubTab, setStreamsSubTab] = useState<StreamsSubTab>('streams')

  // Statistics курсоat (актуальное количество студентоat)
  const [courseStats, setCourseStats] = useState<Record<string, { studentsCount: number }>>({})

  // Загружаем актуальную статистику курсоat
  useEffect(() => {
    async function fetchCourseStats() {
      try {
        const response = await fetch('/api/courses/stats')
        if (response.ok) {
          const stats = await response.json()
          setCourseStats(stats)
        }
      } catch (error) {
        console.error('Error fetching course stats:', error)
      }
    }
    fetchCourseStats()
  }, [])

  // Tags датасетоat: of Suех датасетоat, to фильтр соответствовал тегам датасетоat и соревнований
  const allTags = useMemo(() => {
    const datasets = getAllDatasets()
    const tagsSet = new Set<string>()
    datasets.forEach((d) => d.tags.forEach((tag) => tagsSet.add(tag)))
    return Array.from(tagsSet).sort()
  }, [])

  // Получаем теги для курсоat
  const courseTags = useMemo(() => {
    const allCourses = getAllCourses()
    const tagsSet = new Set<string>()
    allCourses.forEach((course) => {
      course.tags.forEach((tag) => tagsSet.add(tag))
    })
    return Array.from(tagsSet).sort()
  }, [])

  // Получаем теги для инструментоat
  const toolTags = useMemo(() => {
    const allTools = getAllTools()
    const tagsSet = new Set<string>()
    allTools.forEach((tool) => {
      tool.tags.forEach((tag) => tagsSet.add(tag))
    })
    return Array.from(tagsSet).sort()
  }, [])


  // Функция для парсинга размера файла at байты
  const parseFileSize = (fileSize?: string): number => {
    if (!fileSize) return 0
    
    // Парсим строку типа "12.5 GB", "850 MB", "45 GB"
    const match = fileSize.match(/^([\d.]+)\s*(GB|MB|KB|B)$/i)
    if (!match) return 0
    
    const value = parseFloat(match[1])
    const unit = match[2].toUpperCase()
    
    switch (unit) {
      case 'GB':
        return value * 1024 * 1024 * 1024
      case 'MB':
        return value * 1024 * 1024
      case 'KB':
        return value * 1024
      case 'B':
        return value
      default:
        return 0
    }
  }

  // Обработчик поиска of Hero
  const handleHeroSearch = (query: string) => {
    // Применяем поиск к активной вкладке
    switch (activeTab) {
      case 'datasets':
        setFilters({ ...filters, search: query })
        break
      case 'courses':
        setCourseFilters({ ...courseFilters, search: query })
        break
      case 'tools':
        setToolFilters({ ...toolFilters, search: query })
        break
    }
  }

  const filteredAndSortedDatasets = useMemo(() => {
    // Получаем Suе инструменты
    let filtered = getAllDatasets()

    // Filterация
    if (filters.search) {
      filtered = filtered.filter((d) =>
        d.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        d.tags.some(tag => tag.toLowerCase().includes(filters.search.toLowerCase()))
      )
    }
    if (filters.category) {
      filtered = filtered.filter((d) => d.category === filters.category)
    }
    if (filters.format) {
      filtered = filtered.filter((d) => d.format.includes(filters.format!))
    }
    if (filters.source) {
      filtered = filtered.filter((d) => d.source === filters.source)
    }
    if (filters.tags && filters.tags.length > 0) {
      filtered = filtered.filter((d) =>
        filters.tags!.some(filterTag => 
          d.tags.some(datasetTag => 
            datasetTag.toLowerCase() === filterTag.toLowerCase()
          )
        )
      )
    }

    // Sort
    const currentSortBy = filters.sortBy || 'popularity'
    filtered.sort((a, b) => {
      switch (currentSortBy) {
        case 'popularity':
          return b.downloadCount - a.downloadCount
        case 'date':
          return new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
        case 'rating':
          return (b.rating || 0) - (a.rating || 0)
        case 'size':
          // Сортируем по реальному размеру файла at байтах
          const sizeA = parseFileSize(a.fileSize)
          const sizeB = parseFileSize(b.fileSize)
          return sizeB - sizeA
        default:
          return 0
      }
    })

    return filtered
  }, [filters])

  // Filterация и сортировка курсоat
  const filteredAndSortedCourses = useMemo(() => {
    let filtered = getAllCourses()

    // Filterация
    if (courseFilters.search) {
      filtered = filtered.filter((c) =>
        c.title.toLowerCase().includes(courseFilters.search.toLowerCase()) ||
        c.tags.some(tag => tag.toLowerCase().includes(courseFilters.search.toLowerCase()))
      )
    }
    if (courseFilters.category) {
      filtered = filtered.filter((c) => c.category === courseFilters.category)
    }
    if (courseFilters.level) {
      filtered = filtered.filter((c) => c.level === courseFilters.level)
    }
    if (courseFilters.language) {
      filtered = filtered.filter((c) => c.language === courseFilters.language)
    }
    if (courseFilters.tags && courseFilters.tags.length > 0) {
      filtered = filtered.filter((c) =>
        courseFilters.tags!.some(filterTag => 
          c.tags.some(courseTag => 
            courseTag.toLowerCase() === filterTag.toLowerCase()
          )
        )
      )
    }

    // Sort
    const currentSortBy = courseFilters.sortBy || 'popularity'
    filtered.sort((a, b) => {
      const aStudents = courseStats[a.id]?.studentsCount ?? a.studentsCount
      const bStudents = courseStats[b.id]?.studentsCount ?? b.studentsCount
      switch (currentSortBy) {
        case 'popularity':
          return bStudents - aStudents
        case 'date':
          if (!a.startDate || !b.startDate) return 0
          return new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
        case 'rating':
          return (b.rating || 0) - (a.rating || 0)
        case 'students':
          return bStudents - aStudents
        default:
          return 0
      }
    })

    return filtered
  }, [courseFilters, courseStats])

  // Filterация и сортировка инструментоat
  const filteredAndSortedTools = useMemo(() => {
    let filtered = getAllTools()

    // Filterация
    if (toolFilters.search) {
      filtered = filtered.filter((t) =>
        t.title.toLowerCase().includes(toolFilters.search.toLowerCase()) ||
        t.tags.some(tag => tag.toLowerCase().includes(toolFilters.search.toLowerCase()))
      )
    }
    if (toolFilters.category) {
      filtered = filtered.filter((t) => t.category === toolFilters.category)
    }
    if (toolFilters.type) {
      filtered = filtered.filter((t) => t.type === toolFilters.type)
    }
    if (toolFilters.tags && toolFilters.tags.length > 0) {
      filtered = filtered.filter((t) =>
        toolFilters.tags!.some(filterTag => 
          t.tags.some(toolTag => 
            toolTag.toLowerCase() === filterTag.toLowerCase()
          )
        )
      )
    }

    // Sort
    const currentSortBy = toolFilters.sortBy || 'popularity'
    filtered.sort((a, b) => {
      switch (currentSortBy) {
        case 'popularity':
          return b.downloadCount - a.downloadCount
        case 'date':
          return new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
        case 'rating':
          return (b.rating || 0) - (a.rating || 0)
        case 'downloads':
          return b.downloadCount - a.downloadCount
        default:
          return 0
      }
    })

    return filtered
  }, [toolFilters])


  const formatSizeLabel = (size: DatasetSize) => {
    const labels: Record<DatasetSize, string> = {
      'small': 'Small',
      'medium': 'Medium',
      'large': 'Large',
      'very-large': 'Very large',
    }
    return labels[size]
  }

  // Получаем теги для текущей вкладки
  const currentVisibleTags = useMemo(() => {
    switch (activeTab) {
      case 'datasets':
        return allTags
      case 'courses':
        return courseTags
      case 'tools':
        return toolTags
      case 'streams':
        return []
      default:
        return []
    }
  }, [activeTab, allTags, courseTags, toolTags])

  // Очистка фильтроat Hero
  const clearHeroFilters = () => {
    setHeroSearchQuery('')
    switch (activeTab) {
      case 'datasets':
        setFilters({ search: '', sortBy: 'popularity' })
        break
      case 'courses':
        setCourseFilters({ search: '', sortBy: 'popularity' })
        break
      case 'tools':
        setToolFilters({ search: '', sortBy: 'popularity' })
        break
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#000000' }}>
      {/* Hero Section - Full Width Wrapper */}
      <div className="hero-wrapper">
        {/* Background image with opacity - inside wrapper for full width */}
        <div className="hero-bg" />
        <section className="tools-hero">

        {/* Content - text block */}
        <div className="text-content">
          <h1 className={`hero-title ${interTight.className}`}>Tools</h1>
          <p className="hero-description">
            Explore our collection of open tools for analysis
            <br />
            data and machine learning
          </p>
              </div>

        {/* Search and filter controls */}
        <div className="search-controls">
          {/* Search row */}
          <div className="search-row">
            {/* Search input with button inside */}
            <div className="search-input-wrapper">
              <input
                type="text"
                placeholder="Search by name"
                value={heroSearchQuery}
                onChange={(e) => setHeroSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleHeroSearch(heroSearchQuery)
                  }
                }}
                className="search-input"
              />
              <button type="button" onClick={() => handleHeroSearch(heroSearchQuery)} className="search-button-inside">
                Search
              </button>
            </div>

            <HeroToolsFilterButton
              active={showHeroFilters}
              onClick={() => setShowHeroFilters(!showHeroFilters)}
            />
          </div>

          {heroFilterPanelMounted && (
            <div
              className={`category-panel ${heroFilterPanelOpen ? 'category-panel-open' : ''}`}
              onTransitionEnd={onHeroFilterPanelTransitionEnd}
            >
              <div className="category-section">
                <span className="category-label">Learning</span>
                <div className="category-chips full-width">
                  <button
                    type="button"
                    className={`category-chip ${activeTab === 'datasets' ? 'active' : ''}`}
                    onClick={() => { setActiveTab('datasets'); setShowAllItems(false); setShowHeroFilters(false); }}
                  >
                    Datasets
                  </button>
                  <button
                    type="button"
                    className={`category-chip ${activeTab === 'courses' ? 'active' : ''}`}
                    onClick={() => { setActiveTab('courses'); setShowAllItems(false); setShowHeroFilters(false); }}
                  >
                    Courses
                  </button>
                  <button
                    type="button"
                    className={`category-chip ${activeTab === 'tools' ? 'active' : ''}`}
                    onClick={() => { setActiveTab('tools'); setShowAllItems(false); setShowHeroFilters(false); }}
                  >
                    Tools
                  </button>
                </div>
              </div>
              <div className="category-divider" />
              <div className="category-section">
                <span className="category-label">Video content</span>
                <div className="category-chips">
                  <button
                    type="button"
                    className="category-chip"
                    onClick={() => {
                      setShowHeroFilters(false)
                      const el = document.querySelector('.streams-block')
                      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }}
                  >
                    Streams
                  </button>
                  <button type="button" className="category-chip">
                    Webinars
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        </section>
      </div>

      {/* Main Content - Block 2 from Figma */}
      <section 
        id="tools-content"
        className="content-block"
        style={{
          backgroundColor: '#0B0B0B',
        }}
      >
        {/* Gradient Ellipse */}
        <div className="gradient-ellipse" />

        {/* Segmented Control */}
        <div className="segmented-control-wrapper">
          <div className="segmented-control">
            <button
              onClick={() => { setActiveTab('datasets'); setShowAllItems(false); }}
              className={`segment-btn ${activeTab === 'datasets' ? 'active' : ''}`}
              type="button"
            >
              {activeTab === 'datasets' && <div className="segment-selected-bg" />}
              <span className="segment-label">Datasets</span>
                    </button>
                    <button
              onClick={() => { setActiveTab('courses'); setShowAllItems(false); }}
              className={`segment-btn ${activeTab === 'courses' ? 'active' : ''}`}
              type="button"
            >
              {activeTab === 'courses' && <div className="segment-selected-bg" />}
              <span className="segment-label">Courses</span>
            </button>
            <button
              onClick={() => { setActiveTab('tools'); setShowAllItems(false); }}
              className={`segment-btn ${activeTab === 'tools' ? 'active' : ''}`}
              type="button"
            >
              {activeTab === 'tools' && <div className="segment-selected-bg" />}
              <span className="segment-label">Tools</span>
                    </button>
              </div>
            </div>

        {/* Content area */}
        <div className="content-area">
          <div className="cards-container">
            <div className="content-cards-row">
              {activeTab === 'datasets' && (
              <div className="content-card">
                <div className="card-image">
                  <div
                    aria-hidden
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: -2,
                      height: 'calc(100% + 4px)',
                      zIndex: 0,
                      borderRadius: '12px 12px 0 0',
                      background:
                        'radial-gradient(ellipse 90% 75% at 15% 90%, rgba(128, 31, 219, 0.75) 0%, transparent 60%), radial-gradient(ellipse 80% 70% at 90% 15%, rgba(239, 85, 65, 0.55) 0%, transparent 55%), radial-gradient(ellipse 60% 50% at 80% 85%, rgba(254, 218, 59, 0.35) 0%, transparent 60%), linear-gradient(155deg, #14062a 0%, #0f0620 28%, #1c0b38 52%, #0d0512 100%)',
                    }}
                  />
                  <img
                    src="/courses/hero-bg.webp"
                    alt=""
                    aria-hidden
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center',
                      opacity: 0.55,
                      mixBlendMode: 'screen',
                      pointerEvents: 'none',
                      zIndex: 1,
                    }}
                  />
                  <div
                    aria-hidden
                    style={{
                      position: 'absolute',
                      inset: 0,
                      zIndex: 2,
                      background:
                        'linear-gradient(180deg, rgba(13, 5, 18, 0) 55%, rgba(13, 5, 18, 0.55) 100%)',
                      pointerEvents: 'none',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      left: 24,
                      right: 24,
                      bottom: 24,
                      zIndex: 3,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      pointerEvents: 'none',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        alignSelf: 'flex-start',
                        padding: '6px 12px',
                        background: 'rgba(255, 255, 255, 0.12)',
                        backdropFilter: 'blur(8px)',
                        borderRadius: 999,
                        color: '#FFF',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: 12,
                        fontWeight: 500,
                        letterSpacing: 0.5,
                        textTransform: 'uppercase',
                      }}
                    >
                      <Database size={14} />
                      Acme Exchange Algopack
                    </span>
                    <span
                      className={interTight.className}
                      style={{
                        color: '#FFF',
                        fontFamily: 'Inter Tight, sans-serif',
                        fontSize: 34,
                        fontWeight: 400,
                        lineHeight: '36px',
                        letterSpacing: '-0.68px',
                        textShadow: '0 2px 24px rgba(0, 0, 0, 0.5)',
                        maxWidth: 420,
                      }}
                    >
                      Moscow Exchange stock candles
                    </span>
                  </div>
                </div>
                <div className="card-content">
                  <div className="card-text-block">
                    <p className="card-title">Acme Exchange Algopack - Stock candles (1 day)</p>
                    <p className="card-subtitle">Tool for successful trading</p>
                  </div>
                  <div className="card-meta">
                    <span className="card-meta-item">
                      <Star size={24} className="card-meta-icon" fill="#FFC759" stroke="#FFC759" />
                      Rating 4.9
                    </span>
                    <span className="card-meta-item">
                      <CalendarDays size={24} className="card-meta-icon" />
                      Updated 25 mo. ago
                    </span>
                    <span className="card-meta-item">
                      <FileText size={24} className="card-meta-icon" />
                      2 files JSON, Parquet 120 MB
                    </span>
                  </div>
                  <Link
                    href="/datasets/acme-exchange-candles-1day"
                    className="card-button"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '12px 16px',
                      background: 'rgba(79, 79, 89, 0.24)',
                      borderRadius: '8px',
                      color: '#FFF',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '16px',
                      fontWeight: 500,
                      lineHeight: '24px',
                      letterSpacing: '-0.128px',
                      textDecoration: 'none',
                      width: 'fit-content',
                    }}
                  >
                    Learn more
                  </Link>
                </div>
              </div>
              )}
              {activeTab === 'courses' && (
              <div className="content-card">
                <div className="card-image">
                  <div
                    aria-hidden
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: -2,
                      height: 'calc(100% + 4px)',
                      zIndex: 0,
                      borderRadius: '12px 12px 0 0',
                      background:
                        'radial-gradient(ellipse 90% 75% at 15% 90%, rgba(128, 31, 219, 0.75) 0%, transparent 60%), radial-gradient(ellipse 80% 70% at 90% 15%, rgba(239, 85, 65, 0.55) 0%, transparent 55%), radial-gradient(ellipse 60% 50% at 80% 85%, rgba(254, 218, 59, 0.35) 0%, transparent 60%), linear-gradient(155deg, #14062a 0%, #0f0620 28%, #1c0b38 52%, #0d0512 100%)',
                    }}
                  />
                  <img
                    src="/courses/hero-bg.webp"
                    alt=""
                    aria-hidden
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center',
                      opacity: 0.55,
                      mixBlendMode: 'screen',
                      pointerEvents: 'none',
                      zIndex: 1,
                    }}
                  />
                  <div
                    aria-hidden
                    style={{
                      position: 'absolute',
                      inset: 0,
                      zIndex: 2,
                      background:
                        'linear-gradient(180deg, rgba(13, 5, 18, 0) 55%, rgba(13, 5, 18, 0.55) 100%)',
                      pointerEvents: 'none',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      left: 24,
                      right: 24,
                      bottom: 24,
                      zIndex: 3,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      pointerEvents: 'none',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        alignSelf: 'flex-start',
                        padding: '6px 12px',
                        background: 'rgba(255, 255, 255, 0.12)',
                        backdropFilter: 'blur(8px)',
                        borderRadius: 999,
                        color: '#FFF',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: 12,
                        fontWeight: 500,
                        letterSpacing: 0.5,
                        textTransform: 'uppercase',
                      }}
                    >
                      <GraduationCap size={14} />
                      Limex Quantum
                    </span>
                    <span
                      className={interTight.className}
                      style={{
                        color: '#FFF',
                        fontFamily: 'Inter Tight, sans-serif',
                        fontSize: 34,
                        fontWeight: 400,
                        lineHeight: '36px',
                        letterSpacing: '-0.68px',
                        textShadow: '0 2px 24px rgba(0, 0, 0, 0.5)',
                        maxWidth: 420,
                      }}
                    >
                      Your Algo Trading Journey
                    </span>
                  </div>
                </div>
                <div className="card-content">
                  <div className="card-text-block">
                    <p className="card-title">Limex Quantum Advanced Algorithmic Futures Trading Course</p>
                    <p className="card-subtitle">Limex course: algorithmic futures trading from scratch</p>
                  </div>
                  <div className="card-meta">
                    <span className="card-meta-item">
                      <GraduationCap size={24} className="card-meta-icon" />
                      13 lessons · Medium
                    </span>
                    <span className="card-meta-item">
                      <Clock size={24} className="card-meta-icon" />
                      8 weeks · English
                    </span>
                    <span className="card-meta-item">
                      <CalendarDays size={24} className="card-meta-icon" />
                      Available now
                    </span>
                  </div>
                  <Link
                    href="/tools/algotrading-quantum"
                    className="card-button"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '12px 16px',
                      background: 'rgba(79, 79, 89, 0.24)',
                      borderRadius: '8px',
                      color: '#FFF',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '16px',
                      fontWeight: 500,
                      lineHeight: '24px',
                      letterSpacing: '-0.128px',
                      textDecoration: 'none',
                      width: 'fit-content',
                    }}
                  >
                    Learn more
                  </Link>
                </div>
              </div>
              )}
              {activeTab === 'tools' && (
                <div className="content-card-empty">
                  <p className="content-card-empty-text">No tools available</p>
                </div>
              )}
            </div>
          </div>
          {(() => {
            const datasetsCount = 1
            const coursesCount = 1
            const toolsCount = 0
            const currentCount =
              activeTab === 'datasets'
                ? datasetsCount
                : activeTab === 'courses'
                ? coursesCount
                : toolsCount
            if (currentCount <= 3) return null
            return (
              <button className="more-button" type="button">
                {activeTab === 'courses' ? 'More courses' : activeTab === 'tools' ? 'More tools' : 'More datasets'}
              </button>
            )
          })()}
        </div>
      </section>

      {/* Streams Section - Block 2 from Figma */}
      {(() => {
        const streamsCount = 0
        const blogCount = 0
        const completedCount = 0
        const currentStreamsCount =
          streamsSubTab === 'streams'
            ? streamsCount
            : streamsSubTab === 'blog'
            ? blogCount
            : completedCount
        const showStreamsMore = currentStreamsCount > 3
        return (
      <section className={`streams-block ${showStreamsMore ? '' : 'no-more'}`}>
        <div className="streams-gradient-ellipse" />

        {/* Segmented Control */}
        <div className="streams-segmented-wrapper">
          <div className="streams-segmented-control">
            <button
              className={`streams-segment-btn ${streamsSubTab === 'streams' ? 'active' : ''}`}
              type="button"
              onClick={() => { setStreamsSubTab('streams'); setStreamsMoreClicked(false); }}
            >
              {streamsSubTab === 'streams' && <div className="streams-segment-selected-bg" />}
              <span className="streams-segment-label">Webinars</span>
            </button>
            <button
              className={`streams-segment-btn ${streamsSubTab === 'blog' ? 'active' : ''}`}
              type="button"
              onClick={() => { setStreamsSubTab('blog'); setStreamsMoreClicked(false); }}
            >
              {streamsSubTab === 'blog' && <div className="streams-segment-selected-bg" />}
              <span className="streams-segment-label">Blog</span>
            </button>
            <button
              className={`streams-segment-btn ${streamsSubTab === 'completed' ? 'active' : ''}`}
              type="button"
              onClick={() => { setStreamsSubTab('completed'); setStreamsMoreClicked(false); }}
            >
              {streamsSubTab === 'completed' && <div className="streams-segment-selected-bg" />}
              <span className="streams-segment-label">Completed</span>
            </button>
          </div>
        </div>

        {/* Cards Content */}
        <div className="streams-content-area">
          <div className="streams-cards-container">
            <div className="streams-cards-row">
              {(() => {
                const emptyText =
                  streamsSubTab === 'streams'
                    ? 'No webinars available'
                    : streamsSubTab === 'blog'
                    ? 'No blogs available'
                    : 'No completed broadcasts'
                return (
                  <div className="streams-card empty">
                    <p className="streams-card-empty-text">{emptyText}</p>
                  </div>
                )
              })()}
            </div>
          </div>

          {showStreamsMore && (
            <button className="streams-more-button" type="button">
              {streamsSubTab === 'streams'
                ? 'More webinars'
                : streamsSubTab === 'blog'
                ? 'More blogs'
                : 'More completed'}
            </button>
          )}
        </div>
      </section>
        )
      })()}

      <style jsx>{`
        .hero-wrapper {
          position: relative;
          width: 100%;
          min-height: 600px;
          background-color: #0D0512;
          overflow: visible;
        }

        @media (min-width: 768px) {
          .hero-wrapper {
            min-height: 750px;
          }
        }

        @media (min-width: 1024px) {
          .hero-wrapper {
            min-height: 852px;
          }
        }

        .tools-hero {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: flex-start;
          align-self: stretch;
          width: 100%;
          height: auto;
          min-height: 600px;
          padding: 172px 16px 48px 16px;
          gap: 32px;
          overflow: visible;
        }

        .hero-wrapper .hero-bg {
          position: absolute;
          inset: 0;
          background-image: url('/hero-blocks/tools-hero.webp');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          pointer-events: none;
          z-index: 1;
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
          gap: 20px;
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
          border-radius: 8px;
          background: rgba(89, 67, 119, 0.26);
          transition: background-color 0.2s ease;
          box-sizing: border-box;
        }

        .search-input-wrapper:focus-within {
          background: rgba(89, 67, 119, 0.4);
        }

        @media (min-width: 768px) {
          .search-input-wrapper {
            width: 416px;
          }

          .category-panel {
            width: 416px;
          }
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

        /* Как .search-button at competitions-hero */
        .search-button-inside {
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

        .search-button-inside:hover {
          background: #f2f2f7;
        }

        .search-button-inside:active {
          transform: scale(0.98);
        }

        .filter-panel {
          position: absolute;
          top: 76px;
          left: 0;
          width: 100%;
          max-width: 640px;
          max-height: calc(100vh - 200px);
          overflow-y: auto;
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

        .filter-options.tags-scroll {
          max-height: 120px;
          overflow-y: auto;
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
          background: linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%);
          border: none;
          color: #FFF;
        }

        .filter-action-btn.apply:hover {
          opacity: 0.9;
        }

        /* Category Panel */
        .category-panel {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
          padding: 12px 16px 30px;
          background: rgba(89, 67, 119, 0.26);
          border-radius: 8px;
          overflow: hidden;
          opacity: 0;
          transform: translateY(-8px);
          transition:
            opacity 0.2s ease-out,
            transform 0.2s ease-out;
          pointer-events: none;
        }

        .category-panel.category-panel-open {
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
        }

        .category-section {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .category-label {
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.168px;
          text-transform: uppercase;
          color: #a4a4b2;
        }

        .category-chips {
          display: flex;
          gap: 8px;
          align-items: flex-start;
        }

        .category-chips.full-width .category-chip {
          flex: 1;
        }

        .category-chip {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 8px 16px;
          background: rgba(255, 255, 255, 0.2);
          border: none;
          border-radius: 8px;
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 400;
          line-height: 20px;
          letter-spacing: -0.056px;
          cursor: pointer;
          white-space: nowrap;
          transition: background-color 0.2s ease;
        }

        .category-chip:hover {
          background: rgba(255, 255, 255, 0.28);
        }

        .category-chip.active {
          background: rgba(255, 255, 255, 0.35);
        }

        .category-divider {
          width: 100%;
          height: 1px;
          background: linear-gradient(90deg, rgba(217, 217, 217, 0.3) 0%, rgba(217, 217, 217, 0.1) 100%);
        }

        /* Tablet styles */
        @media (min-width: 640px) {
          .tools-hero {
            padding: 222px 24px 64px 24px;
            min-height: 650px;
            gap: 40px;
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
            margin-top: 212px;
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
        }

        /* Large desktop styles */
        @media (min-width: 1024px) {
          .tools-hero {
            height: 852px;
            min-height: 852px;
            padding: 278px 40px 422px max(40px, (100% - 1130px) / 2);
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

        /* Content Block Styles */
        .content-block {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding-top: 100px;
          width: 100%;
          overflow: hidden;
        }

        /* Gradient Ellipse */
        .gradient-ellipse {
          position: absolute;
          width: 3880px;
          height: 237px;
          left: -1800px;
          top: 280px;
          background: radial-gradient(
            50% 50% at 50% 50%,
            #FFF7EB 0%,
            #FEDA3B 20%,
            #EF5541 40%,
            #801FDB 70%,
            rgba(51, 22, 86, 0) 100%
          );
          transform: rotate(10deg);
          filter: blur(80px);
          opacity: 0.6;
          pointer-events: none;
          z-index: 0;
        }

        /* Segmented Control */
        .segmented-control-wrapper {
          position: relative;
          z-index: 1;
          display: flex;
          justify-content: center;
          width: 100%;
          padding: 0 16px;
        }

        .segmented-control {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          max-width: 1130px;
          height: 48px;
          padding: 4px 8px;
          background: #1C1C1C;
          border-radius: 8px;
          flex-shrink: 0;
        }

        .segment-btn {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          flex: 1;
          height: 100%;
          padding: 8px 16px;
          border: none;
          background: transparent;
          cursor: pointer;
          border-radius: 6px;
          transition: all 0.2s ease;
        }

        .segment-selected-bg {
          position: absolute;
          inset: 0;
          background: white;
          border-radius: 6px;
        }

        .segment-label {
          position: relative;
          z-index: 1;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: -0.08px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          color: white;
          transition: color 0.2s ease;
        }

        @media (min-width: 768px) {
          .segment-label {
            font-size: 16px;
          }
        }

        .segment-btn.active .segment-label {
          font-weight: 600;
          color: black;
        }

        /* Content Area */
        .content-area {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          width: 100%;
          padding: 40px 16px 100px;
        }

        @media (min-width: 768px) {
          .content-area {
            padding: 40px 40px 100px;
          }
        }


        /* Section Heading */
        .section-heading {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          max-width: 1130px;
          padding-bottom: 20px;
        }

        .section-title {
          color: white;
          font-family: 'Inter Tight', sans-serif;
          font-size: 36px;
          font-weight: 400;
          line-height: 40px;
          letter-spacing: -0.72px;
          text-align: center;
        }

        @media (min-width: 768px) {
          .section-title {
            font-size: 52px;
            line-height: 56px;
            letter-spacing: -1.04px;
          }
        }

        /* Cards Container & Grid */
        .cards-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
        }

        .content-cards-row {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
          max-width: 1130px;
        }

        @media (min-width: 768px) {
          .content-cards-row {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
          }
        }

        .content-card-empty {
          display: flex;
          flex: 1;
          min-width: 0;
          align-items: center;
          justify-content: center;
          background: #151519;
          border-radius: 12px;
          min-height: 300px;
        }

        @media (min-width: 768px) {
          .content-card-empty {
            min-height: 722px;
          }
        }

        .content-card-empty-text {
          margin: 0;
          color: rgba(255, 255, 255, 0.4);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          text-align: center;
          padding: 24px;
        }

        .cards-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
          width: 100%;
          max-width: 1130px;
        }

        @media (min-width: 640px) {
          .cards-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (min-width: 1024px) {
          .cards-grid {
            grid-template-columns: repeat(3, 1fr);
            gap: 36px;
          }
        }

        /* Content Card */
        .content-card {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
          flex: 1 0 0;
          background: #151519;
          border-radius: 12px;
          overflow: hidden;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          height: auto;
          min-height: 500px;
        }

        @media (min-width: 768px) {
          .content-card {
            height: 722px;
            min-height: 722px;
          }
        }

        .content-card:hover {
          /* no animation */
        }

        .card-image {
          flex: 1 0 0;
          min-height: 200px;
          width: 100%;
          overflow: clip;
          position: relative;
          background: #0d0512;
          border-radius: 12px 12px 0 0;
        }

        @media (min-width: 768px) {
          .card-image {
            min-height: 350px;
          }
        }

        .card-image-bg {
          position: absolute;
          inset: 0;
          background-size: contain;
          background-position: center;
          background-repeat: no-repeat;
        }

        .card-image-grad-wrap {
          position: absolute;
          display: flex;
          align-items: center;
          justify-content: center;
          mix-blend-mode: screen;
          pointer-events: none;
        }

        .card-image-grad-wrap--1 {
          width: 247%;
          height: 230%;
          left: -75%;
          top: -61%;
        }

        .card-image-grad-wrap--2 {
          width: 237%;
          height: 219%;
          left: -72%;
          top: -57%;
        }

        .card-image-grad {
          flex: none;
          transform: rotate(47.96deg);
          filter: blur(100px);
          opacity: 0.5;
          position: relative;
        }

        .card-image-grad--1 {
          width: 38%;
          height: 131%;
        }

        .card-image-grad--2 {
          width: 23%;
          height: 131%;
        }

        .card-image-grad-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          pointer-events: none;
        }

        .card-image-chess {
          position: absolute;
          width: 155%;
          height: 110%;
          left: -45%;
          top: -5%;
          max-width: none;
          pointer-events: none;
        }

        .card-content {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 24px;
          padding: 24px 24px 28px 24px;
          width: 100%;
          flex-shrink: 0;
          background: #151519;
          border-radius: 0 0 12px 12px;
        }

        @media (min-width: 768px) {
          .card-content {
            gap: 36px;
          }
        }

        .card-text-block {
          display: flex;
          flex-direction: column;
          gap: 15px;
          width: 100%;
        }

        .card-title {
          color: white;
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.28px;
          margin: 0;
        }

        .card-subtitle {
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 13.5px;
          font-weight: 500;
          line-height: 18px;
          letter-spacing: -0.162px;
          margin: 0;
        }

        @media (min-width: 768px) {
          .card-title {
            font-size: 20px;
            line-height: 24px;
          }
        }

        .card-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 12px 40px;
        }

        .card-meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.216px;
        }

        @media (min-width: 768px) {
          .card-meta-item {
            font-size: 18px;
          }
        }

        .card-meta-icon {
          width: 24px;
          height: 24px;
          flex-shrink: 0;
        }

        .card-button {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 16px;
          background: rgba(79, 79, 89, 0.24);
          border: none;
          border-radius: 8px;
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.128px;
          cursor: pointer;
          transition: background-color 0.2s ease;
          width: fit-content;
          text-decoration: none;
        }

        .card-button:hover {
          background: rgba(79, 79, 89, 0.4);
        }

        /* More Button */
        .more-button {
          display: flex;
          min-width: 200px;
          padding: 16px 24px;
          justify-content: center;
          align-items: center;
          border: none;
          border-radius: 12px;
          background: #151519;
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          cursor: pointer;
          transition: background-color 0.2s ease, transform 0.1s ease;
          margin-top: 20px;
        }

        .more-button:hover {
          background: #2e2b32;
        }

        .more-button:active {
          transform: scale(0.98);
        }

        /* Empty State */
        .empty-state {
          grid-column: 1 / -1;
          text-align: center;
          padding: 48px 24px;
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
        }

        /* Streams Block */
        .streams-block {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 80px 0 16px;
          width: 100%;
          overflow: hidden;
          /* Чуть светлее футера (#000), зона с кнопкой «Больше стримоat» */
          background-color: #0b0b0b;
        }

        /* Streams Gradient Ellipse */
        .streams-gradient-ellipse {
          position: absolute;
          width: 2532.724px;
          height: 450px;
          right: -600px;
          top: 50%;
          transform: translateY(-50%);
          border-radius: 2532.724px;
          background: radial-gradient(137.91% 120.61% at 0.01% 50.94%, #FFF7EB 0%, #801FDB 11.54%, #EF5541 43.75%, #FEDA3B 80.77%, rgba(51, 22, 86, 0.00) 100%);
          filter: blur(80px);
          opacity: 0.21;
          pointer-events: none;
          z-index: 0;
        }

        /* Streams Segmented Control */
        .streams-segmented-wrapper {
          position: relative;
          z-index: 1;
          display: flex;
          justify-content: center;
          width: 100%;
          padding: 0 16px;
        }

        .streams-segmented-control {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          max-width: 1130px;
          height: 56px;
          padding: 4px;
          background: #151519;
          border-radius: 8px;
          flex-shrink: 0;
        }

        .streams-segment-btn {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          flex: 1;
          height: 100%;
          padding: 8px 16px;
          border: none;
          background: transparent;
          cursor: pointer;
          border-radius: 6px;
          transition: all 0.2s ease;
        }

        .streams-segment-selected-bg {
          position: absolute;
          inset: 0;
          background: white;
          border-radius: 6px;
        }

        .streams-segment-label {
          position: relative;
          z-index: 1;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: -0.08px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          color: white;
          transition: color 0.2s ease;
        }

        @media (min-width: 768px) {
          .streams-segment-label {
            font-size: 16px;
          }
        }

        .streams-segment-btn.active .streams-segment-label {
          font-weight: 600;
          color: black;
        }

        /* Streams Content Area */
        .streams-content-area {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 40px;
          width: 100%;
          padding: 40px 16px 16px;
        }

        @media (min-width: 768px) {
          .streams-content-area {
            padding: 40px 40px 16px;
          }
        }

                /* When there is no "More …" button, add bottom spacing
           so the section does not end abruptly under the cards */
        .streams-block.no-more .streams-content-area {
          padding-bottom: 80px;
        }
        .streams-block.no-more {
          padding-bottom: 40px;
        }


        /* Streams Heading */
        .streams-heading {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          max-width: 1130px;
          padding-bottom: 20px;
        }

        .streams-title {
          color: white;
          font-family: 'Inter Tight', sans-serif;
          font-size: 36px;
          font-weight: 400;
          line-height: 40px;
          letter-spacing: -0.72px;
          text-align: center;
          margin: 0;
        }

        @media (min-width: 768px) {
          .streams-title {
            font-size: 52px;
            line-height: 56px;
            letter-spacing: -1.04px;
          }
        }

        /* Streams Cards */
        .streams-cards-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
        }

        .streams-cards-row {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
          max-width: 1130px;
        }

        @media (min-width: 768px) {
          .streams-cards-row {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
          }
        }

        .streams-cards-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
          width: 100%;
          max-width: 1130px;
        }

        @media (min-width: 640px) {
          .streams-cards-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (min-width: 1024px) {
          .streams-cards-grid {
            grid-template-columns: repeat(3, 1fr);
            gap: 36px;
          }
        }

        .streams-card {
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          align-items: flex-start;
          flex: 1;
          min-width: 0;
          background: #151519;
          border-radius: 12px;
          overflow: hidden;
          text-decoration: none;
        }

        @media (min-width: 768px) {
          .streams-card {
            height: 722px;
          }
        }

        .streams-card:hover {
          /* no animation */
        }

        .streams-card-image {
          height: 200px;
          width: 100%;
          overflow: clip;
          position: relative;
          background: #151519;
          border-radius: 12px 12px 0 0;
          flex-shrink: 0;
        }

        @media (min-width: 768px) {
          .streams-card-image {
            height: 350px;
          }
        }

        .streams-card-image-bg {
          position: absolute;
          inset: 0;
          background-size: contain;
          background-position: center;
          background-repeat: no-repeat;
        }

        .streams-card.empty {
          justify-content: center;
          align-items: center;
          min-height: 400px;
        }

        @media (min-width: 768px) {
          .streams-card.empty {
            min-height: 722px;
          }
        }

        .streams-card-empty-text {
          margin: 0;
          color: rgba(255, 255, 255, 0.4);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          text-align: center;
          padding: 24px;
        }

        .streams-card-content,
        .streams-card-body {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 36px;
          padding: 24px 24px 28px 24px;
          width: 100%;
          flex-shrink: 0;
          background: #151519;
          border-radius: 0 0 12px 12px;
        }

        .streams-card-title {
          color: white;
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.28px;
          margin: 0;
        }

        .streams-card-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 12px 40px;
        }

        .streams-card-meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.216px;
        }

        @media (min-width: 768px) {
          .streams-card-meta-item {
            font-size: 18px;
          }
        }

        .streams-card-meta-icon {
          width: 24px;
          height: 24px;
          flex-shrink: 0;
        }

        .streams-card-button,
        .streams-card-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 16px;
          background: rgba(79, 79, 89, 0.24);
          border: none;
          border-radius: 8px;
          color: #ebebf2;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.128px;
          cursor: pointer;
          transition: background-color 0.2s ease;
          width: fit-content;
          text-decoration: none;
        }

        .streams-card-button:hover,
        .streams-card-btn:hover {
          background: rgba(79, 79, 89, 0.4);
        }

        /* Streams More Button */
        .streams-more-button {
          display: flex;
          padding: 16px 24px;
          justify-content: center;
          align-items: center;
          border: none;
          border-radius: 8px;
          background: #151519;
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          cursor: pointer;
          transition: background-color 0.2s ease, transform 0.1s ease;
        }

        .streams-more-button:hover {
          background: #2e2b32;
        }

        .streams-no-more {
          margin: 0;
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          line-height: 24px;
          text-align: center;
        }

        .streams-empty-state {
          grid-column: 1 / -1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 24px;
          text-align: center;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 12px;
          border: 1px dashed rgba(255, 255, 255, 0.1);
        }

        .streams-empty-state p {
          margin: 0 0 8px 0;
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 28px;
        }

        .streams-empty-state span {
          color: rgba(255, 255, 255, 0.4);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          line-height: 24px;
        }
        
        .streams-more-button:active {
          transform: scale(0.98);
        }
      `}</style>
    </div>
  )
}

export default function DatasetsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen" style={{ backgroundColor: '#000000' }}>
        <section className="py-20 pt-24 md:pt-28" style={{ backgroundColor: '#000000' }}>
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-[155px]">
            <div className="text-center py-12">
              <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Loading...</p>
            </div>
          </div>
        </section>
      </div>
    }>
      <DatasetsPageContent />
    </Suspense>
  )
}
