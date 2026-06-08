'use client'

import { useState, useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { BlogPostCard } from '@/entities/blog'
import { blogPosts } from '@/entities/blog/data'
import { Input, Button } from '@/shared/ui'
import { Search, Filter, ArrowUpDown, Tag as TagIcon } from 'lucide-react'

type SortOption = 'date' | 'popularity' | 'reactions' | 'readTime'

export default function BlogPage() {
  const router = useRouter()
  
  // Временно скрыто для MVP - редирект на главную
  useEffect(() => {
    router.replace('/')
  }, [router])

  // Возвращаем пустой контент, так как произойдет редирект
  return null
  const [filters, setFilters] = useState<{
    search: string
    category?: string
    tags?: string[]
    sortBy?: SortOption
  }>({ search: '', sortBy: 'date' })
  const [showFilters, setShowFilters] = useState(false)

  // Получаем все уникальные категории и теги
  const allCategories = useMemo(() => {
    const categories = new Set(blogPosts.map((post) => post.category))
    return Array.from(categories)
  }, [])

  const allTags = useMemo(() => {
    const tags = new Set<string>()
    blogPosts.forEach((post) => {
      post.tags.forEach((tag) => tags.add(tag))
    })
    return Array.from(tags).sort()
  }, [])

  // Filterация и сортировка articles
  const filteredAndSortedPosts = useMemo(() => {
    let filtered = [...blogPosts]

    // Search по названию, описанию и тегам
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(
        (post) =>
          post.title.toLowerCase().includes(searchLower) ||
          post.excerpt.toLowerCase().includes(searchLower) ||
          post.tags.some((tag) => tag.toLowerCase().includes(searchLower))
      )
    }

    // Filter по категории
    if (filters.category) {
      filtered = filtered.filter((post) => post.category === filters.category)
    }

    // Filter по тегам
    if (filters.tags && filters.tags.length > 0) {
      filtered = filtered.filter((post) =>
        filters.tags!.some((filterTag) =>
          post.tags.some(
            (postTag) => postTag.toLowerCase() === filterTag.toLowerCase()
          )
        )
      )
    }

    // Sort
    const currentSortBy = filters.sortBy || 'date'
    filtered.sort((a, b) => {
      switch (currentSortBy) {
        case 'date':
          return (
            new Date(b.publishedAt).getTime() -
            new Date(a.publishedAt).getTime()
          )
        case 'popularity':
          const scoreA = (a.upvotes || 0) - (a.downvotes || 0)
          const scoreB = (b.upvotes || 0) - (b.downvotes || 0)
          return scoreB - scoreA
        case 'reactions':
          const reactionsA =
            a.reactions &&
            Object.values(a.reactions).reduce((sum, count) => sum + count, 0)
          const reactionsB =
            b.reactions &&
            Object.values(b.reactions).reduce((sum, count) => sum + count, 0)
          return (reactionsB || 0) - (reactionsA || 0)
        case 'readTime':
          const readTimeA = a.readTime || 0
          const readTimeB = b.readTime || 0
          return readTimeA - readTimeB // Сначала короткие articles
        default:
          return 0
      }
    })

    return filtered
  }, [filters])

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Blog Collab
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl">
            Articles from the HackPlatform team on technology, careers, working with data, and more
          </p>
        </div>

        {/* Блок поиска и фильтров */}
        <div className="mb-8 max-w-7xl">
          <div className="bg-white rounded-xl p-6 shadow-soft">
            <div className="space-y-4">
              {/* Search с кнопкой фильтрации */}
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search by title, description, or tags..."
                    value={filters.search}
                    onChange={(e) =>
                      setFilters({ ...filters, search: e.target.value })
                    }
                    className="pl-10"
                  />
                </div>
                <Button
                  variant={showFilters ? 'primary' : 'secondary'}
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setShowFilters(!showFilters)
                  }}
                  className="flex items-center gap-2"
                  type="button"
                >
                  <Filter className="w-4 h-4" />
                  Filters
                </Button>
              </div>

              {/* Filters */}
              {showFilters && (
                <div className="space-y-6 pt-4 border-t border-gray-200">
                  {/* Категории */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Category
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          setFilters({ ...filters, category: undefined })
                        }
                        className={`px-3 py-1.5 text-sm font-normal rounded-md border transition-colors ${
                          !filters.category
                            ? 'bg-primary text-white border-primary'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        All categories
                      </button>
                      {allCategories.map((category) => {
                        const isSelected = filters.category === category
                        return (
                          <button
                            key={category}
                            onClick={() =>
                              setFilters({
                                ...filters,
                                category:
                                  filters.category === category
                                    ? undefined
                                    : category,
                              })
                            }
                            className={`px-3 py-1.5 text-sm font-normal rounded-md border transition-colors ${
                              isSelected
                                ? 'bg-primary text-white border-primary'
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {category}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                      <TagIcon className="w-4 h-4" />
                      Tags
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {allTags.map((tag) => {
                        const isSelected = filters.tags?.includes(tag)
                        return (
                          <button
                            key={tag}
                            onClick={() => {
                              const currentTags = filters.tags || []
                              const newTags = currentTags.includes(tag)
                                ? currentTags.filter((t) => t !== tag)
                                : [...currentTags, tag]
                              setFilters({
                                ...filters,
                                tags: newTags.length > 0 ? newTags : undefined,
                              })
                            }}
                            className={`px-3 py-1.5 text-sm font-normal rounded-md border transition-colors ${
                              isSelected
                                ? 'bg-primary text-white border-primary'
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            #{tag}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Sort */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                      <ArrowUpDown className="w-4 h-4" />
                      Sort
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: 'By date', value: 'date' as SortOption },
                        {
                          label: 'By popularity',
                          value: 'popularity' as SortOption,
                        },
                        { label: 'By reactions', value: 'reactions' as SortOption },
                        { label: 'By read time', value: 'readTime' as SortOption },
                      ].map((sort) => {
                        const isSelected = filters.sortBy === sort.value
                        return (
                          <button
                            key={sort.value}
                            onClick={() =>
                              setFilters({
                                ...filters,
                                sortBy:
                                  filters.sortBy === sort.value
                                    ? undefined
                                    : sort.value,
                              })
                            }
                            className={`px-3 py-1.5 text-sm font-normal rounded-md border transition-colors ${
                              isSelected
                                ? 'bg-primary text-white border-primary'
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {sort.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Кнопки Clear и Apply */}
                  <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => {
                        setFilters({
                          search: '',
                          sortBy: 'date',
                        })
                      }}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Reset
                    </button>
                    <button
                      onClick={() => {
                        setShowFilters(false)
                      }}
                      className="px-4 py-2 text-sm font-medium text-white bg-primary border border-primary rounded-md hover:bg-primary-dark transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Результаты поиска */}
        {filteredAndSortedPosts.length > 0 ? (
          <>
            <div className="mb-6 text-sm text-gray-600">
              Articles found: {filteredAndSortedPosts.length}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSortedPosts.map((post) => (
                <BlogPostCard key={post.id} post={post} />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">No articles found</p>
            <Button
              variant="secondary"
              onClick={() =>
                setFilters({ search: '', category: undefined, tags: undefined, sortBy: 'date' })
              }
            >
              Reset фильтры
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
