'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

export default function ConsentPersonalDataError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div style={{ backgroundColor: '#0D0512', minHeight: '100vh' }}>
      <section className="error-section">
        <div className="error-bg" />
        <div className="error-content">
          <div className="error-text">
            <h1 className={`error-title ${interTight.className}`}>Error</h1>
            <div className="error-info">
              <h2 className="error-heading">Error загрузки страницы</h2>
              <p className="error-description">
                Не удалось загрузить согласие на обработку персональных данных.<br />
                Попробуйте обновить страницу
              </p>
            </div>
          </div>
          <div className="error-buttons">
            <Link 
              href="/" 
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px 32px',
                borderRadius: '8px',
                fontFamily: 'Inter, sans-serif',
                fontSize: '17px',
                fontWeight: 600,
                letterSpacing: '-0.204px',
                lineHeight: '24px',
                cursor: 'pointer',
                textDecoration: 'none',
                background: '#27272A',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#fff',
              }}
            >
              Домой
            </Link>
            <button 
              onClick={reset}
              className="error-btn error-btn-primary"
            >
              Попробовать снова
            </button>
          </div>
        </div>
      </section>

      <style jsx>{`
        .error-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 700px;
          height: 852px;
          padding: 40px;
          position: relative;
          gap: 112px;
        }

        .error-bg {
          position: absolute;
          inset: 0;
          background-image: url('/hero-blocks/statistics-hero.png');
          background-size: cover;
          background-position: center;
          opacity: 0.23;
          pointer-events: none;
        }

        .error-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          max-width: 1130px;
          width: 100%;
          position: relative;
          z-index: 1;
          gap: 80px;
        }

        .error-text {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 40px;
          max-width: 750px;
          text-align: center;
        }

        .error-title {
          font-size: 64px;
          font-weight: 400;
          color: #fff;
          letter-spacing: -2.56px;
          line-height: 1;
          margin: 0;
        }

        .error-info {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
        }

        .error-heading {
          font-family: 'Inter', sans-serif;
          font-size: 24px;
          font-weight: 500;
          color: #fff;
          letter-spacing: -0.32px;
          line-height: 1.2;
          margin: 0;
        }

        .error-description {
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 500;
          color: rgba(255, 255, 255, 0.56);
          letter-spacing: -0.2px;
          line-height: 1.6;
          margin: 0;
        }

        .error-buttons {
          display: flex;
          gap: 20px;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
        }

        .error-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px 32px;
          border-radius: 8px;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          letter-spacing: -0.204px;
          line-height: 24px;
          cursor: pointer;
          transition: opacity 0.2s ease, transform 0.2s ease;
          text-decoration: none;
          border: none;
        }

        .error-btn:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }

        .error-btn-primary {
          background: linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%);
          color: #fff;
        }

        .error-btn-secondary {
          background: rgba(79, 79, 89, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.2) !important;
          color: #fff;
        }

        @media (min-width: 768px) {
          .error-title {
            font-size: 96px;
          }

          .error-heading {
            font-size: 32px;
          }

          .error-description {
            font-size: 20px;
          }
        }

        @media (max-width: 480px) {
          .error-section {
            padding: 24px 16px;
            gap: 60px;
          }

          .error-content {
            gap: 40px;
          }

          .error-title {
            font-size: 48px;
          }

          .error-heading {
            font-size: 20px;
          }

          .error-description {
            font-size: 14px;
          }

          .error-buttons {
            flex-direction: column;
            width: 100%;
          }

          .error-btn {
            width: 100%;
            padding: 14px 24px;
            font-size: 15px;
          }
        }
      `}</style>
    </div>
  )
}
