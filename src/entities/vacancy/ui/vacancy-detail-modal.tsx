'use client'

import { useState, useEffect, useRef, useCallback, type ReactNode, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { Vacancy } from '@/entities/competition/types'
import { categoryBadgeStyles, type CategoryVariant } from '../lib/category-badge'
import { validateEmail, validatePhone } from '@/shared/lib/validation'
import { submitVacancyApplicationSimple } from '@/shared/lib/vacancy-application-api'

interface VacancyDetailModalProps {
  vacancy: Vacancy
  isOpen: boolean
  onClose: () => void
  onAskQuestion?: () => void
  partnerId?: string
  partnerName?: string
  sourceType?: 'partner' | 'competition' | 'standalone'
}

type ModalPage = 'detail' | 'apply' | 'success'

const PRIMARY_GRADIENT =
  'linear-gradient(-23.9deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)'

const MODAL_Z_INDEX = 200

const bodyTextStyle = {
  fontFamily: 'Inter, sans-serif',
  fontWeight: 400,
  fontSize: '17px',
  lineHeight: '24px',
  letterSpacing: '-0.17px',
  color: '#a4a4b2',
} as const

const sectionTitleStyle = {
  fontFamily: 'Inter, sans-serif',
  fontWeight: 500,
  fontSize: '24px',
  lineHeight: '28px',
  letterSpacing: '-0.384px',
  color: '#FFF',
  margin: 0,
} as const


function CheckmarkIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M9.55 18L3.85 12.3L5.275 10.875L9.55 15.15L18.725 5.975L20.15 7.4L9.55 18Z"
        fill="#FFFFFF"
      />
    </svg>
  )
}

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M4 6L8 10L12 6"
        stroke="#6F6F7C"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function VdmFloatInput({
  id,
  label,
  value,
  onChange,
  onFocus,
  onBlur,
  error,
  type = 'text',
}: {
  id: string
  label: string
  value: string
  onChange: (val: string) => void
  onFocus?: () => void
  onBlur?: () => void
  error?: string
  type?: string
}) {
  const [focused, setFocused] = useState(false)
  const raised = focused || value.length > 0
  const hasError = Boolean(error)
  const showGradient = focused && !hasError

  return (
    <div>
      <div
        className={`vdm-input-shell vdm-input-shell--float${raised ? ' vdm-input-shell--raised' : ''}${showGradient ? ' vdm-input-shell--gradient' : ''}${value ? ' vdm-input-shell--filled' : ''}${hasError ? ' vdm-input-shell--error' : ''}`}
      >
        <label
          className={`vdm-input-label${focused || hasError ? ' vdm-input-label--accent' : ''}`}
          htmlFor={id}
        >
          {label}
        </label>
        <input
          id={id}
          type={type}
          value={value}
          placeholder=" "
          aria-invalid={hasError}
          aria-describedby={hasError ? `${id}-error` : undefined}
          onFocus={() => { setFocused(true); onFocus?.() }}
          onBlur={() => { setFocused(false); onBlur?.() }}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      {error && (
        <span id={`${id}-error`} className="vdm-field-error" role="alert">{error}</span>
      )}
    </div>
  )
}

