'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Competition } from '../types'
import { Clock, Users, DollarSign } from 'lucide-react'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface PastCompetitionsSectionProps {
  competitions: Competition[]
}

function getDaysAgo(endDate: string): string {
  const end = new Date(endDate)
  const now = new Date()
  const diff = now.getTime() - end.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (days < 0) return ''
  if (days === 0) return 'Завершено сегодня'
  if (days === 1) return 'Завершено 1 день назад'
  if (days < 5) return `Завершено ${days} дня назад`
  return `Завершено ${days} дней назад`
}

function PastCompetitionCard({ competition }: { competition: Competition }) {
  const daysAgo = getDaysAgo(competition.endDate)
  
  return (
    <Link href={`/competitions/${competition.id}`} className="past-card" style={{ textDecoration: 'none' }}>
      <div className="past-card-image">
        <img 
          src={competition.iconUrl || '/competitions/unicorn.png'} 
          alt={competition.title}
        />
      </div>
      
      <div className="past-card-content">
        <div className="past-card-text">
          <h3 className="past-card-title">{competition.title}</h3>
          <p className="past-card-description">{competition.shortDescription}</p>
        </div>
        
        <div className="past-card-meta">
          <div className="past-card-meta-item">
            <Clock size={16} />
            <span>{daysAgo || 'Завершено'}</span>
          </div>
          <div className="past-card-meta-item">
            <Users size={16} />
            <span>{competition.participantsCount} Участников</span>
          </div>
          {competition.prize && (
            <div className="past-card-meta-item">
              <DollarSign size={16} />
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
            background: 'rgba(192, 192, 204, 0.24)',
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
            e.currentTarget.style.background = 'rgba(192, 192, 204, 0.4)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(192, 192, 204, 0.24)'
          }}
        >
          Learn more
        </Link>
      </div>
      
      <style jsx>{`
        :global(.past-card) {
          display: flex;
          flex-direction: column;
          background: #161218;
          border-radius: 12px;
          overflow: hidden;
          height: 100%;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }
        
        :global(.past-card:hover) {
          background: #1e1a20;
        }
        
        .past-card-image {
          width: 100%;
          height: 350px;
          overflow: hidden;
        }
        
        .past-card-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top center;
        }
        
        .past-card-content {
          display: flex;
          flex-direction: column;
          gap: 36px;
          padding: 24px 24px 28px;
          flex: 1;
        }
        
        .past-card-text {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .past-card-title {
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.28px;
          margin: 0;
        }
        
        .past-card-description {
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 15px;
          font-weight: 400;
          line-height: 22px;
          letter-spacing: -0.09px;
          margin: 0;
        }
        
        .past-card-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 12px 40px;
        }
        
        .past-card-meta-item {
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
        
        @media (max-width: 768px) {
          .past-card-image {
            height: 350px;
          }
          
          .past-card-content {
            gap: 36px;
            padding: 24px 24px 28px;
          }
          
          .past-card-title {
            font-size: 20px;
            line-height: 24px;
          }
          
          .past-card-description {
            font-size: 15px;
            line-height: 22px;
          }
          
          .past-card-meta-item {
            font-size: 18px;
          }
        }
      `}</style>
    </Link>
  )
}

export function PastCompetitionsSection({ competitions }: PastCompetitionsSectionProps) {
  const [showAll, setShowAll] = useState(false)
  
  const now = new Date()
  const pastCompetitions = competitions.filter(comp => {
    const endDate = new Date(comp.endDate)
    return endDate < now || comp.status === 'closed' || comp.status === 'reviewing'
  })
  
  const displayedCompetitions = showAll ? pastCompetitions : pastCompetitions.slice(0, 6)

  return (
    <section className="past-section">
      {/* Decorative gradient spot */}
      <div className="past-gradient-spot" />
      
      <div className="past-content">
        <h2 className={`past-title ${interTight.className}`}>
          Прошлые соревнования
        </h2>
        
        {pastCompetitions.length === 0 ? (
          <div className="empty-state">
            <p>Пока нет завершенных соревнований</p>
          </div>
        ) : (
          <div className="past-grid">
            {displayedCompetitions.map((competition) => (
              <PastCompetitionCard key={competition.id} competition={competition} />
            ))}
          </div>
        )}
        
        {pastCompetitions.length > 6 && !showAll && (
          <button 
            onClick={() => setShowAll(true)}
            className="more-button"
            type="button"
          >
            Show more
          </button>
        )}
        
        {showAll && pastCompetitions.length > 6 && (
          <p className="no-more-message">
            Это все прошлые соревнования
          </p>
        )}
      </div>
      
      <style jsx>{`
        .past-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 100px 40px;
          background: #0B0B0B;
          position: relative;
          overflow: hidden;
        }
        
        .past-gradient-spot {
          position: absolute;
          width: 120%;
          height: 280px;
          left: -10%;
          top: 50%;
          transform: translateY(-50%) rotate(-8deg);
          background: linear-gradient(90deg, #321242 0%, #994B69 31%, #F3A8AF 52.15%, #FFE7CB 59.05%, #FFF3EC 67.18%);
          filter: blur(90.315px);
          opacity: 0.7;
          pointer-events: none;
          z-index: 0;
        }
        
        .past-content {
          display: flex;
          flex-direction: column;
          gap: 20px;
          align-items: center;
          width: 100%;
          max-width: 1130px;
          position: relative;
          z-index: 1;
        }
        
        .past-title {
          color: #FFF;
          font-family: 'Inter Tight', sans-serif;
          font-size: 52px;
          font-weight: 400;
          line-height: 56px;
          letter-spacing: -1.04px;
          margin: 0;
          text-align: center;
          padding-bottom: 20px;
        }
        
        .past-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 36px;
          width: 100%;
        }
        
        .empty-state {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          padding: 60px 20px;
          background: #161218;
          border-radius: 12px;
        }
        
        .empty-state p {
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 400;
          line-height: 24px;
          margin: 0;
          text-align: center;
        }
        
        .more-button {
          display: flex;
          padding: 12px 16px;
          justify-content: center;
          align-items: center;
          background: rgba(192, 192, 204, 0.24);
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
          margin-top: 20px;
        }
        
        .more-button:hover {
          background: rgba(192, 192, 204, 0.4);
        }
        
        .no-more-message {
          margin: 20px 0 0;
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          line-height: 24px;
          text-align: center;
        }
        
        @media (max-width: 1200px) {
          .past-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 24px;
          }
        }
        
        @media (max-width: 768px) {
          .past-section {
            padding: 60px 20px;
          }
          
          .past-title {
            font-size: 32px;
            line-height: 38px;
            letter-spacing: -0.64px;
          }
          
          .past-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }
        }

        @media (max-width: 639px) {
          .past-section {
            padding: 60px 20px;
          }

          .past-title {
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
