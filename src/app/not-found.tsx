'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Header } from '@/widgets'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

export default function NotFound() {
  const router = useRouter()

  const handleRefresh = () => {
    router.refresh()
    window.location.reload()
  }

  return (
    <div className="nf-page">
      <Header />
      <section className="nf-section">
        <div className="nf-bg" aria-hidden>
          <img
            className="nf-bg-img"
            src="/hero-blocks/not-found-hero.webp"
            alt=""
          />
        </div>
        <div className="nf-content">
          <div className="nf-text">
            <h1 className={`nf-title ${interTight.className}`}>404</h1>
            <div className="nf-info">
              <h2 className="nf-heading">Page not found</h2>
              <p className="nf-description">
                The page you are trying to load is not responding.
                <br />
                Please try again later
              </p>
            </div>
          </div>
        </div>
        <div className="nf-buttons">
          <Link href="/" className="nf-btn nf-btn-secondary">
            Home
          </Link>
          <button type="button" onClick={handleRefresh} className="nf-btn nf-btn-primary">
            Refresh page
          </button>
        </div>
      </section>

      <style jsx global>{`
        .nf-page {
          background-color: #000;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .nf-section {
          display: flex;
          flex: 1 1 auto;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          padding: 60px 40px 40px;
          gap: 112px;
        }

        .nf-bg {
          position: absolute;
          inset: 0;
          opacity: 0.23;
          overflow: hidden;
          pointer-events: none;
        }

        .nf-bg-img {
          position: absolute;
          top: -0.04%;
          left: -76.21%;
          width: 182.02%;
          max-width: none;
          height: 99.4%;
          object-fit: cover;
        }

        .nf-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          width: 100%;
          max-width: 1130px;
          position: relative;
          z-index: 1;
        }

        .nf-text {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 40px;
          width: 100%;
          max-width: 353px;
          min-height: 320px;
          text-align: center;
        }

        .nf-title {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 222px;
          height: 112px;
          margin: 0;
          font-size: 82px;
          font-weight: 400;
          color: #fff;
          letter-spacing: -1.64px;
          line-height: 64px;
        }

        .nf-info {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          width: 100%;
        }

        .nf-heading {
          margin: 0;
          width: 100%;
          font-family: 'Inter', sans-serif;
          font-size: 24px;
          font-weight: 500;
          color: #fff;
          letter-spacing: -0.384px;
          line-height: 28px;
        }

        .nf-description {
          margin: 0;
          width: 100%;
          font-family: 'Inter', sans-serif;
          font-size: 12px;
          font-weight: 400;
          color: rgba(255, 255, 255, 0.56);
          letter-spacing: 0;
          line-height: 16px;
        }

        .nf-buttons {
          display: flex;
          gap: 20px;
          align-items: center;
          justify-content: center;
          width: 100%;
          max-width: 353px;
          position: relative;
          z-index: 1;
        }

        .nf-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          min-height: 56px;
          padding: 16px 24px;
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
          margin: 0;
          white-space: nowrap;
          color: #fff;
        }

        .nf-btn:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }

        .nf-btn-primary {
          flex: 1 1 auto;
          background: linear-gradient(
            -19.58deg,
            #feda3b 2.67%,
            #ef5541 38.9%,
            #801fdb 77.17%,
            #7e2a89 98.46%
          );
        }

        .nf-btn-secondary {
          flex: 0 0 105px;
          width: 105px;
          background: #242127;
        }

        @media (min-width: 640px) {
          .nf-page {
            background-color: #0d0512;
          }

          .nf-section {
            padding: 40px;
          }

          .nf-bg-img {
            position: static;
            width: 100%;
            height: 100%;
            left: auto;
            top: auto;
            object-fit: cover;
          }

          .nf-text {
            max-width: 750px;
            min-height: auto;
          }

          .nf-title {
            width: auto;
            height: auto;
            font-size: 80px;
            letter-spacing: -2.56px;
            line-height: 1;
          }

          .nf-heading {
            font-size: 24px;
            letter-spacing: -0.32px;
            line-height: 24px;
          }

          .nf-description {
            font-size: 16px;
            font-weight: 500;
            letter-spacing: -0.2px;
            line-height: 40px;
          }

          .nf-buttons {
            max-width: none;
          }

          .nf-btn-secondary {
            flex: 0 0 auto;
            width: auto;
            padding: 0 32px;
          }

          .nf-btn-primary {
            flex: 0 0 auto;
            padding: 0 32px;
            background: linear-gradient(
              305deg,
              #feda3b -2.67%,
              #ef5541 38.9%,
              #801fdb 77.17%,
              #7e2a89 98.46%
            );
          }
        }

        @media (min-width: 768px) {
          .nf-title {
            font-size: 128px;
          }

          .nf-heading {
            font-size: 32px;
          }

          .nf-description {
            font-size: 20px;
          }
        }
      `}</style>
    </div>
  )
}