function VdmSelectField({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string
  label: string
  value: string
  onChange: (val: string) => void
  options: { value: string; label: string }[]
}) {
  const selectedOption = options.find((opt) => opt.value === value)
  const displayLabel = selectedOption ? selectedOption.label : label

  return (
    <div
      className={`vdm-input-shell vdm-input-shell--select${value ? ' vdm-input-shell--filled' : ''}`}
    >
      <div className="vdm-select-row">
        <span className="vdm-select-row__label">{displayLabel}</span>
        <ChevronDownIcon />
        <select
          id={id}
          className="vdm-select-row__native"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
        >
          <option value="" disabled hidden>{label}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

function PortfolioUpload({
  file,
  onFileSelect,
}: {
  file: File | null
  onFileSelect: (f: File | null) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(
    (f: File) => {
      const validTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ]
      if (validTypes.includes(f.type) && f.size <= 10 * 1024 * 1024) {
        onFileSelect(f)
      }
    },
    [onFileSelect],
  )

  return (
    <div
      style={{
        width: '100%',
        minHeight: '140px',
        border: '1px dashed rgba(255, 255, 255, 0.16)',
        borderRadius: '8px',
        padding: '8px 12px 16px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        boxSizing: 'border-box',
        cursor: 'pointer',
        transition: 'border-color 0.2s',
      }}
      onClick={() => {
        if (!file) fileRef.current?.click()
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.32)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.16)'
      }}
      onDragOver={(e) => {
        e.preventDefault()
        e.currentTarget.style.borderColor = '#ffe479'
      }}
      onDragLeave={(e) => {
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.16)'
      }}
      onDrop={(e) => {
        e.preventDefault()
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.16)'
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0])
      }}
    >
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '8px' }}>
        <span
          style={{
            fontFamily: 'Inter, sans-serif',
            fontWeight: 400,
            fontSize: '16px',
            lineHeight: '24px',
            letterSpacing: '-0.128px',
            color: file ? '#fff' : '#a4a4b2',
          }}
        >
          {file ? file.name : 'Upload портфолио'}
        </span>
        <span
          style={{
            fontFamily: 'Inter, sans-serif',
            fontWeight: 400,
            fontSize: '11px',
            lineHeight: '16px',
            letterSpacing: '0.055px',
            color: '#a4a4b2',
          }}
        >
          {file
            ? `${(file.size / 1024 / 1024).toFixed(1)} МБ`
            : 'Выберите файл размером до 10 мб в формате .pdf или .docx'}
        </span>
      </div>
      <div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            if (file) onFileSelect(null)
            else fileRef.current?.click()
          }}
          style={{
            backgroundColor: 'rgba(192, 192, 204, 0.24)',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 12px',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 500,
            fontSize: '12px',
            lineHeight: '16px',
            letterSpacing: '-0.024px',
            color: '#FFF',
            cursor: 'pointer',
          }}
        >
          {file ? 'Delete' : 'Выбрать'}
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.doc,.docx"
        onChange={(e) => {
          if (e.target.files?.[0]) handleFile(e.target.files[0])
          e.target.value = ''
        }}
        style={{ display: 'none' }}
      />
    </div>
  )
}

const PROGRAM_OPTIONS = [
  { value: 'python', label: 'Python' },
  { value: 'cpp', label: 'C++' },
  { value: 'java', label: 'Java' },
  { value: 'csharp', label: 'C#' },
  { value: 'other', label: 'Другое' },
]

const EXPERIENCE_OPTIONS = [
  { value: 'no', label: 'Без опыта' },
  { value: '1-3', label: '1–3 года' },
  { value: '3-5', label: '3–5 лет' },
  { value: '5+', label: 'Более 5 лет' },
]

