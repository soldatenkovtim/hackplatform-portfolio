'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import { Competition } from '../types'
import { CompetitionCard } from './competition-card'
import { Button } from '@/shared/ui'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface CompetitionCarouselProps {
  title: string
  competitions: Competition[]
  emptyMessage?: string
  showViewAllButton?: boolean
  onViewAll?: () => void
}

export function CompetitionCarousel({ 
  title, 
  competitions, 
  emptyMessage = 'Нет соревнований в этой категории',
  showViewAllButton = false,
  onViewAll
}: CompetitionCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  const checkScrollability = useCallback(() => {
    if (!scrollContainerRef.current) return
    
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current
    setCanScrollLeft(scrollLeft > 0)
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10)
  }, [])

  useEffect(() => {
    checkScrollability()
    const container = scrollContainerRef.current
    if (container) {
      container.addEventListener('scroll', checkScrollability)
      window.addEventListener('resize', checkScrollability)
      return () => {
        container.removeEventListener('scroll', checkScrollability)
        window.removeEventListener('resize', checkScrollability)
      }
    }
  }, [checkScrollability, competitions.length])

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return
    
    const container = scrollContainerRef.current
    const scrollAmount = container.clientWidth * 0.8
    const targetScroll = direction === 'left' 
      ? container.scrollLeft - scrollAmount
      : container.scrollLeft + scrollAmount
    
    container.scrollTo({
      left: targetScroll,
      behavior: 'smooth'
    })
  }

  if (competitions.length === 0) {
    return (
      <div className="mb-12">
        <h2 
          className={`${interTight.className} text-2xl font-bold mb-6`}
          style={{
            color: '#FFF',
            fontFamily: 'Inter Tight, sans-serif',
            fontWeight: 400,
          }}
        >
          {title}
        </h2>
        <div className="text-center py-8" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
          {emptyMessage}
        </div>
      </div>
    )
  }

  return (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 
          className={`${interTight.className} text-2xl font-bold`}
          style={{
            color: '#FFF',
            fontFamily: 'Inter Tight, sans-serif',
            fontWeight: 400,
          }}
        >
          {title}
        </h2>
        <div className="flex items-center gap-3">
          <div className="flex gap-2">
            <button
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className="rounded-full p-2 transition-all"
              style={{
                backgroundColor: canScrollLeft ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                color: '#FFF',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                cursor: canScrollLeft ? 'pointer' : 'not-allowed',
                opacity: canScrollLeft ? 1 : 0.5,
              }}
              onMouseEnter={(e) => {
                if (canScrollLeft) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                }
              }}
              onMouseLeave={(e) => {
                if (canScrollLeft) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                }
              }}
              aria-label="Прокрутить влево"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className="rounded-full p-2 transition-all"
              style={{
                backgroundColor: canScrollRight ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                color: '#FFF',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                cursor: canScrollRight ? 'pointer' : 'not-allowed',
                opacity: canScrollRight ? 1 : 0.5,
              }}
              onMouseEnter={(e) => {
                if (canScrollRight) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
                }
              }}
              onMouseLeave={(e) => {
                if (canScrollRight) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                }
              }}
              aria-label="Прокрутить вправо"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          {showViewAllButton && onViewAll && (
            <button
              onClick={onViewAll}
              className="whitespace-nowrap px-4 py-2 text-sm font-medium rounded-lg transition-all"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                color: '#FFF',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
              }}
            >
              Посмотреть все
            </button>
          )}
        </div>
      </div>
      
      <div className="relative">
        <div
          ref={scrollContainerRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
        >
          {competitions.map((competition) => (
            <div
              key={competition.id}
              className="flex-shrink-0 w-full sm:w-[340px] lg:w-[380px]"
            >
              <CompetitionCard competition={competition} />
            </div>
          ))}
        </div>
        
        {/* Градиент для правого края */}
        {canScrollRight && (
          <div 
            className="absolute right-0 top-0 bottom-4 w-20 pointer-events-none"
            style={{
              background: 'linear-gradient(to left, #0D0512, transparent)',
            }}
          />
        )}
      </div>
    </div>
  )
}
