'use client'

import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface LegalDocLayoutProps {
  title: string
  children: React.ReactNode
}

export function LegalDocLayout({ title, children }: LegalDocLayoutProps) {
  return (
    <div className="legal-page">
      <h1 className={`legal-title ${interTight.className}`}>{title}</h1>
      <div className="legal-content">{children}</div>

      <style jsx>{`
        .legal-page {
          min-height: 100vh;
          background: #000;
          padding: calc(var(--hackplatform-platform-header-offset, 90px) + 75px) 0 120px;
        }

        .legal-title {
          font-size: 48px;
          font-weight: 400;
          line-height: 1.1;
          letter-spacing: -0.4px;
          color: #fff;
          text-align: center;
          margin: 0 auto 64px;
          max-width: 1440px;
          padding: 0 20px;
        }

        .legal-content {
          width: 1130px;
          max-width: calc(100% - 40px);
          margin: 0 0 0 155px;
        }

        .legal-content :global(section) {
          margin-bottom: 48px;
        }

        .legal-content :global(h2) {
          font-family: 'Inter', sans-serif;
          font-size: 32px;
          font-weight: 600;
          line-height: 40px;
          letter-spacing: -0.4px;
          color: #fff;
          margin: 0 0 24px;
        }

        .legal-content :global(h3) {
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.216px;
          color: #fff;
          margin: 24px 0 12px;
        }

        .legal-content :global(p) {
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.216px;
          color: #fff;
          margin: 0 0 12px;
        }

        .legal-content :global(ul) {
          list-style-type: disc;
          padding-left: 24px;
          margin: 0 0 12px;
        }

        .legal-content :global(ol) {
          list-style-type: decimal;
          padding-left: 24px;
          margin: 0 0 12px;
        }

        .legal-content :global(li) {
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.216px;
          color: #fff;
          margin-bottom: 12px;
        }

        .legal-content :global(li:last-child) {
          margin-bottom: 0;
        }

        .legal-content :global(strong) {
          font-weight: 600;
          color: rgba(255, 255, 255, 0.9);
        }

        .legal-content :global(a) {
          color: #fff;
          text-decoration: underline;
          transition: opacity 0.2s;
        }

        .legal-content :global(a:hover) {
          opacity: 0.8;
        }

        .legal-content :global(.legal-right-block) {
          text-align: right;
          margin-bottom: 32px;
        }

        .legal-content :global(.legal-right-block p) {
          font-size: 14px;
          font-weight: 400;
          line-height: 20px;
          letter-spacing: 0;
          color: rgba(255, 255, 255, 0.72);
          margin: 0;
        }

        .legal-content :global(.legal-right-block p:first-child) {
          font-weight: 600;
          color: rgba(255, 255, 255, 0.9);
        }

        @media (max-width: 1300px) {
          .legal-content {
            margin-left: auto;
            margin-right: auto;
          }
        }

        @media (max-width: 767px) {
          .legal-page {
            padding: calc(var(--hackplatform-platform-header-offset, 90px) + 70px) 0 80px;
          }

          .legal-title {
            font-size: 24px;
            line-height: 1.2;
            letter-spacing: -0.3px;
            margin-bottom: 32px;
          }

          .legal-content {
            width: auto;
            max-width: none;
            margin-left: 20px;
            margin-right: 20px;
          }

          .legal-content :global(section) {
            margin-bottom: 36px;
          }

          .legal-content :global(h2) {
            font-size: 22px;
            line-height: 28px;
            margin-bottom: 16px;
          }

          .legal-content :global(h3) {
            font-size: 16px;
            line-height: 22px;
          }

          .legal-content :global(p),
          .legal-content :global(li) {
            font-size: 15px;
            line-height: 22px;
          }

          .legal-content :global(ul),
          .legal-content :global(ol) {
            padding-left: 20px;
          }

          .legal-content :global(.legal-right-block) {
            margin-bottom: 24px;
          }

          .legal-content :global(.legal-right-block p) {
            font-size: 12px;
            line-height: 18px;
          }
        }
      `}</style>
    </div>
  )
}
