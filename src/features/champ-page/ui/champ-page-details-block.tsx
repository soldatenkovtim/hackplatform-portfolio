'use client'

import { useMemo, useState } from 'react'
import { Competition } from '@/entities/competition'
import type { CompetitionType } from '@/entities/competition/types'
import {
  ChampDetailsTab,
  getChampDetailsContent,
} from '../model/champ-page-content'
import { ChampPageCredentialTab } from './champ-page-credential-tab'
import { ChampPageMobileAccessButton } from './champ-page-mobile-access-button'
import { ChampPageRatingTab } from './champ-page-rating-tab'
import { ChampPageRatingTabMobile } from './champ-page-rating-tab-mobile'
import { ChampPageRulesTab } from './champ-page-rules-tab'

type DetailsTab = ChampDetailsTab | 'credential'

function getEffectiveCredentialType(competition: Competition): CompetitionType | null {
  return competition.competitionType ?? null
}

function buildTabs(credentialType: CompetitionType | null): { key: DetailsTab; label: string; mobileHidden?: boolean }[] {
  const tabs: { key: DetailsTab; label: string; mobileHidden?: boolean }[] = [
    { key: 'description', label: 'Description' },
  ]

  if (credentialType) {
    tabs.push({
      key: 'credential',
      label: credentialType === 'algo' ? 'API' : 'Account',
      mobileHidden: true,
    })
  }

  tabs.push({ key: 'rules', label: 'Rules' })
  tabs.push({ key: 'rating', label: 'Rating' })

  return tabs
}



interface ChampPageDetailsBlockProps {
  competition: Competition
  /** Скрыть блок на мобилке (например, во время настройки регистрации) */
  hideOnMobile?: boolean
  /** На ПК сверху стоит таймер — убираем верхний отступ (его задаёт таймер). */
  countdownAbove?: boolean
  /** Bump to force credential tab to re-fetch after registration */
  credentialRefreshKey?: number
}

