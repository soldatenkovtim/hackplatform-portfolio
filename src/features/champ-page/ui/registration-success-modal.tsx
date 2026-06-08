'use client'

interface RegistrationSuccessModalProps {
  isOpen: boolean
  onClose: () => void
}

export function RegistrationSuccessModal({ isOpen, onClose }: RegistrationSuccessModalProps) {
  if (!isOpen) return null

  return (
    <div
      className="champ-reg-success-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="champ-reg-success-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="champ-reg-success-wrap" data-node-id="2627:18627">
        <div className="champ-reg-success-dialog" data-node-id="2627:18628">
          <div className="champ-reg-success-header" data-node-id="2627:18629">
            <div className="champ-reg-success-icon-wrap" aria-hidden data-node-id="2627:18630">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M9.55 18L3.85 12.3L5.275 10.875L9.55 15.15L18.725 5.975L20.15 7.4L9.55 18Z"
                  fill="url(#champ-reg-check-gradient)"
                />
                <defs>
                  <linearGradient id="champ-reg-check-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="2.67%" stopColor="#FEDA3B" />
                    <stop offset="38.9%" stopColor="#EF5541" />
                    <stop offset="77.17%" stopColor="#801FDB" />
                    <stop offset="98.46%" stopColor="#7E2A89" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <p id="champ-reg-success-title" className="champ-reg-success-text" data-node-id="2627:18631">
              You have successfully registered for the competition
            </p>
          </div>
          <div className="champ-reg-success-footer" data-node-id="2627:18633">
            <button
              type="button"
              className="champ-reg-success-close"
              data-node-id="2627:18635"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .champ-reg-success-backdrop {
          position: fixed;
          inset: 0;
          z-index: 60;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background: rgba(0, 0, 0, 0.75);
        }

        .champ-reg-success-wrap {
          width: 100%;
          max-width: 336px;
        }

        .champ-reg-success-dialog {
          width: 100%;
          max-width: 400px;
          background: #27272f;
          border-radius: 12px;
          overflow: hidden;
          box-shadow:
            0 2px 4px rgba(0, 0, 0, 0.12),
            0 10px 20px rgba(0, 0, 0, 0.4),
            0 25px 50px rgba(0, 0, 0, 0.4);
        }

        .champ-reg-success-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
          padding: 32px 0 16px;
        }

        .champ-reg-success-icon-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          border-radius: 40px;
          background: rgba(79, 79, 89, 0.24);
        }

        .champ-reg-success-text {
          margin: 0;
          max-width: 242px;
          color: #ebebf2;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 400;
          line-height: 20px;
          letter-spacing: -0.056px;
          text-align: center;
          word-break: break-word;
        }

        .champ-reg-success-footer {
          display: flex;
          justify-content: center;
          padding: 16px 40px 32px;
        }

        .champ-reg-success-close {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          border: none;
          border-radius: 8px;
          padding: 10px 12px;
          background: rgba(79, 79, 89, 0.24);
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: -0.056px;
          cursor: pointer;
          transition: opacity 0.2s ease;
        }

        .champ-reg-success-close:hover {
          opacity: 0.88;
        }

        @media (min-width: 768px) {
          .champ-reg-success-backdrop {
            padding: 16px;
            background: rgba(0, 0, 0, 0.6);
            backdrop-filter: blur(6px);
          }

          .champ-reg-success-wrap {
            max-width: 557px;
          }

          .champ-reg-success-dialog {
            max-width: 557px;
          }

          .champ-reg-success-header {
            padding: 32px 40px 16px;
          }

          .champ-reg-success-text {
            max-width: 407px;
            font-size: 17px;
            letter-spacing: -0.068px;
          }

          .champ-reg-success-close {
            width: auto;
            padding: 12px 16px;
            color: #ebebf2;
            font-size: 16px;
            line-height: 24px;
            letter-spacing: -0.128px;
            background: rgba(79, 79, 89, 0.22);
          }
        }
      `}</style>
    </div>
  )
}