function ApplyFormPage({
  vacancy,
  onBack,
  onSuccess,
  partnerId,
  partnerName,
  sourceType = 'standalone',
}: {
  vacancy: Vacancy
  onBack: () => void
  onSuccess: () => void
  partnerId?: string
  partnerName?: string
  sourceType?: 'partner' | 'competition' | 'standalone'
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [programs, setPrograms] = useState('')
  const [experience, setExperience] = useState('')
  const [tenure, setTenure] = useState('')
  const [education, setEducation] = useState('')
  const [portfolio, setPortfolio] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; phone?: string; programs?: string; experience?: string; tenure?: string; education?: string }>({})

  const badgeVariant: CategoryVariant = vacancy.categoryVariant ?? 'blue'
  const badgeStyle = categoryBadgeStyles[badgeVariant]
  const fallbackTags = vacancy.tags?.length ? vacancy.tags : ['Вакансия']

  const handleEmailChange = useCallback((value: string) => {
    setEmail(value)
    if (!value.trim()) {
      setFieldErrors((prev) => ({ ...prev, email: undefined }))
      return
    }
    const result = validateEmail(value)
    setFieldErrors((prev) => ({ ...prev, email: result.isValid ? undefined : result.error }))
  }, [])

  const handleEmailBlur = useCallback(() => {
    if (!email.trim()) {
      setFieldErrors((prev) => ({ ...prev, email: 'Обязательное поле' }))
      return
    }
    const result = validateEmail(email.trim())
    setFieldErrors((prev) => ({ ...prev, email: result.isValid ? undefined : result.error }))
  }, [email])

  const handlePhoneChange = useCallback((value: string) => {
    setPhone(value)
    if (!value.trim()) {
      setFieldErrors((prev) => ({ ...prev, phone: undefined }))
      return
    }
    const result = validatePhone(value)
    setFieldErrors((prev) => ({ ...prev, phone: result.isValid ? undefined : result.error }))
  }, [])

  const handlePhoneBlur = useCallback(() => {
    if (!phone.trim()) {
      setFieldErrors((prev) => ({ ...prev, phone: 'Обязательное поле' }))
      return
    }
    const result = validatePhone(phone.trim())
    setFieldErrors((prev) => ({ ...prev, phone: result.isValid ? undefined : result.error }))
    if (result.isValid && result.formatted && result.formatted !== phone) {
      setPhone(result.formatted)
    }
  }, [phone])

  const isFormValid = (() => {
    if (!name.trim()) return false
    const emailResult = validateEmail(email.trim())
    if (!emailResult.isValid) return false
    if (!phone.trim()) return false
    const phoneResult = validatePhone(phone.trim())
    if (!phoneResult.isValid) return false
    if (!programs.trim()) return false
    if (!experience.trim()) return false
    if (!tenure.trim()) return false
    if (!education.trim()) return false
    if (!portfolio) return false
    return true
  })()

  const handleSubmit = async () => {
    const errors: typeof fieldErrors = {}
    if (!name.trim()) errors.name = 'Имя и Фамилия обязательны'
    const emailResult = validateEmail(email.trim())
    if (!emailResult.isValid) errors.email = emailResult.error || 'Обязательное поле'
    if (!phone.trim()) {
      errors.phone = 'Телефон обязателен'
    } else {
      const phoneResult = validatePhone(phone.trim())
      if (!phoneResult.isValid) errors.phone = phoneResult.error
    }
    if (!programs.trim()) errors.programs = 'Обязательное поле'
    if (!experience.trim()) errors.experience = 'Обязательное поле'
    if (!tenure.trim()) errors.tenure = 'Обязательное поле'
    if (!education.trim()) errors.education = 'Обязательное поле'
    if (!portfolio) {
      alert('Загрузите резюме (PDF или DOC/DOCX)')
      if (Object.values(errors).some(Boolean)) setFieldErrors(errors)
      return
    }
    if (Object.values(errors).some(Boolean)) {
      setFieldErrors(errors)
      return
    }
    setIsSubmitting(true)
    try {
      await submitVacancyApplicationSimple(
        {
          fullName: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          programs: programs || undefined,
          experience: experience || undefined,
          tenure: tenure || undefined,
          education: education || undefined,
          resumeFile: portfolio,
        },
        {
          vacancyId: vacancy.id,
          vacancyTitle: vacancy.title,
          sourceType,
          sourceId: partnerId,
          sourceName: partnerName,
        },
      )
      onSuccess()
    } catch (error) {
      console.error('Vacancy modal apply:', error)
      alert(
        error instanceof Error
          ? error.message
          : 'Не удалось отправить отклик. Попробуйте позже.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col" style={{ gap: '30px', maxWidth: '612px' }}>
      {/* Header — same as detail page */}
      <div className="flex flex-col" style={{ gap: '24px' }}>
        <div className="flex flex-wrap gap-2">
          {vacancy.category ? (
            <span
              style={{
                padding: '4px 8px',
                borderRadius: '8px',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 400,
                fontSize: '15px',
                lineHeight: '22px',
                letterSpacing: '-0.09px',
                background: badgeStyle.background,
                color: badgeStyle.color,
              }}
            >
              {vacancy.category}
            </span>
          ) : (
            fallbackTags.map((tag, index) => (
              <span
                key={index}
                style={{
                  padding: '4px 8px',
                  borderRadius: '8px',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: 400,
                  fontSize: '15px',
                  lineHeight: '22px',
                  letterSpacing: '-0.09px',
                  backgroundColor:
                    index === 0 ? 'rgba(214, 147, 252, 0.1)' : 'rgba(147, 196, 252, 0.1)',
                  color: index === 0 ? '#d693fc' : '#93c4fc',
                }}
              >
                {tag}
              </span>
            ))
          )}
        </div>

        <div className="flex flex-col" style={{ gap: '14px' }}>
          <h2
            style={{
              fontFamily: 'Inter, sans-serif',
              fontWeight: 500,
              fontSize: '28px',
              lineHeight: '32px',
              letterSpacing: '-0.504px',
              color: '#FFF',
              margin: 0,
            }}
          >
            {vacancy.title}
          </h2>
          <p style={{ ...bodyTextStyle, margin: 0 }}>{vacancy.description}</p>
        </div>
      </div>

      {/* Form inputs */}
      <div className="flex flex-col" style={{ gap: '16px' }}>
        <VdmFloatInput
          id="vdm-name"
          label="Имя и Фамилия*"
          value={name}
          onChange={(v) => { setName(v); if (fieldErrors.name && v.trim()) setFieldErrors((p) => ({ ...p, name: undefined })) }}
          onBlur={() => { if (!name.trim()) setFieldErrors((p) => ({ ...p, name: 'Имя и Фамилия обязательны' })) }}
          error={fieldErrors.name}
        />
        <VdmFloatInput
          id="vdm-email"
          label="E-mail*"
          value={email}
          onChange={handleEmailChange}
          onBlur={handleEmailBlur}
          error={fieldErrors.email}
          type="email"
        />
        <VdmFloatInput
          id="vdm-phone"
          label="Телефон*"
          value={phone}
          onChange={handlePhoneChange}
          onBlur={handlePhoneBlur}
          error={fieldErrors.phone}
          type="tel"
        />
        <VdmFloatInput
          id="vdm-programs"
          label="Работа в программах*"
          value={programs}
          error={fieldErrors.programs}
          onChange={(v) => { setPrograms(v); if (fieldErrors.programs && v.trim()) setFieldErrors((p) => ({ ...p, programs: undefined })) }}
          onBlur={() => { if (!programs.trim()) setFieldErrors((p) => ({ ...p, programs: 'Обязательное поле' })) }}
        />
        <VdmFloatInput
          id="vdm-experience"
          label="Опыт работы*"
          value={experience}
          error={fieldErrors.experience}
          onChange={(v) => { setExperience(v); if (fieldErrors.experience && v.trim()) setFieldErrors((p) => ({ ...p, experience: undefined })) }}
          onBlur={() => { if (!experience.trim()) setFieldErrors((p) => ({ ...p, experience: 'Обязательное поле' })) }}
        />
        <VdmFloatInput
          id="vdm-tenure"
          label="Стаж*"
          value={tenure}
          error={fieldErrors.tenure}
          onChange={(v) => { setTenure(v); if (fieldErrors.tenure && v.trim()) setFieldErrors((p) => ({ ...p, tenure: undefined })) }}
          onBlur={() => { if (!tenure.trim()) setFieldErrors((p) => ({ ...p, tenure: 'Обязательное поле' })) }}
        />
        <VdmFloatInput
          id="vdm-education"
          label="Образование*"
          value={education}
          error={fieldErrors.education}
          onChange={(v) => { setEducation(v); if (fieldErrors.education && v.trim()) setFieldErrors((p) => ({ ...p, education: undefined })) }}
          onBlur={() => { if (!education.trim()) setFieldErrors((p) => ({ ...p, education: 'Обязательное поле' })) }}
        />
        <PortfolioUpload file={portfolio} onFileSelect={setPortfolio} />
      </div>

      {/* Buttons */}
      <div className="flex" style={{ gap: '10px' }}>
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          style={{
            padding: '16px 32px',
            backgroundColor: '#FFF',
            border: '1px solid #4f4f59',
            borderRadius: '8px',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 600,
            fontSize: '17px',
            lineHeight: '24px',
            letterSpacing: '-0.204px',
            color: '#1a1a1f',
            cursor: 'pointer',
            transition: 'opacity 0.2s',
          }}
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting || !isFormValid}
          style={{
            padding: '16px 32px',
            background: PRIMARY_GRADIENT,
            border: 'none',
            borderRadius: '8px',
            fontFamily: 'Inter, sans-serif',
            fontWeight: 600,
            fontSize: '17px',
            lineHeight: '24px',
            letterSpacing: '-0.204px',
            color: '#ebebf2',
            cursor: isSubmitting || !isFormValid ? 'not-allowed' : 'pointer',
            opacity: isSubmitting || !isFormValid ? 0.5 : 1,
            transition: 'opacity 0.2s',
          }}
        >
          {isSubmitting ? 'Отправка...' : 'Submit'}
        </button>
      </div>

      <style jsx global>{`
        .vdm-input-shell {
          display: flex;
          flex-direction: column;
          width: 100%;
          min-height: 56px;
          border-radius: 8px;
          background: rgba(79, 79, 89, 0.26);
          border: 1px solid transparent;
          box-sizing: border-box;
          transition:
            background 0.35s cubic-bezier(0.4, 0, 0.2, 1),
            box-shadow 0.35s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }

        .vdm-input-shell--gradient {
          background:
            linear-gradient(#141414, #141414) padding-box,
            linear-gradient(90deg, #ffe479 0%, #de6d4b 53.31%, #a55aff 100%) border-box;
          border: 1px solid transparent;
          box-shadow: inset 0 0 0 1px rgba(249, 166, 5, 0.16);
        }

        .vdm-input-shell--float .vdm-input-label {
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

        .vdm-input-shell--float.vdm-input-shell--raised .vdm-input-label {
          top: 8px;
          font-size: 12px;
          line-height: 16px;
          color: #a4a4b2;
        }

        .vdm-input-label--accent {
          color: #f9a605 !important;
        }

        .vdm-input-shell--float input {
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
          box-sizing: border-box;
          transition: padding 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .vdm-input-shell--float:not(.vdm-input-shell--raised) input {
          padding-top: 16px;
          padding-bottom: 16px;
        }

        .vdm-input-shell--float input::placeholder {
          color: transparent;
        }

        .vdm-input-shell--error {
          border: 1px solid #ef5541;
          background: rgba(56, 32, 35, 0.45);
          box-shadow: none;
        }

        .vdm-input-shell--error.vdm-input-shell--gradient {
          background: rgba(56, 32, 35, 0.45);
          border: 1px solid #ef5541;
          box-shadow: none;
        }

        .vdm-input-shell--error .vdm-input-label--accent {
          color: #ef5541 !important;
        }

        .vdm-field-error {
          display: block;
          margin: 4px 0 0;
          padding: 0 2px 0 4px;
          color: #ef5541;
          font-family: 'Inter', sans-serif;
          font-size: 11px;
          font-weight: 400;
          line-height: 14px;
        }

        /* Select field */
        .vdm-input-shell--select {
          padding: 8px 12px 8px 16px;
        }

        .vdm-input-shell--select:focus-within {
          background:
            linear-gradient(#141414, #141414) padding-box,
            linear-gradient(90deg, #ffe479 0%, #de6d4b 53.31%, #a55aff 100%) border-box;
          border: 1px solid transparent;
          box-shadow: inset 0 0 0 1px rgba(249, 166, 5, 0.16);
        }

        .vdm-select-row {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          min-height: 40px;
          padding: 8px 0;
          box-sizing: border-box;
        }

        .vdm-select-row__label {
          color: #a4a4b2;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.128px;
          pointer-events: none;
        }

        .vdm-input-shell--select.vdm-input-shell--filled .vdm-select-row__label {
          color: #fff;
        }

        .vdm-select-row__native {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          margin: 0;
          padding: 0;
          border: none;
          background: transparent;
          opacity: 0;
          cursor: pointer;
          appearance: none;
        }
      `}</style>
    </div>
  )
}

function SuccessPage({ onClose }: { onClose: () => void }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '280px',
        gap: '0',
      }}
    >
      <div
        style={{
          width: '557px',
          maxWidth: '100%',
          borderRadius: '12px',
          backgroundColor: '#27272f',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '24px',
            paddingTop: '32px',
            paddingBottom: '16px',
          }}
        >
          {/* Gradient checkmark icon */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px',
              borderRadius: '40px',
              backgroundColor: 'rgba(79, 79, 89, 0.22)',
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="vdm-success-check" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="2.67%" stopColor="#FEDA3B" />
                  <stop offset="38.9%" stopColor="#EF5541" />
                  <stop offset="77.17%" stopColor="#801FDB" />
                  <stop offset="98.46%" stopColor="#7E2A89" />
                </linearGradient>
              </defs>
              <path
                d="M9.55 18L3.85 12.3L5.275 10.875L9.55 15.15L18.725 5.975L20.15 7.4L9.55 18Z"
                fill="url(#vdm-success-check)"
              />
            </svg>
          </div>
          <p
            style={{
              margin: 0,
              maxWidth: '407px',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 400,
              fontSize: '17px',
              lineHeight: '20px',
              letterSpacing: '-0.068px',
              color: '#ebebf2',
              textAlign: 'center',
            }}
          >
            Заявка отправлена
          </p>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: '16px',
            paddingBottom: '32px',
            paddingLeft: '40px',
            paddingRight: '40px',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '12px 24px',
              borderRadius: '8px',
              backgroundColor: 'rgba(79, 79, 89, 0.22)',
              border: 'none',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 500,
              fontSize: '16px',
              lineHeight: '24px',
              letterSpacing: '-0.128px',
              color: '#ebebf2',
              cursor: 'pointer',
              textAlign: 'center',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(79, 79, 89, 0.35)' }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(79, 79, 89, 0.22)' }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

