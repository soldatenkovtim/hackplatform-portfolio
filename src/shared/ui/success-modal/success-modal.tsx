'use client'

interface SuccessModalProps {
  isOpen: boolean
  onClose: () => void
}

/**
 * Модалка «успешной отправки» формы — используется после отправки заявки на сотрудничество
 * (форма «Партнёрство» и анкета «Сотрудничество» в профиле).
 */
export function SuccessModal({ isOpen, onClose }: SuccessModalProps) {
  if (!isOpen) return null

  return (
    <div className="success-modal-overlay" onClick={onClose}>
      <div className="success-modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="success-modal-header">
          <div className="success-icon-wrapper">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"
                fill="url(#successCheckGradient)"
              />
              <defs>
                <linearGradient id="successCheckGradient" x1="3.41" y1="5.59" x2="21" y2="19" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#FDB938" />
                  <stop offset="0.5" stopColor="#DE6D4B" />
                  <stop offset="1" stopColor="#A55AFF" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <p className="success-modal-text">
            Thank you for submitting the form! You will receive a response shortly. For any questions, reach out to us on{' '}
            <a href="https://t.me/finam_collab" target="_blank" rel="noopener noreferrer" className="success-modal-link">
              our Telegram
            </a>
          </p>
        </div>

        <div className="success-modal-footer">
          <button type="button" className="success-modal-button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      <style jsx>{`
        .success-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.75);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 16px;
        }

        .success-modal-dialog {
          background: #27272f;
          border-radius: 12px;
          box-shadow:
            0px 2px 4px 0px rgba(0, 0, 0, 0.12),
            0px 10px 20px 0px rgba(0, 0, 0, 0.4),
            0px 25px 50px 0px rgba(0, 0, 0, 0.4);
          overflow: hidden;
          max-width: 400px;
          width: 100%;
        }

        .success-modal-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
          padding: 32px 0 16px 0;
        }

        .success-icon-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 56px;
          height: 56px;
          background: #263737;
          border-radius: 40px;
        }

        .success-modal-text {
          font-family: 'Inter', sans-serif;
          font-weight: 400;
          font-size: 14px;
          line-height: 20px;
          letter-spacing: -0.056px;
          color: #ebebf2;
          text-align: center;
          width: 320px;
          max-width: 100%;
          padding: 0 16px;
          margin: 0;
        }

        .success-modal-link {
          background: linear-gradient(90deg, #fdb938 6.62%, #de6d4b 53.31%, #a55aff 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          text-decoration: none;
          transition: opacity 0.2s ease;
        }

        .success-modal-link:hover {
          opacity: 0.8;
        }

        .success-modal-footer {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 16px 40px 32px 40px;
        }

        .success-modal-button {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 24px;
          background: rgba(79, 79, 89, 0.24);
          border-radius: 8px;
          border: none;
          font-family: 'Inter', sans-serif;
          font-weight: 500;
          font-size: 16px;
          line-height: 24px;
          letter-spacing: -0.128px;
          color: #ebebf2;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .success-modal-button:hover {
          background: rgba(79, 79, 89, 0.4);
        }

        @media (max-width: 480px) {
          .success-modal-text {
            width: 100%;
          }

          .success-modal-footer {
            padding: 16px 24px 24px 24px;
          }
        }
      `}</style>
    </div>
  )
}
