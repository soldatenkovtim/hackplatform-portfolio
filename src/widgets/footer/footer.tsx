'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useCookieSettings } from '@/widgets/cookie-settings/cookie-settings-context'
import { useSession } from 'next-auth/react'

export function Footer() {
  const { openModal } = useCookieSettings()
  const { data: session } = useSession()
  
  const linkHoverColor = 'rgba(255, 255, 255, 0.8)'
  
  return (
    <footer 
      style={{
        backgroundColor: '#000000',
        width: '100%',
      }}
    >
      <div className="footer-wrapper">
        <div className="footer-content">
          {/* Three columns */}
          <div className="footer-grid">
            {/* Левая колонка - Логотип и Telegram */}
            <div className="footer-brand">
              <Link href="/">
                <Image
                  src="/logo/logo-header.svg"
                  alt="HackPlatform"
                  width={125}
                  height={38}
                />
              </Link>
              <Link 
                href="https://t.me/finam_collab" 
                target="_blank" 
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '8px 12px',
                  backgroundColor: 'rgba(192, 192, 204, 0.24)',
                  borderRadius: '8px',
                  color: '#FFFFFF',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '12px',
                  fontWeight: 500,
                  lineHeight: '16px',
                  letterSpacing: '-0.2px',
                  textDecoration: 'none',
                }}
              >
                Community on Telegram
              </Link>
            </div>

            {/* Navigation + legal links — fixed 128.33px gap on desktop */}
            <div className="footer-columns-right">
            <div className="footer-nav">
              <Link 
                href={session ? "/profile" : "/"} 
                className="footer-link"
                onMouseEnter={(e) => e.currentTarget.style.color = linkHoverColor}
                onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.56)'}
              >
                {session ? 'Profile' : 'Home'}
              </Link>
              <Link 
                href="/competitions" 
                className="footer-link"
                onMouseEnter={(e) => e.currentTarget.style.color = linkHoverColor}
                onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.56)'}
              >
                Competitions
              </Link>
              <Link 
                href="/bugbounty" 
                className="footer-link"
                onMouseEnter={(e) => e.currentTarget.style.color = linkHoverColor}
                onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.56)'}
              >
                Bug Bounty
              </Link>
              <Link 
                href="/partners" 
                className="footer-link"
                onMouseEnter={(e) => e.currentTarget.style.color = linkHoverColor}
                onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.56)'}
              >
                Partners
              </Link>
            </div>

            {/* Right column — legal information */}
            <div className="footer-legal">
              <button
                onClick={openModal}
                className="footer-link footer-link--btn"
                onMouseEnter={(e) => e.currentTarget.style.color = linkHoverColor}
                onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.56)'}
              >
                Cookie settings
              </button>
              <Link 
                href="/cookies-policy" 
                className="footer-link"
                onMouseEnter={(e) => e.currentTarget.style.color = linkHoverColor}
                onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.56)'}
              >
                Cookie policy
              </Link>
              <Link 
                href="/privacy-policy" 
                className="footer-link"
                onMouseEnter={(e) => e.currentTarget.style.color = linkHoverColor}
                onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.56)'}
              >
                Privacy policy
              </Link>
              <Link 
                href="/consent-personal-data" 
                className="footer-link"
                onMouseEnter={(e) => e.currentTarget.style.color = linkHoverColor}
                onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.56)'}
              >
                Personal data processing consent
              </Link>
              <Link 
                href="/consent-marketing" 
                className="footer-link"
                onMouseEnter={(e) => e.currentTarget.style.color = linkHoverColor}
                onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.56)'}
              >
                Marketing communications consent
              </Link>
            </div>
            </div>
          </div>

          <div className="footer-divider" />

          <div className="footer-copyright">
            <p className="footer-copyright-text" style={{ marginBottom: '12px' }}>
              ©2026 HackPlatform.
            </p>
            <p className="footer-copyright-text" style={{ marginBottom: '12px' }}>
              A community platform for data science competitions, bug bounty programs, and developer collaboration.
            </p>
            <p className="footer-copyright-text">
              Ver. 2.0.3
            </p>
          </div>
        </div>
      </div>

      <style jsx global>{`
        /* Mobile-first styles */
        .footer-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 0 20px;
          gap: 20px;
        }

        .footer-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 0 20px;
          gap: 20px;
          width: 100%;
        }

        .footer-grid {
          display: flex;
          flex-direction: column;
          gap: 40px;
          width: 100%;
          max-width: 1130px;
        }
        
        .footer-brand {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 32px;
        }

        .footer-link {
          color: rgba(255, 255, 255, 0.56);
          font-family: Inter, sans-serif;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: -0.056px;
          text-decoration: none;
        }

        .footer-link--btn {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          text-align: left;
        }
        
        .footer-nav {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
        }
        
        .footer-legal {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
        }

        .footer-columns-right {
          display: flex;
          flex-direction: column;
          gap: 40px;
        }
        
        .footer-divider {
          width: 100%;
          max-width: 1130px;
          height: 1px;
          background: linear-gradient(90deg, rgba(217, 217, 217, 0.3), rgba(217, 217, 217, 0.3));
        }

        .footer-copyright {
          text-align: left;
          width: 100%;
          max-width: 1130px;
        }

        .footer-copyright-text {
          color: rgba(255, 255, 255, 0.56);
          font-family: Inter, sans-serif;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: -0.056px;
          margin: 0;
        }
        
        /* Desktop styles */
        @media (min-width: 768px) {
          .footer-wrapper {
            padding-top: 100px;
            padding-bottom: 32px;
          }

          .footer-content {
            padding: 0 40px;
          }

          .footer-grid {
            flex-direction: row;
            justify-content: space-between;
            align-items: flex-start;
            gap: 0;
          }
          
          .footer-brand {
            flex: 0 0 auto;
            gap: 20px;
          }

          .footer-link {
            font-size: 17px;
            line-height: 24px;
            letter-spacing: -0.17px;
          }

          .footer-columns-right {
            flex-direction: row;
            gap: 128.33px;
            flex: 0 0 auto;
          }
          
          .footer-nav {
            align-items: flex-start;
            gap: 14px;
          }
          
          .footer-legal {
            align-items: flex-start;
            gap: 14px;
          }

          .footer-copyright-text {
            color: rgba(255, 255, 255, 0.72);
            font-size: 17px;
            line-height: 24px;
            letter-spacing: -0.17px;
          }
        }
      `}</style>
    </footer>
  )
}
