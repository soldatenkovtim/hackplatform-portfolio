'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Competition, CompetitionCategory } from '../types'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

type TabKey = 'active' | 'algo' | 'product' | 'ml' | 'closed'

interface Tab {
  key: TabKey
  label: string
  category?: CompetitionCategory
}

const tabs: Tab[] = [
  { key: 'active', label: 'Активные соревнования' },
  { key: 'algo', label: 'Algo Challenges', category: 'algo' },
  { key: 'product', label: 'Продуктовые соревнования', category: 'product' },
  { key: 'ml', label: 'ML Competition', category: 'ml' },
  { key: 'closed', label: 'Законченные', category: 'recently-closed' },
]

interface CompetitionsTabsSectionProps {
  competitions: Competition[]
  onShowMore?: () => void
}

// Вычисление оставшихся дней
function getDaysRemaining(endDate: string): string {
  const end = new Date(endDate)
  const now = new Date()
  const diff = end.getTime() - now.getTime()
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
  
  if (days < 0) return 'Завершено'
  if (days === 0) return 'Последний день'
  if (days === 1) return '1 день осталось'
  if (days < 5) return `${days} дня осталось`
  return `${days} дней осталось`
}

function CompetitionGridCard({ competition }: { competition: Competition }) {
  const daysRemaining = getDaysRemaining(competition.endDate)
  
  return (
    <Link href={`/competitions/${competition.id}`} className="grid-card" style={{ textDecoration: 'none' }}>
      {/* Image */}
      <div className="grid-card-image">
        <img 
          src={competition.iconUrl || '/competitions/unicorn.png'} 
          alt={competition.title}
        />
      </div>
      
      {/* Content */}
      <div className="grid-card-content">
        <h3 className="grid-card-title">{competition.title}</h3>
        
        <div className="grid-card-meta">
          <div className="grid-card-meta-item">
            <img src="/new-icons/clock-filled.svg" alt="" className="meta-icon" />
            <span>{daysRemaining}</span>
          </div>
          <div className="grid-card-meta-item">
            <img src="/new-icons/person-filled.svg" alt="" className="meta-icon" />
            <span>{competition.participantsCount} Участников</span>
          </div>
          {competition.prize && (
            <div className="grid-card-meta-item">
              <img src="/new-icons/ruble-circle.svg" alt="" className="meta-icon" />
              <span>{competition.prize}</span>
            </div>
          )}
        </div>
        
        <Link 
          href={`/competitions/${competition.id}`}
          style={{
            display: 'flex',
            padding: '12px 16px',
            justifyContent: 'center',
            alignItems: 'center',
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
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(79, 79, 89, 0.4)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(79, 79, 89, 0.24)'
          }}
        >
          Learn more
        </Link>
      </div>
      
      <style jsx>{`
        :global(.grid-card) {
          display: flex;
          flex-direction: column;
          background: #161218;
          border-radius: 12px;
          overflow: hidden;
          height: 100%;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }
        
        :global(.grid-card:hover) {
          background: #1e1a20;
        }
        
        .grid-card-image {
          width: 100%;
          height: 350px;
          overflow: hidden;
        }
        
        .grid-card-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top center;
        }
        
        .grid-card-content {
          display: flex;
          flex-direction: column;
          gap: 36px;
          padding: 24px 24px 28px;
        }
        
        .grid-card-title {
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 24px;
          font-weight: 500;
          line-height: 28px;
          letter-spacing: -0.384px;
          margin: 0;
        }
        
        .grid-card-meta {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .grid-card-meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.216px;
        }
        
        :global(.grid-card-meta-item .meta-icon) {
          width: 20px;
          height: 20px;
          flex-shrink: 0;
          opacity: 0.56;
        }
        
        @media (max-width: 768px) {
          .grid-card-image {
            height: 350px;
          }
          
          .grid-card-content {
            gap: 36px;
            padding: 24px 24px 28px;
          }
          
          .grid-card-title {
            font-size: 24px;
            line-height: 28px;
          }
          
          .grid-card-meta-item {
            font-size: 18px;
          }
        }
      `}</style>
    </Link>
  )
}