export function ChampPageDetailsBlock({
  competition,
  hideOnMobile = false,
  countdownAbove = false,
  credentialRefreshKey,
}: ChampPageDetailsBlockProps) {
  const credentialType = getEffectiveCredentialType(competition)
  const [activeTab, setActiveTab] = useState<DetailsTab>('description')
  const details = getChampDetailsContent(competition)
  const telegramLink = competition.telegramLink?.trim()
  const tabs = useMemo(() => buildTabs(credentialType), [credentialType])

  return (
    <section
      className={`champ-details${hideOnMobile ? ' champ-details--hidden-mobile' : ''}${countdownAbove ? ' champ-details--with-countdown' : ''}`}
      data-node-id="2182:45442"
    >
      <div className="champ-details-inner">
        <div className="champ-segmented" data-node-id="2182:45443">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`champ-segment${activeTab === tab.key ? ' champ-segment-active' : ''}${tab.mobileHidden ? ' champ-segment--mobile-hidden' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="champ-details-body">
          <div style={{ display: activeTab === 'description' ? undefined : 'none' }}>
            {credentialType ? (
              <div className="mob-access-wrapper">
                <ChampPageMobileAccessButton
                  competition={competition}
                  refreshKey={credentialRefreshKey}
                />
              </div>
            ) : null}
            <div className="champ-details-grid" data-node-id="2182:45447">
              <div className="champ-details-col champ-details-col-left">
                <div className="champ-field">
                  <p className="champ-field-label">Organizer</p>
                  <p className="champ-field-value">{details.organizer}</p>
                </div>
                <div className="champ-description-block">
                  <p className="champ-field-label">Description</p>
                  <p className="champ-description-text">{details.description}</p>
                </div>
                {telegramLink ? (
                  <div className="champ-telegram-block" data-node-id="2735:19142">
                    <p className="champ-field-label">Telegram group</p>
                    <a
                      href={telegramLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="champ-telegram-btn"
                    >
                      Go to
                    </a>
                  </div>
                ) : null}
              </div>

              <div className="champ-details-col champ-details-col-mid">
                <div className="champ-field">
                  <p className="champ-field-label">Prize pool</p>
                  <p className="champ-field-value">{details.prizePool}</p>
                </div>
                {details.equivalent ? (
                  <div className="champ-field">
                    <p className="champ-field-label">Equivalent</p>
                    <p className="champ-field-value">{details.equivalent}</p>
                  </div>
                ) : null}
                <div className="champ-field">
                  <p className="champ-field-label">Winners</p>
                  <p className="champ-field-value">{details.winners}</p>
                </div>
              </div>

              <div className="champ-details-col champ-details-col-right">
                <div className="champ-field">
                  <p className="champ-field-label">Start date</p>
                  <p className="champ-field-value">{details.startDate}</p>
                </div>
                <div className="champ-field">
                  <p className="champ-field-label">End date</p>
                  <p className="champ-field-value">{details.endDate}</p>
                </div>
                <div className="champ-field">
                  <p className="champ-field-label">Participants</p>
                  <p className="champ-field-value">{details.participants}</p>
                </div>
              </div>
            </div>
          </div>

          {credentialType ? (
            <div style={{ display: activeTab === 'credential' ? undefined : 'none' }}>
              <ChampPageCredentialTab competition={competition} refreshKey={credentialRefreshKey} />
            </div>
          ) : null}

          <div style={{ display: activeTab === 'rules' ? undefined : 'none' }}>
            <ChampPageRulesTab competition={competition} />
          </div>

          <div style={{ display: activeTab === 'rating' ? undefined : 'none' }}>
            <div className="champ-rating-tab">
              <div className="champ-rating-tab-desktop">
                <ChampPageRatingTab competition={competition} />
              </div>
              <ChampPageRatingTabMobile competition={competition} />
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .champ-details {
          width: 100%;
          background-color: #000;
          padding: 100px 0;
          box-sizing: border-box;
        }

        .champ-details-inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          max-width: 1130px;
          margin: 0 auto;
          padding: 0;
          box-sizing: border-box;
        }

        .champ-segmented {
          display: flex;
          align-items: center;
          width: 100%;
          height: 56px;
          padding: 4px;
          background: #151519;
          border-radius: 8px;
          box-sizing: border-box;
          overflow: hidden;
        }

        .champ-segment {
          flex: 1 1 0;
          min-width: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 20px;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: #fff;
          font-family: Inter, sans-serif;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.08px;
          cursor: pointer;
          transition: background-color 0.2s ease, color 0.2s ease;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .champ-segment-active {
          background: #fff;
          color: #1a1a1f;
        }

        .champ-details-body {
          width: 100%;
          padding: 40px 0 0;
          box-sizing: border-box;
        }

        .champ-details-grid {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 24px;
          width: 100%;
          min-height: 340px;
        }

        .champ-details-col {
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
        }

        .champ-details-col-left {
          width: 360px;
          max-width: 100%;
          gap: 12px;
        }

        .champ-details-col-mid,
        .champ-details-col-right {
          width: 370px;
          max-width: 100%;
          gap: 40px;
        }

        .champ-field {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .champ-description-block {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .champ-field-label {
          margin: 0;
          color: #ffffff;
          font-family: Inter, sans-serif;
          font-size: 24px;
          font-weight: 500;
          line-height: 28px;
          letter-spacing: -0.384px;
        }

        .champ-field-value {
          margin: 0;
          color: rgba(255, 255, 255, 0.56);
          font-family: Inter, sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.28px;
        }

        .champ-description-text {
          margin: 0;
          max-width: 302px;
          color: rgba(255, 255, 255, 0.56);
          font-family: Inter, sans-serif;
          font-size: 18px;
          font-weight: 400;
          line-height: 1.3;
          letter-spacing: 0;
        }

        .champ-tab-placeholder {
          margin: 0;
          padding: 40px 0;
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          line-height: 1.3;
          text-align: center;
        }

        .champ-rating-tab {
          width: 100%;
          padding-top: 0;
        }

        .champ-telegram-block {
          display: flex;
          flex-direction: column;
          gap: 20px;
          align-items: flex-start;
        }

        .champ-telegram-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 160px;
          height: 42px;
          padding: 10px 24px;
          border: none;
          border-radius: 8px;
          background: #fff;
          color: #1a1a1f;
          font-family: Inter, sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          text-align: center;
          white-space: nowrap;
          box-sizing: border-box;
          cursor: pointer;
          text-decoration: none;
          transition: opacity 0.2s ease;
        }

        .champ-telegram-btn:hover {
          opacity: 0.85;
        }

        @media (min-width: 768px) {
          .champ-details-inner {
            max-width: none;
            margin: 0;
            padding: 0 40px 0 155px;
          }

          .champ-details--with-countdown {
            padding-top: 0;
          }
        }

        @media (max-width: 1100px) {
          .champ-details-grid {
            flex-direction: column;
            align-items: flex-start;
            min-height: 0;
          }

          .champ-details-col-left,
          .champ-details-col-mid,
          .champ-details-col-right {
            width: 100%;
          }

          .champ-details-col-mid,
          .champ-details-col-right {
            gap: 24px;
          }

          .champ-description-text {
            max-width: 100%;
          }
        }

        .mob-access-wrapper {
          display: none;
        }

        @media (max-width: 767px) {
          .mob-access-wrapper {
            display: block;
            width: 100%;
            margin-bottom: 32px;
          }

          .champ-segment--mobile-hidden {
            display: none;
          }

          .champ-details--hidden-mobile {
            display: none;
          }

          .champ-rating-tab-desktop {
            display: none;
          }

          .champ-details {
            padding: 30px 0 30px;
          }

          .champ-details-inner {
            align-items: flex-start;
            padding-left: 0;
            padding-right: 0;
          }

          .champ-segmented {
            box-sizing: border-box;
            flex-shrink: 0;
            margin-left: 20px;
            margin-right: 20px;
            width: calc(100% - 40px);
          }

          .champ-details-body {
            box-sizing: border-box;
            margin-left: 20px;
            margin-right: 20px;
            width: calc(100% - 40px);
          }

          .champ-segment {
            padding: 12px 10px;
            font-size: 16px;
            font-weight: 500;
            line-height: 24px;
            letter-spacing: -0.08px;
          }

          .champ-details-body {
            padding: 30px 0 0;
          }

          .champ-details-grid {
            gap: 32px;
            min-height: 0;
          }

          .champ-details-col-left,
          .champ-details-col-mid,
          .champ-details-col-right {
            gap: 24px;
          }

          .champ-field {
            gap: 8px;
          }

          .champ-description-block {
            gap: 8px;
          }

          .champ-field-label {
            font-size: 24px;
            font-weight: 500;
            line-height: 28px;
            letter-spacing: -0.384px;
          }

          .champ-field-value {
            font-size: 14px;
            font-weight: 400;
            line-height: 20px;
            letter-spacing: -0.056px;
          }

          .champ-description-text {
            font-size: 14px;
            font-weight: 400;
            line-height: 20px;
            letter-spacing: -0.056px;
            max-width: 100%;
          }

          .champ-telegram-block {
            gap: 16px;
          }
        }
      `}</style>
    </section>
  )
}
