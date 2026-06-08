'use client'

import { useState } from 'react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { ArrowRight } from 'lucide-react'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

type TabKey = 'ratings' | 'medals' | 'tiers'

const tabs: { key: TabKey; label: string }[] = [
  { key: 'ratings', label: 'Рейтинги' },
  { key: 'medals', label: 'Медали' },
  { key: 'tiers', label: 'Тиры' },
]

interface TierInfo {
  name: string
  requirement: string
  icon: 'expert' | 'master' | 'grandmaster'
}

const tiers: TierInfo[] = [
  { name: 'Эксперт', requirement: '2 бронзовых или выше', icon: 'master' },
  { name: 'Мастер', requirement: '1 золотая, 2 серебрянные или выше', icon: 'expert' },
  { name: 'Грандмастер', requirement: '5 золотых, 1 серебрянная золотая в одиночку', icon: 'grandmaster' },
]

export function PointsCalculation() {
  const [activeTab, setActiveTab] = useState<TabKey>('ratings')

  return (
    <section className="points-section">
      <div className="points-content">
        {/* Heading section */}
        <div className="heading-section">
          <h2 className={`points-title ${interTight.className}`}>
            Как рассчитываются очки
          </h2>

          <div className="progress-card">
            <h3 className={`progress-title ${interTight.className}`}>
              Прогресс в треке соревнований
            </h3>
            
            <p className="progress-description">
              В треке Соревнований вы можете зарабатывать Очки и Медали занимая высокие позиции в рейтингах соревнований, которые имеют право на награды. Каждое соревнование четко указывает, присуждаются ли за него Очки и Медали, на вкладке обзора. Обычно соревнования категории &quot;Начало работы&quot;, &quot;Игровая площадка&quot; и &quot;Community&quot; не присуждают Очки и Медали.
            </p>

            <div className="flow-section">
              <div className="flow-items">
                <span className="flow-item">Место в рейтинге</span>
                <ArrowRight size={24} className="flow-arrow" />
                <span className="flow-item">Медали</span>
                <ArrowRight size={24} className="flow-arrow" />
                <span className="flow-item">Тиры</span>
              </div>
              
              <p className="flow-description">
                Высокие позиции в соревнованиях приводят к получению Медалей соревнований. Накопление Медалей соревнований приводит к статусу Тира в треке Соревнований
              </p>
            </div>
          </div>
        </div>

        {/* Tabs section */}
        <div className="tabs-section">
          <div className="tabs-control">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`tab-button ${activeTab === tab.key ? 'active' : ''}`}
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="tab-content">
          {activeTab === 'ratings' && (
            <>
              <h3 className={`tab-title ${interTight.className}`}>Рейтинги</h3>
              <p className="tab-description">
                Рейтинг основан на очках, которые со временем уменьшаются. Очки соревнований присуждаются на основе того, насколько хорошо команда выступила в соревновании, количества участников в команде и количества команд в соревновании.
                {'\n\n'}
                Алгоритм начисления очков соревнований не менялся с 13 мая 2015 года:
              </p>
              <div className="formula-input">
                <span>В этой формуле t - количество дней, прошедших с момента начисления очка.</span>
              </div>
            </>
          )}

          {activeTab === 'medals' && (
            <>
              <h3 className={`tab-title ${interTight.className}`}>Медали соревнований</h3>
              <p className="tab-description-short">
                Медали соревнований присуждаются за высокие результаты в соревнованиях. Количество медалей, присуждаемых за каждое соревнование, варьируется в зависимости от размера соревнования. Процентные расчеты округляются вниз.
                {'\n'}Например, соревнование с 9 командами не присуждает золотых медалей
              </p>
              
              <div className="medals-grid-wrapper">
                <div className="medals-grid">
                  {/* Header row */}
                  <div className="medals-header">
                  <div className="medals-col header-col">Медаль</div>
                  <div className="medals-col header-col">0-99 команд</div>
                  <div className="medals-col header-col">100-249 команд</div>
                  <div className="medals-col header-col">250 - 999 команд</div>
                  <div className="medals-col header-col">1000+ команд</div>
                </div>
                
                {/* Bronze row */}
                <div className="medals-row">
                  <div className="medals-col medal-name-col">
                    <div className="medal-badge">
                      <img src="/new-icons/bronze.png" alt="Бронза" />
                    </div>
                    <span>Бронза</span>
                  </div>
                  <div className="medals-col">Топ 40%</div>
                  <div className="medals-col">Топ 40%</div>
                  <div className="medals-col">Топ 100</div>
                  <div className="medals-col">Топ 10%</div>
                </div>
                
                {/* Silver row */}
                <div className="medals-row">
                  <div className="medals-col medal-name-col">
                    <div className="medal-badge medal-badge--silver">
                      <img src="/new-icons/silver.png" alt="Серебро" />
                    </div>
                    <span>Серебро</span>
                  </div>
                  <div className="medals-col">Топ 20%</div>
                  <div className="medals-col">Топ 20%</div>
                  <div className="medals-col">Топ 50</div>
                  <div className="medals-col">Топ 5%</div>
                </div>
                
                {/* Gold row */}
                <div className="medals-row last-row">
                  <div className="medals-col medal-name-col">
                    <div className="medal-badge">
                      <img src="/new-icons/gold.png" alt="Золото" />
                    </div>
                    <span>Золото</span>
                  </div>
                  <div className="medals-col">Топ 10%</div>
                  <div className="medals-col">Топ 10</div>
                  <div className="medals-col">Топ 10+0.2%</div>
                  <div className="medals-col">Топ 10+0.2%</div>
                </div>
                </div>
              </div>
              
              <div className="medals-footnote">
                <span className="footnote-bullet">•</span>
                <span>(Топ 10 + 0.2%) означает, что дополнительная золотая медаль будет присуждаться за каждые 500 дополнительных команд в соревновании. Например, соревнование с 500 командами присуждает золотые медали топ-11 командам, а соревнование с 5000 командами присуждает золотые медали топ-20 командам</span>
              </div>
            </>
          )}

          {activeTab === 'tiers' && (
            <>
              <h3 className={`tab-title ${interTight.className}`}>Тиры</h3>
              <p className="tab-description-short">
                Медали быстро накапливаются в Competitionsх, что приводит к тиру Эксперту и выше. Требования к медалям соревнований для каждого тира указаны ниже
              </p>
              <div className="tiers-list">
                {tiers.map((tier) => (
                  <div key={tier.name} className="tier-card">
                    <div className={`tier-icon${tier.icon === 'master' ? ' tier-icon--master' : ''}`}>
                      <img src={`/new-icons/${tier.icon}.png`} alt={tier.name} />
                    </div>
                    <div className="tier-info">
                      <span className="tier-name">{tier.name}</span>
                      <span className="tier-requirement">{tier.requirement}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .points-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 100px 155px;
          background: #0d0512;
          position: relative;
          overflow: hidden;
        }

        .points-section::before {
          content: '';
          position: absolute;
          top: -27%;
          left: 0;
          width: 100%;
          height: 127%;
          background-image: url('/hero-blocks/points-calculation-bg.png');
          background-size: 100% 100%;
          background-position: center;
          background-repeat: no-repeat;
          pointer-events: none;
          z-index: 0;
        }

        .points-content {
          display: flex;
          flex-direction: column;
          gap: 40px;
          align-items: center;
          width: 100%;
          max-width: 1130px;
          position: relative;
          z-index: 1;
        }

        .heading-section {
          display: flex;
          flex-direction: column;
          gap: 50px;
          align-items: center;
          justify-content: center;
          width: 100%;
        }

        .tabs-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
          width: 100%;
        }

        .points-title {
          color: #FFF;
          font-family: 'Inter Tight', sans-serif;
          font-size: 52px;
          font-weight: 400;
          line-height: 56px;
          letter-spacing: -1.04px;
          margin: 0;
          text-align: center;
        }

        /* Progress card */
        .progress-card {
          display: flex;
          flex-direction: column;
          width: 100%;
          background: #151519;
          border-radius: 8px;
          overflow: hidden;
        }

        .progress-title {
          color: #FFF;
          font-family: 'Inter Tight', sans-serif;
          font-size: 48px;
          font-weight: 400;
          line-height: 1.1;
          letter-spacing: -0.96px;
          margin: 0;
          padding: 40px 40px 0;
        }

        .progress-description {
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.17px;
          margin: 0;
          padding: 24px 40px 32px;
        }

        /* Flow section */
        .flow-section {
          background: rgba(0, 0, 0, 0.48);
          padding: 32px 40px 40px;
          border-radius: 0 0 8px 8px;
        }

        .flow-items {
          display: flex;
          align-items: center;
          gap: 24px;
          margin-bottom: 24px;
        }

        .flow-item {
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 28px;
          font-weight: 500;
          line-height: 32px;
          letter-spacing: -0.504px;
        }

        .flow-items :global(.flow-arrow) {
          color: rgba(255, 255, 255, 0.56);
          flex-shrink: 0;
        }

        .flow-description {
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.17px;
          margin: 0;
        }

        /* Tabs */
        .tabs-control {
          display: flex;
          width: 100%;
          height: 56px;
          padding: 4px;
          background: #151519;
          border-radius: 8px;
        }

        .tab-button {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 20px;
          background: transparent;
          border: none;
          border-radius: 6px;
          color: #FFF;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.08px;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .tab-button.active {
          background: #FFF;
          color: #1A1A1F;
          font-weight: 500;
          font-size: 16px;
          letter-spacing: -0.08px;
          border-radius: 6px;
        }

        /* Tab content */
        .tab-content {
          display: flex;
          flex-direction: column;
          gap: 17px;
          width: 100%;
          padding: 40px;
          background: #151519;
          border-radius: 8px;
        }

        .tab-title {
          color: #FFF;
          font-family: 'Inter Tight', sans-serif;
          font-size: 48px;
          font-weight: 400;
          line-height: 1.1;
          letter-spacing: -0.96px;
          margin: 0;
        }

        .tab-description {
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.17px;
          margin: 0;
          white-space: pre-wrap;
          max-width: 1042px;
        }

        .formula-input {
          display: flex;
          align-items: center;
          padding: 8px 16px;
          background: rgba(192, 192, 204, 0.16);
          border-radius: 8px;
          width: fit-content;
        }

        .formula-input span {
          color: #a4a4b2;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.128px;
          padding: 8px 0;
        }

        .tab-description-short {
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.28px;
          margin: 0 0 6px;
          max-width: 1050px;
        }

        /* Tiers */
        .tiers-list {
          display: flex;
          flex-direction: column;
          gap: 26px;
          width: 100%;
        }

        .tier-card {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 20px 40px;
          background: rgba(79, 79, 89, 0.26);
          border-radius: 8px;
          height: 130px;
        }

        /* Figma 321:24245 / 321:24257 — 90×90, img fill + object-cover */
        .tier-icon {
          position: relative;
          width: 90px;
          height: 90px;
          flex-shrink: 0;
          overflow: hidden;
        }

        .tier-icon img {
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
        }

        /* Figma 1489:7756 — «Мастер»: зум и смещение волны в том же 90×90 */
        .tier-icon--master img {
          width: 239.05%;
          height: 133.33%;
          max-width: none;
          left: -69.75%;
          top: -16.72%;
        }

        .tier-info {
          display: flex;
          flex-direction: column;
        }

        .tier-name {
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 24px;
          font-weight: 500;
          line-height: 28px;
          letter-spacing: -0.384px;
        }

        .tier-requirement {
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.28px;
        }

        /* Medals grid */
        .medals-grid-wrapper {
          width: 100%;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          margin-top: 10px;
        }

        .medals-grid {
          min-width: 700px;
          border-radius: 16px;
          overflow: hidden;
        }

        .medals-header {
          display: grid;
          grid-template-columns: 250px 1fr 1fr 1fr 1fr;
          background: rgba(79, 79, 89, 0.26);
          border-top-left-radius: 16px;
          border-top-right-radius: 16px;
        }

        .medals-row {
          display: grid;
          grid-template-columns: 250px 1fr 1fr 1fr 1fr;
          background: rgba(79, 79, 89, 0.26);
          border-top: 1px solid rgba(255, 255, 255, 0.15);
        }

        .medals-row.last-row {
          border-bottom-left-radius: 16px;
          border-bottom-right-radius: 16px;
        }

        .medals-col {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 50px 20px;
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.216px;
          border-left: 1px solid rgba(255, 255, 255, 0.15);
        }

        .medals-col:first-child {
          border-left: none;
        }

        .header-col {
          padding: 16px 20px;
          font-size: 18px;
        }

        .header-col:first-child {
          font-size: 20px;
          letter-spacing: -0.28px;
          justify-content: flex-start;
          padding-left: 60px;
        }

        .medal-name-col {
          justify-content: flex-start;
          gap: 10px;
          padding-left: 22px;
        }

        .medal-badge {
          width: 70px;
          height: 70px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .medal-badge img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        /* Figma 321:24361 — серебро с отражением как в макете */
        .medal-badge--silver img {
          transform: scaleY(-1) rotate(180deg);
        }

        .medal-name-col span {
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.28px;
        }

        .medals-footnote {
          display: flex;
          gap: 8px;
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.17px;
          margin-top: 20px;
        }

        .footnote-bullet {
          flex-shrink: 0;
        }

        /* Responsive */
        @media (max-width: 1200px) {
          .points-section {
            padding: 80px 40px;
          }

          .flow-items {
            flex-wrap: wrap;
            gap: 16px;
          }

          .flow-item {
            font-size: 22px;
          }
        }

        @media (max-width: 768px) {
          .points-section {
            padding: 60px 20px;
          }

          .points-title {
            font-size: 32px;
            line-height: 38px;
          }

          .progress-title,
          .tab-title {
            font-size: 28px;
            padding: 24px 20px 0;
          }

          .progress-description {
            padding: 16px 20px 24px;
            font-size: 15px;
          }

          .flow-section {
            padding: 24px 20px;
          }

          .flow-items {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }

          .flow-items :global(.flow-arrow) {
            transform: rotate(90deg);
          }

          .flow-item {
            font-size: 20px;
          }

          .flow-description {
            font-size: 15px;
          }

          .tabs-control {
            height: 48px;
          }

          .tab-button {
            font-size: 14px;
          }

          .tab-button.active {
            font-size: 14px;
          }

          .tab-content {
            padding: 24px 20px;
          }

          .tab-title {
            padding: 0;
          }

          .tab-description {
            font-size: 15px;
          }

          .formula-input {
            width: 100%;
          }

          .formula-input span {
            font-size: 14px;
          }

          .tab-description-short {
            font-size: 16px;
          }

          .tiers-list {
            gap: 16px;
          }

          .tier-card {
            padding: 16px 20px;
            height: auto;
            min-height: 100px;
          }

          .tier-icon {
            width: 60px;
            height: 60px;
          }

          .tier-name {
            font-size: 18px;
            line-height: 22px;
          }

          .tier-requirement {
            font-size: 14px;
            line-height: 18px;
          }

          .medals-grid-wrapper {
            margin-left: -20px;
            margin-right: -20px;
            padding-left: 20px;
            padding-right: 20px;
            width: calc(100% + 40px);
          }

          .medals-grid {
            min-width: 600px;
          }

          .medals-header,
          .medals-row {
            grid-template-columns: 140px 1fr 1fr 1fr 1fr;
          }

          .medals-col {
            font-size: 14px;
            padding: 24px 12px;
          }

          .header-col {
            padding: 12px;
            font-size: 13px;
          }

          .header-col:first-child {
            font-size: 14px;
            padding-left: 16px;
          }

          .medal-name-col {
            padding-left: 12px;
            gap: 8px;
          }

          .medal-badge {
            width: 50px;
            height: 50px;
          }

          .medal-name-col span {
            font-size: 14px;
          }

          .medals-footnote {
            font-size: 14px;
          }
        }

        @media (max-width: 639px) {
          .points-section {
            padding: 60px 20px;
          }

          .points-title {
            text-align: left;
            font-size: 30px;
            line-height: 1.1;
            letter-spacing: -0.6px;
          }
        }
      `}</style>
    </section>
  )
}
