'use client'

import { Inter_Tight } from '@/shared/lib/app-fonts'
import { cn } from '@/shared/lib/utils'
import { Competition } from '@/entities/competition'
import { getChampRulesSections } from '../model/champ-rules-content'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface ChampPageRulesTabProps {
  competition: Competition
}

export function ChampPageRulesTab({ competition }: ChampPageRulesTabProps) {
  const sections = getChampRulesSections(competition)

  return (
    <div className="champ-rules" data-node-id="2182:45537">
      <h2 className={cn('champ-rules-title', interTight.className)} data-node-id="2182:45538">
        Competition rules
      </h2>

      {sections.length === 0 ? (
        <p className="champ-rules-empty">
          Rules have not been published yet. The organizer will add them in the admin panel.
        </p>
      ) : null}

      <div className="champ-rules-sections" data-node-id="2182:45539">
        {sections.map((section, sectionIdx) => (
          <div key={section.title} className="champ-rules-section">
            <h3 className="champ-rules-section-title">
              <span className="champ-rules-section-num">{sectionIdx + 1}.{' '}</span>
              {section.title}
            </h3>
            <p className="champ-rules-section-body">
              {section.parts.map((part, index) =>
                part.type === 'link' ? (
                  <a
                    key={`${section.title}-link-${index}`}
                    href={part.href}
                    className="champ-rules-link"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {part.label}
                  </a>
                ) : (
                  <span key={`${section.title}-text-${index}`}>{part.value}</span>
                )
              )}
            </p>
          </div>
        ))}
      </div>

      <style jsx>{`
        .champ-rules {
          display: flex;
          flex-direction: column;
          gap: 25px;
          width: 100%;
        }

        .champ-rules-empty {
          margin: 0;
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          line-height: 24px;
        }

        .champ-rules-title {
          margin: 0;
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 28px;
          font-weight: 500;
          line-height: 32px;
          letter-spacing: -0.504px;
        }

        .champ-rules-sections {
          display: flex;
          flex-direction: column;
          gap: 25px;
          width: 100%;
        }

        .champ-rules-section {
          display: flex;
          flex-direction: column;
          gap: 0;
          width: 100%;
        }

        .champ-rules-section-title {
          margin: 0;
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 24px;
          font-weight: 600;
          line-height: 32px;
          letter-spacing: -0.4px;
        }

        .champ-rules-section-body {
          margin: 0;
          color: rgba(255, 255, 255, 0.82);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.2px;
          white-space: pre-wrap;
        }

        :global(.champ-rules-link) {
          background: linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          text-decoration: underline;
          text-decoration-color: #EF5541;
          text-underline-position: from-font;
        }

        :global(.champ-rules-link:hover) {
          opacity: 0.85;
        }

        @media (max-width: 767px) {
          .champ-rules {
            gap: 32px;
          }

          .champ-rules-title {
            font-size: 30px;
            font-weight: 400;
            line-height: 1.1;
            letter-spacing: -0.6px;
          }

          .champ-rules-sections {
            gap: 24px;
          }

          .champ-rules-section {
            gap: 8px;
          }

          .champ-rules-section-title {
            font-size: 20px;
            font-weight: 500;
            line-height: 24px;
            letter-spacing: -0.28px;
          }

          .champ-rules-section-body {
            font-size: 14px;
            font-weight: 400;
            line-height: 1.4;
            letter-spacing: -0.14px;
            color: #6f6f7c;
          }
        }
      `}</style>
    </div>
  )
}
