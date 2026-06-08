'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { submitPartnershipApplication } from '@/shared/lib/partnership-application-api'
import { validatePhone } from '@/shared/lib/validation'
import { SuccessModal } from '@/shared/ui/success-modal/success-modal'
import { Check } from 'lucide-react'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface FormData {
  fullName: string
  email: string
  phone: string
  company: string
  description: string
  agreeToTerms: boolean
}

type PartnershipFormProps = {
  /** Откуда отправлена форма — попадает в админку */
  source?: string
}

const REQUIRED_FIELD_ERRORS = {
  fullName: 'Имя и фамилия обязательны для заполнения',
  email: 'E-mail обязателен для заполнения',
  company: 'Компания обязательна для заполнения',
} as const

export function PartnershipForm({ source = 'partners' }: PartnershipFormProps) {
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    description: '',
    agreeToTerms: false,
  })
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [phoneError, setPhoneError] = useState<string | undefined>()
  const [fullNameError, setFullNameError] = useState<string | undefined>()
  const [emailError, setEmailError] = useState<string | undefined>()
  const [companyError, setCompanyError] = useState<string | undefined>()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const handleChange = (field: keyof FormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (field === 'fullName' && typeof value === 'string' && value.trim()) {
      setFullNameError(undefined)
    }
    if (field === 'email' && typeof value === 'string' && value.trim()) {
      setEmailError(undefined)
    }
    if (field === 'company' && typeof value === 'string' && value.trim()) {
      setCompanyError(undefined)
    }
  }

  const handleRequiredBlur = (field: 'fullName' | 'email' | 'company') => {
    setFocusedField(null)
    if (formData[field].trim()) return
    const message = REQUIRED_FIELD_ERRORS[field]
    if (field === 'fullName') setFullNameError(message)
    if (field === 'email') setEmailError(message)
    if (field === 'company') setCompanyError(message)
  }

  const handlePhoneChange = (value: string) => {
    handleChange('phone', value)
    if (!value.trim()) {
      setPhoneError(undefined)
      return
    }
    const result = validatePhone(value)
    if (!result.isValid) {
      setPhoneError(result.error)
      return
    }
    setPhoneError(undefined)
    if (result.formatted && result.formatted !== value) {
      handleChange('phone', result.formatted)
    }
  }

  const handlePhoneBlur = () => {
    setFocusedField(null)
    if (!formData.phone.trim()) {
      setPhoneError('Телефон обязателен для заполнения')
      return
    }
    const result = validatePhone(formData.phone.trim())
    setPhoneError(result.isValid ? undefined : result.error)
    if (result.isValid && result.formatted && result.formatted !== formData.phone) {
      handleChange('phone', result.formatted)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    let hasErrors = false

    if (!formData.fullName.trim()) {
      setFullNameError(REQUIRED_FIELD_ERRORS.fullName)
      hasErrors = true
    }
    if (!formData.email.trim()) {
      setEmailError(REQUIRED_FIELD_ERRORS.email)
      hasErrors = true
    }
    const phoneResult = validatePhone(formData.phone.trim())
    if (!phoneResult.isValid) {
      setPhoneError(phoneResult.error)
      hasErrors = true
    }
    if (!formData.company.trim()) {
      setCompanyError(REQUIRED_FIELD_ERRORS.company)
      hasErrors = true
    }

    if (!formData.agreeToTerms || hasErrors) return

    setIsSubmitting(true)
    try {
      await submitPartnershipApplication({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: phoneResult.formatted ?? formData.phone.trim(),
        company: formData.company.trim(),
        description: formData.description.trim() || undefined,
        source,
      })
      setSubmitSuccess(true)
    } catch (error) {
      console.error('Partnership form submit:', error)
      alert(
        error instanceof Error
          ? error.message
          : 'Не удалось отправить заявку. Попробуйте позже.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCloseSuccessModal = () => {
    setSubmitSuccess(false)
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      company: '',
      description: '',
      agreeToTerms: false,
    })
    setPhoneError(undefined)
    setFullNameError(undefined)
    setEmailError(undefined)
    setCompanyError(undefined)
  }

  const isFormValid =
    Boolean(formData.fullName.trim()) &&
    Boolean(formData.email.trim()) &&
    validatePhone(formData.phone.trim()).isValid &&
    Boolean(formData.company.trim()) &&
    formData.agreeToTerms

  const isFieldRaised = (field: string, hasValue: boolean) =>
    focusedField === field || hasValue

  return (
    <section id="sotrudnichestvo" className="partnership-section" aria-label="Сотрудничество">
      <SuccessModal isOpen={submitSuccess} onClose={handleCloseSuccessModal} />

      <div className="partnership-container">
        <div className="partnership-content">
          <div className="text-block">
            <div className="text-block-glow" aria-hidden />
            <h2 className={`partnership-title ${interTight.className}`}>Сотрудничество</h2>
            <p className="partnership-description">
              Заполните форму, и мы обсудим варианты сотрудничества
            </p>
          </div>

          <form className="form-block" onSubmit={handleSubmit} noValidate>
            <div className="form-inputs">
              <div className="pf-field-wrap">
                <div
                  className={`input-shell input-shell--float ${isFieldRaised('fullName', !!formData.fullName) ? 'input-shell--raised' : ''} ${focusedField === 'fullName' && !fullNameError ? 'input-shell--gradient' : ''} ${formData.fullName ? 'input-shell--filled' : ''} ${fullNameError ? 'input-shell--error' : ''}`}
                >
                  <label
                    className={`input-label ${focusedField === 'fullName' || fullNameError ? 'input-label--accent' : ''}`}
                    htmlFor="pf-fullName"
                  >
                    Имя и Фамилия*
                  </label>
                  <input
                    id="pf-fullName"
                    type="text"
                    autoComplete="name"
                    placeholder=" "
                    value={formData.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    onFocus={() => setFocusedField('fullName')}
                    onBlur={() => handleRequiredBlur('fullName')}
                    aria-invalid={Boolean(fullNameError)}
                  />
                </div>
                {fullNameError ? (
                  <span className="pf-field-error" role="alert">
                    {fullNameError}
                  </span>
                ) : null}
              </div>

              <div className="pf-field-wrap">
                <div
                  className={`input-shell input-shell--float ${isFieldRaised('email', !!formData.email) ? 'input-shell--raised' : ''} ${focusedField === 'email' && !emailError ? 'input-shell--gradient' : ''} ${formData.email ? 'input-shell--filled' : ''} ${emailError ? 'input-shell--error' : ''}`}
                >
                  <label
                    className={`input-label ${focusedField === 'email' || emailError ? 'input-label--accent' : ''}`}
                    htmlFor="pf-email"
                  >
                    E-mail*
                  </label>
                  <input
                    id="pf-email"
                    type="email"
                    autoComplete="email"
                    placeholder=" "
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => handleRequiredBlur('email')}
                    aria-invalid={Boolean(emailError)}
                  />
                </div>
                {emailError ? (
                  <span className="pf-field-error" role="alert">
                    {emailError}
                  </span>
                ) : null}
              </div>

              <div className="pf-field-wrap">
                <div
                  className={`input-shell input-shell--float ${isFieldRaised('phone', !!formData.phone) ? 'input-shell--raised' : ''} ${focusedField === 'phone' && !phoneError ? 'input-shell--gradient' : ''} ${formData.phone ? 'input-shell--filled' : ''} ${phoneError ? 'input-shell--error' : ''}`}
                >
                  <label
                    className={`input-label ${focusedField === 'phone' || phoneError ? 'input-label--accent' : ''}`}
                    htmlFor="pf-phone"
                  >
                    Телефон*
                  </label>
                  <input
                    id="pf-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder=" "
                    value={formData.phone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    onFocus={() => setFocusedField('phone')}
                    onBlur={handlePhoneBlur}
                    aria-invalid={Boolean(phoneError)}
                  />
                </div>
                {phoneError ? (
                  <span className="pf-field-error" role="alert">
                    {phoneError}
                  </span>
                ) : null}
              </div>

              <div className="pf-field-wrap">
                <div
                  className={`input-shell input-shell--float ${isFieldRaised('company', !!formData.company) ? 'input-shell--raised' : ''} ${focusedField === 'company' && !companyError ? 'input-shell--gradient' : ''} ${formData.company ? 'input-shell--filled' : ''} ${companyError ? 'input-shell--error' : ''}`}
                >
                  <label
                    className={`input-label ${focusedField === 'company' || companyError ? 'input-label--accent' : ''}`}
                    htmlFor="pf-company"
                  >
                    Компания*
                  </label>
                  <input
                    id="pf-company"
                    type="text"
                    autoComplete="organization"
                    placeholder=" "
                    value={formData.company}
                    onChange={(e) => handleChange('company', e.target.value)}
                    onFocus={() => setFocusedField('company')}
                    onBlur={() => handleRequiredBlur('company')}
                    aria-invalid={Boolean(companyError)}
                  />
                </div>
                {companyError ? (
                  <span className="pf-field-error" role="alert">
                    {companyError}
                  </span>
                ) : null}
              </div>

              <div
                className={`input-shell input-shell--float input-shell--textarea ${isFieldRaised('description', !!formData.description) ? 'input-shell--raised' : ''} ${focusedField === 'description' ? 'input-shell--gradient' : ''} ${formData.description ? 'input-shell--filled' : ''}`}
              >
                <label
                  className={`input-label ${focusedField === 'description' ? 'input-label--accent' : ''}`}
                  htmlFor="pf-description"
                >
                  Сообщение или комментарий
                </label>
                <textarea
                  id="pf-description"
                  placeholder=" "
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  onFocus={() => setFocusedField('description')}
                  onBlur={() => setFocusedField(null)}
                  rows={3}
                />
              </div>

              <label className="checkbox-row">
                <button
                  type="button"
                  className={`checkbox partnership-consent-checkbox ${formData.agreeToTerms ? 'checkbox--checked' : ''}`}
                  onClick={() => handleChange('agreeToTerms', !formData.agreeToTerms)}
                  aria-pressed={formData.agreeToTerms}
                >
                  {formData.agreeToTerms && <Check size={12} strokeWidth={3} />}
                </button>
                <span className="checkbox-text">
                  Отправляя форму, я даю согласие
                  <br />
                  на{' '}
                  <Link href="/consent-personal-data" className="consent-link">
                    обработку персональных данных
                  </Link>
                </span>
              </label>
            </div>

            <button
              type="submit"
              className={`submit-button ${isFormValid ? 'submit-button--active' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Отправка...' : 'Присоединиться к HackPlatformу'}
            </button>
          </form>
        </div>
      </div>

      <style jsx>{`
        .partnership-section {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          scroll-margin-top: 88px;
          padding: 100px 40px;
          background: #000;
          overflow: hidden;
        }

        /* Figma block-7: красноватое свечение за левой колонкой у заголовка, не по центру секции */
        .text-block-glow {
          position: absolute;
          left: -32px;
          top: 50%;
          transform: translateY(-50%);
          width: min(580px, calc(100% + 64px));
          height: 248px;
          border-radius: 50%;
          background: radial-gradient(
            ellipse 90% 76% at 45% 45%,
            rgba(255, 72, 72, 0.38) 0%,
            rgba(200, 40, 55, 0.22) 38%,
            rgba(120, 20, 30, 0) 78%
          );
          filter: blur(82px);
          pointer-events: none;
          z-index: 0;
        }

        .partnership-container {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 1130px;
        }

        .partnership-content {
          display: flex;
          gap: 16px;
          align-items: flex-start;
          justify-content: space-between;
        }

        .text-block {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 14px;
          flex: 1 1 0;
          min-width: 0;
          max-width: 519px;
        }

        .partnership-title,
        .partnership-description {
          position: relative;
          z-index: 1;
        }

        .partnership-title {
          color: #fff;
          font-family: 'Inter Tight', sans-serif;
          font-size: 52px;
          font-weight: 400;
          line-height: 56px;
          letter-spacing: -1.04px;
          margin: 0;
        }

        .partnership-description {
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.17px;
          margin: 0;
          max-width: 519px;
        }

        .form-block {
          display: flex;
          flex-direction: column;
          gap: 24px;
          flex: 1 1 0;
          min-width: 0;
          width: 100%;
          max-width: 557px;
        }

        .form-inputs {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
        }

        .input-shell {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 0;
          width: 100%;
          min-height: 56px;
          padding: 0;
          border-radius: 8px;
          background: rgba(79, 79, 89, 0.26);
          border: 1px solid transparent;
          transition:
            background 0.35s cubic-bezier(0.4, 0, 0.2, 1),
            border-color 0.35s cubic-bezier(0.4, 0, 0.2, 1),
            box-shadow 0.35s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          box-sizing: border-box;
        }

        .input-shell--gradient {
          background:
            linear-gradient(#000, #000) padding-box,
            linear-gradient(90deg, #ffe479 0%, #de6d4b 53.31%, #a55aff 100%) border-box;
          border: 1px solid transparent;
          box-shadow: inset 0 0 0 1px rgba(249, 166, 5, 0.16);
        }

        .input-shell--error {
          border: 1px solid #ef5541;
          background: rgba(56, 32, 35, 0.45);
          box-shadow: none;
        }

        .input-shell--error.input-shell--gradient {
          background: rgba(56, 32, 35, 0.45);
          border: 1px solid #ef5541;
          box-shadow: none;
        }

        .input-shell--error .input-label--accent {
          color: #ef5541 !important;
        }

        .pf-field-wrap {
          display: flex;
          flex-direction: column;
          width: 100%;
        }

        .pf-field-error {
          display: block;
          margin: 4px 0 0;
          padding: 0 2px 0 4px;
          color: #ef5541;
          font-family: 'Inter', sans-serif;
          font-size: 11px;
          font-weight: 400;
          line-height: 14px;
        }

        .input-shell--textarea {
          min-height: 104px;
        }

        .input-shell--float .input-label {
          position: absolute;
          left: 16px;
          right: 12px;
          top: 16px;
          margin: 0;
          color: #6f6f7c;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.128px;
          pointer-events: none;
          transform-origin: left top;
          transition:
            top 0.3s cubic-bezier(0.4, 0, 0.2, 1),
            font-size 0.3s cubic-bezier(0.4, 0, 0.2, 1),
            line-height 0.3s cubic-bezier(0.4, 0, 0.2, 1),
            color 0.3s ease;
          z-index: 1;
        }

        .input-shell--float.input-shell--raised .input-label {
          top: 8px;
          font-size: 12px;
          line-height: 16px;
          color: #a4a4b2;
        }

        .input-label--accent {
          color: #f9a605;
        }

        .input-shell input,
        .input-shell textarea {
          width: 100%;
          padding: 24px 12px 8px 16px;
          margin: 0;
          background: transparent;
          border: none;
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.128px;
          outline: none;
          resize: vertical;
          min-height: 24px;
          box-sizing: border-box;
          transition: padding 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .input-shell--float:not(.input-shell--raised) input,
        .input-shell--float:not(.input-shell--raised) textarea {
          padding-top: 16px;
          padding-bottom: 16px;
        }

        .input-shell--float input::placeholder,
        .input-shell--float textarea::placeholder {
          color: transparent;
        }

        .input-shell--textarea textarea {
          min-height: 72px;
          padding-top: 28px;
        }

        .input-shell--textarea:not(.input-shell--raised) textarea {
          padding-top: 16px;
        }

        .checkbox-row {
          display: flex;
          gap: 12px;
          align-items: flex-start;
          cursor: pointer;
          width: 100%;
        }

        .checkbox {
          width: 20px;
          height: 20px;
          flex-shrink: 0;
          border: none;
          border-radius: 4px;
          background: rgba(79, 79, 89, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.2s ease, color 0.2s ease;
          margin-top: 2px;
          color: #fff;
          padding: 0;
          outline: none;
          box-shadow: none;
        }

        .checkbox:focus,
        .checkbox:focus-visible {
          outline: none;
          box-shadow: none;
        }

        .checkbox--checked {
          background: rgba(255, 255, 255, 0.22);
          color: #fff;
        }

        .checkbox-text {
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 400;
          line-height: 20px;
          letter-spacing: -0.056px;
        }

        .partnership-section :global(a.consent-link) {
          background: linear-gradient(90deg, #fdb938 6.618%, #de6d4b 53.309%, #a55aff 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          text-decoration: none;
        }

        .partnership-section :global(a.consent-link:hover) {
          opacity: 0.88;
        }

        .submit-button {
          display: flex;
          width: 100%;
          padding: 16px 24px;
          justify-content: center;
          align-items: center;
          background: #242426;
          border: none;
          border-radius: 8px;
          color: #c0c0cc;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 600;
          line-height: 24px;
          letter-spacing: -0.204px;
          cursor: pointer;
          transition:
            background 0.2s ease,
            color 0.2s ease,
            opacity 0.2s ease;
        }

        .submit-button:disabled {
          cursor: not-allowed;
          opacity: 0.7;
        }

        .submit-button--active {
          background: linear-gradient(
            -21.2deg,
            #feda3b 2.67%,
            #ef5541 38.9%,
            #801fdb 77.17%,
            #7e2a89 98.46%
          );
          color: #fff;
          cursor: pointer;
        }

        .submit-button--active:hover {
          opacity: 0.92;
        }

        .submit-button--active:active {
          opacity: 0.88;
          transform: scale(0.99);
        }

        @media (max-width: 1200px) {
          .partnership-content {
            flex-direction: column;
            gap: 40px;
          }

          .text-block {
            max-width: 100%;
          }

          .form-block {
            max-width: 100%;
          }
        }

        @media (max-width: 768px) {
          .partnership-section {
            padding: 60px 20px;
          }

          .partnership-container {
            max-width: none;
            width: 100%;
          }

          .text-block {
            align-items: center;
            text-align: center;
          }

          .partnership-title {
            font-size: 30px;
            line-height: 1.1;
            letter-spacing: -0.6px;
          }

          .partnership-description {
            font-size: 15px;
            line-height: 22px;
          }

          .text-block-glow {
            left: 50%;
            transform: translate(-50%, -50%);
            width: min(460px, calc(100% + 32px));
            height: 200px;
            top: 40%;
          }
        }

        @media (max-width: 639px) {
          .partnership-container {
            max-width: none;
            width: 100%;
          }
        }
      `}</style>
    </section>
  )
}
