'use client'

import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

export function PastCompetitions() {
  return (
    <section className="past-section">
      <div className="past-bg-container">
        <img
          src="/competitions/past-bg-container.svg"
          alt=""
          className="past-bg-container-img"
        />
      </div>

      <div className="past-inner">
        <h2 className={`past-title ${interTight.className}`}>
          Прошлые соревнования
        </h2>

        <div className="past-grid">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="past-card">
              <p className="card-empty-text">Нет доступных соревнований</p>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .past-section {
          position: relative;
          width: 100%;
          background: #0d0512;
          padding: 100px 0;
          overflow: hidden;
        }

        .past-bg-container {
          position: absolute;
          left: 36px;
          top: 62px;
          width: 1354px;
          height: 1436px;
          pointer-events: none;
          overflow: visible;
        }

        .past-bg-container-img {
          position: absolute;
          top: 0;
          left: -42.84%;
          right: -34.73%;
          bottom: -17.46%;
          width: 177.57%;
          height: 117.46%;
          max-width: none;
          display: block;
        }

        .past-inner {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 24px;
          max-width: 1130px;
          margin: 0 auto;
          padding: 0 20px;
          box-sizing: border-box;
        }

        @media (min-width: 640px) {
          .past-inner {
            padding: 0 24px;
          }
        }

        @media (min-width: 768px) {
          .past-inner {
            padding: 0 40px;
          }
        }

        .past-title {
          color: #FFF;
          font-size: 52px;
          font-style: normal;
          font-weight: 400;
          line-height: 56px;
          letter-spacing: -1.04px;
          margin: 0;
          padding-bottom: 20px;
          text-align: left;
          width: 100%;
        }

        .past-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          width: 100%;
        }

        .past-card {
          display: flex;
          align-items: center;
          justify-content: center;
          background: #151519;
          border-radius: 12px;
          overflow: hidden;
          height: 718px;
        }

        .card-empty-text {
          color: rgba(255, 255, 255, 0.4);
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          margin: 0;
        }

        @media (max-width: 900px) {
          .past-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .past-title {
            font-size: 36px;
            line-height: 42px;
          }

          .past-card {
            height: 400px;
          }
        }

        @media (max-width: 600px) {
          .past-section {
            padding: 60px 0;
          }

          .past-inner {
            align-items: stretch;
            padding: 0 20px;
          }

          .past-grid {
            grid-template-columns: 1fr;
          }

          .past-title {
            font-size: 30px;
            line-height: 1.1;
            letter-spacing: -0.6px;
            text-align: left;
            width: 100%;
          }
        }
      `}</style>
    </section>
  )
}