export function CompetitionsTabsSection({ competitions, onShowMore }: CompetitionsTabsSectionProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('active')
  const [moreClicked, setMoreClicked] = useState(false)

  // При переключении вкладки сбрасываем кнопку «Больше» и прокручиваем к кнопке
  const handleTabChange = (tab: TabKey, buttonEl: HTMLButtonElement | null) => {
    setActiveTab(tab)
    setMoreClicked(false)
    
    // Прокручиваем к выбранной кнопке
    if (buttonEl) {
      buttonEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    }
  }
  
  // Функция для удаления дубликатов по названию
  const removeDuplicates = (items: Competition[]): Competition[] => {
    const seen = new Set<string>()
    return items.filter(item => {
      if (seen.has(item.title)) return false
      seen.add(item.title)
      return true
    })
  }

  // Filterация соревнований по активному табу
  const now = new Date()
  const filteredCompetitions = removeDuplicates(competitions.filter(comp => {
    const endDate = new Date(comp.endDate)
    const isEnded = endDate < now
    
    if (activeTab === 'active') {
      // Активные - только открытые/скоро И не завершённые по дате
      return !isEnded && (comp.status === 'open' || comp.status === 'upcoming')
    }
    if (activeTab === 'closed') {
      // Законченные - закрытые ИЛИ завершённые по дате
      return isEnded || comp.status === 'closed' || comp.status === 'reviewing'
    }
    const tab = tabs.find(t => t.key === activeTab)
    return tab?.category ? comp.category === tab.category : true
  }))

  const handleMore = () => {
    setMoreClicked(true)
    onShowMore?.()
  }

  return (
    <section className="tabs-section">
      <div className="tabs-content">
        {/* Header with title and tabs */}
        <div className="tabs-header">
          <h2 className={`tabs-title ${interTight.className}`}>
            Активные соревнования
          </h2>
          
          {/* Segmented control */}
          <div className="segmented-control">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={(e) => handleTabChange(tab.key, e.currentTarget)}
                className={`segment-button ${activeTab === tab.key ? 'active' : ''}`}
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        
        {/* Competition cards grid — при клике «Больше» показываем все */}
        <div className="competitions-grid">
          {filteredCompetitions.length > 0 ? (
            (moreClicked ? filteredCompetitions : filteredCompetitions.slice(0, 6)).map((competition) => (
              <CompetitionGridCard key={competition.id} competition={competition} />
            ))
          ) : (
            <div className="empty-state">
              Нет соревнований в этой категории
            </div>
          )}
        </div>
        
        {/* Кнопка «Больше» → клик → раскрываются все карточки → кнопка пропадает → надпись; сброс при смене вкладки */}
        {filteredCompetitions.length > 0 && (
          !moreClicked ? (
            <button 
              onClick={handleMore}
              className="more-button"
              type="button"
            >
              Больше соревнований
            </button>
          ) : (
            <p className="no-more-message">
              Пока что нет других соревнований
            </p>
          )
        )}
      </div>
      
      <style jsx>{`
        .tabs-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 100px 40px;
          background: #0B0B0B;
        }
        
        .tabs-content {
          display: flex;
          flex-direction: column;
          gap: 40px;
          align-items: center;
          width: 100%;
          max-width: 1130px;
        }
        
        .tabs-header {
          display: flex;
          flex-direction: column;
          gap: 30px;
          align-items: center;
          width: 100%;
        }
        
        .tabs-title {
          color: #FFF;
          font-family: 'Inter Tight', sans-serif;
          font-size: 52px;
          font-weight: 400;
          line-height: 56px;
          letter-spacing: -1.04px;
          margin: 0;
          text-align: center;
        }
        
        .segmented-control {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          max-width: 1130px;
          height: 50px;
          padding: 4px;
          background: #1C1C1C;
          border-radius: 8px;
          overflow-x: auto;
        }
        
        .segment-button {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 16px;
          background: transparent;
          border: none;
          border-radius: 7px;
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 400;
          line-height: 18px;
          letter-spacing: -0.08px;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }
        
        .segment-button:first-child {
          font-size: 16px;
        }
        
        .segment-button:hover:not(.active) {
          background: rgba(255, 255, 255, 0.05);
        }
        
        .segment-button.active {
          background: #FFF;
          color: #1A1A1F;
          box-shadow: 0px 2px 20px 0px rgba(0, 0, 0, 0.06);
        }
        
        .competitions-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 36px;
          width: 100%;
        }
        
        .empty-state {
          grid-column: 1 / -1;
          text-align: center;
          padding: 60px 20px;
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 18px;
        }
        
        .more-button {
          display: flex;
          padding: 12px 16px;
          justify-content: center;
          align-items: center;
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
        }
        
        .more-button:hover {
          background: rgba(79, 79, 89, 0.4);
        }
        
        .no-more-message {
          margin: 0;
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          line-height: 24px;
          text-align: center;
        }
        
        /* Responsive */
        @media (max-width: 1200px) {
          .competitions-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 24px;
          }
        }
        
        @media (max-width: 768px) {
          .tabs-section {
            padding: 60px 20px;
          }
          
          .tabs-title {
            font-size: 32px;
            line-height: 38px;
            letter-spacing: -0.64px;
          }
          
          .segmented-control {
            width: 100%;
            max-width: 100%;
            height: auto;
            padding: 4px;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            -ms-overflow-style: none;
          }
          
          .segmented-control::-webkit-scrollbar {
            display: none;
          }
          
          .segment-button {
            flex: 0 0 auto;
            padding: 10px 16px;
            font-size: 14px;
          }
          
          .segment-button:first-child {
            font-size: 14px;
          }
          
          .competitions-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }
        }

        @media (max-width: 639px) {
          .tabs-section {
            padding: 60px 20px;
          }

          .tabs-title {
            text-align: left;
            font-size: 30px;
            line-height: 1.1;
            letter-spacing: -0.6px;
            width: 100%;
          }
        }
      `}</style>
    </section>
  )
}