function ActionButtons({
  onApply,
}: {
  onApply: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-start" style={{ gap: '10px' }}>
      <button
        type="button"
        onClick={onApply}
        className="rounded-lg transition-opacity hover:opacity-90"
        style={{
          padding: '16px 24px',
          background: PRIMARY_GRADIENT,
          fontFamily: 'Inter, sans-serif',
          fontWeight: 600,
          fontSize: '17px',
          lineHeight: '24px',
          letterSpacing: '-0.204px',
          color: '#ebebf2',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        Откликнуться
      </button>
    </div>
  )
}

function SectionCard({ children }: { children: ReactNode }) {
  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{ backgroundColor: '#1e1e1f', padding: '24px' }}
    >
      {children}
    </div>
  )
}

export function VacancyDetailModal({
  vacancy,
  isOpen,
  onClose,
  onAskQuestion,
  partnerId,
  partnerName,
  sourceType = 'standalone',
}: VacancyDetailModalProps) {
  const [page, setPage] = useState<ModalPage>('detail')
  const [isMounted, setIsMounted] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isOpen) {
      setPage('detail')
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
  }, [page])

  if (!isOpen || !isMounted) return null

  const handleBackdropClick = (e: MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  const badgeVariant: CategoryVariant = vacancy.categoryVariant ?? 'blue'
  const badgeStyle = categoryBadgeStyles[badgeVariant]
  const fallbackTags = vacancy.tags?.length ? vacancy.tags : ['Вакансия']

  return createPortal(
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(6px)',
        zIndex: MODAL_Z_INDEX,
      }}
      onClick={handleBackdropClick}
    >
      <div
        className="relative w-full max-h-[90vh] mx-4"
        style={{
          maxWidth: page === 'success' ? '557px' : '672px',
          backgroundColor: page === 'success' ? 'transparent' : '#141414',
          borderRadius: '16px',
          overflow: 'hidden',
          transition: 'max-width 0.3s ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          ref={scrollRef}
          className="w-full h-full overflow-y-auto"
          style={{ maxHeight: '90vh', padding: page === 'success' ? '0' : '30px' }}
        >
        {page !== 'success' && (
          <button
            type="button"
            onClick={onClose}
            className="absolute flex items-center justify-center rounded-full transition-colors"
            style={{
              top: '30px',
              right: '30px',
              padding: '4px',
              color: 'rgba(255, 255, 255, 0.6)',
              zIndex: 1,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#FFF'
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)'
              e.currentTarget.style.backgroundColor = 'transparent'
            }}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {page === 'detail' ? (
          <div className="flex flex-col" style={{ gap: '30px', maxWidth: '612px' }}>
            {/* Header */}
            <div className="flex flex-col" style={{ gap: '24px' }}>
              <div className="flex flex-wrap gap-2">
                {vacancy.category ? (
                  <span
                    style={{
                      padding: '4px 8px',
                      borderRadius: '8px',
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 400,
                      fontSize: '15px',
                      lineHeight: '22px',
                      letterSpacing: '-0.09px',
                      background: badgeStyle.background,
                      color: badgeStyle.color,
                    }}
                  >
                    {vacancy.category}
                  </span>
                ) : (
                  fallbackTags.map((tag, index) => (
                    <span
                      key={index}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '8px',
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 400,
                        fontSize: '15px',
                        lineHeight: '22px',
                        letterSpacing: '-0.09px',
                        backgroundColor:
                          index === 0 ? 'rgba(214, 147, 252, 0.1)' : 'rgba(147, 196, 252, 0.1)',
                        color: index === 0 ? '#d693fc' : '#93c4fc',
                      }}
                    >
                      {tag}
                    </span>
                  ))
                )}
              </div>

              <div className="flex flex-col" style={{ gap: '14px' }}>
                <h2
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 500,
                    fontSize: '28px',
                    lineHeight: '32px',
                    letterSpacing: '-0.504px',
                    color: '#FFF',
                    margin: 0,
                  }}
                >
                  {vacancy.title}
                </h2>
                <p style={{ ...bodyTextStyle, margin: 0 }}>{vacancy.description}</p>
              </div>
            </div>

            {/* Content cards + actions */}
            <div className="flex flex-col" style={{ gap: '8px' }}>
              {vacancy.requirements && vacancy.requirements.length > 0 && (
                <SectionCard>
                  <div className="flex flex-col" style={{ gap: '12px' }}>
                    <h3 style={sectionTitleStyle}>Требования к кандидату</h3>
                    <div className="flex flex-col" style={{ gap: '14px' }}>
                      {vacancy.requirements.map((requirement, index) => (
                        <div key={index} className="flex items-start" style={{ gap: '10px' }}>
                          <div className="flex-shrink-0">
                            <CheckmarkIcon />
                          </div>
                          <span style={bodyTextStyle}>{requirement}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </SectionCard>
              )}

              {vacancy.responsibilities && vacancy.responsibilities.length > 0 && (
                <SectionCard>
                  <div className="flex flex-col" style={{ gap: '12px' }}>
                    <h3 style={sectionTitleStyle}>Обязанности</h3>
                    <ul
                      className="list-disc"
                      style={{
                        ...bodyTextStyle,
                        margin: 0,
                        paddingLeft: '25.5px',
                      }}
                    >
                      {vacancy.responsibilities.map((item, index) => (
                        <li key={index} style={{ marginBottom: index < vacancy.responsibilities!.length - 1 ? 0 : undefined }}>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </SectionCard>
              )}

              <div className="flex flex-col" style={{ gap: '30px' }}>
                {vacancy.conditions && vacancy.conditions.length > 0 && (
                  <SectionCard>
                    <div className="flex flex-col" style={{ gap: '12px' }}>
                      <h3 style={sectionTitleStyle}>Условия</h3>
                      <ul
                        className="list-disc"
                        style={{
                          ...bodyTextStyle,
                          margin: 0,
                          paddingLeft: '25.5px',
                        }}
                      >
                        {vacancy.conditions.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </SectionCard>
                )}

                <ActionButtons
                  onApply={() => setPage('apply')}
                />
              </div>
            </div>
          </div>
        ) : page === 'apply' ? (
          <ApplyFormPage
            vacancy={vacancy}
            onBack={() => setPage('detail')}
            onSuccess={() => setPage('success')}
            partnerId={partnerId}
            partnerName={partnerName}
            sourceType={sourceType}
          />
        ) : (
          <SuccessPage onClose={onClose} />
        )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
