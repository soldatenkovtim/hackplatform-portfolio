'use client'

import { useState, useRef, useCallback, useEffect, type FormEvent } from 'react'
import { ChevronDown, Upload, Link2 } from 'lucide-react'
import { Vacancy } from '@/entities/competition/types'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { validateEmail, validatePhone } from '@/shared/lib/validation'
import {
  submitVacancyApplication,
  type VacancyApplicationContext,
} from '@/shared/lib/vacancy-application-api'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const PRIMARY_GRADIENT =
  'linear-gradient(-8.29deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)'

const STEPS = [
  { title: 'Общая информация', progress: '1 шаг из 3 шагов' },
  { title: 'Опыт работы', progress: '2 шаг из 3 шагов' },
  { title: 'Портфолио', progress: '3 шаг из 3 шагов' },
] as const

const SOFTWARE_OPTIONS = [
  { value: 'excel', label: 'Microsoft Excel' },
  { value: 'python', label: 'Python' },
  { value: 'sql', label: 'SQL' },
  { value: 'cpp', label: 'C++' },
  { value: 'r', label: 'R / MATLAB' },
  { value: 'other', label: 'Другое' },
] as const

const SOFTWARE_PLACEHOLDER = 'Работа в программах'

const EXPERIENCE_OPTIONS = [
  { value: '', label: 'Опыт работы' },
  { value: 'none', label: 'Без опыта' },
  { value: 'lt1', label: 'Менее 1 года' },
  { value: '1-3', label: '1–3 года' },
  { value: '3-5', label: '3–5 лет' },
  { value: '5+', label: 'Более 5 лет' },
]

export interface VacancyApplyPayload {
  fullName: string
  email: string
  phone: string
  software: string[]
  experience: string
  tenure: string
  education: string
  portfolioLink: string
  resumeFile: File | null
}

interface VacancyApplySectionProps {
  vacancy: Vacancy
  sectionId?: string
  applicationContext?: VacancyApplicationContext
  onApply?: (payload: VacancyApplyPayload) => void | Promise<void>
}

type FormData = {
  fullName: string
  email: string
  phone: string
  software: string[]
  experience: string
  tenure: string
  education: string
  portfolioLink: string
  resumeFile: File | null
}

const EMPTY_FORM: FormData = {
  fullName: '',
  email: '',
  phone: '',
  software: [],
  experience: '',
  tenure: '',
  education: '',
  portfolioLink: '',
  resumeFile: null,
}

function isFieldRaised(hasFocus: boolean, hasValue: boolean) {
  return hasFocus || hasValue
}

export function VacancyApplySection({
  vacancy,
  sectionId = 'partner-vacancy-apply',
  applicationContext,
  onApply,
}: VacancyApplySectionProps) {
  const ctx: VacancyApplicationContext =
    applicationContext ?? {
      vacancyId: vacancy.id,
      vacancyTitle: vacancy.title,
    }
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormData>(EMPTY_FORM)
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ fullName?: string; email?: string; phone?: string; software?: string; experience?: string }>({})
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setStep(0)
    setForm(EMPTY_FORM)
    setFocusedField(null)
    setFieldErrors({})
    setIsSuccess(false)
  }, [vacancy.id])

  const update = useCallback(<K extends keyof FormData>(key: K, value: FormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }, [])

  const resetForm = () => {
    setStep(0)
    setForm(EMPTY_FORM)
    setFocusedField(null)
    setFieldErrors({})
    setIsSuccess(false)
  }

  const handleEmailChange = useCallback((value: string) => {
    update('email', value)
    if (!value.trim()) {
      setFieldErrors((prev) => ({ ...prev, email: undefined }))
      return
    }
    const result = validateEmail(value)
    setFieldErrors((prev) => ({ ...prev, email: result.isValid ? undefined : result.error }))
  }, [update])

  const handlePhoneChange = useCallback((value: string) => {
    update('phone', value)
    if (!value.trim()) {
      setFieldErrors((prev) => ({ ...prev, phone: undefined }))
      return
    }
    const result = validatePhone(value)
    if (!result.isValid) {
      setFieldErrors((prev) => ({ ...prev, phone: result.error }))
      return
    }
    setFieldErrors((prev) => ({ ...prev, phone: undefined }))
    if (result.formatted && result.formatted !== value) {
      update('phone', result.formatted)
    }
  }, [update])

  const validateStep1Fields = useCallback(() => {
    const emailResult = validateEmail(form.email.trim())
    const phoneResult = validatePhone(form.phone.trim())
    const errors: { fullName?: string; email?: string; phone?: string } = {}
    if (!form.fullName.trim()) errors.fullName = 'Обязательное поле'
    if (!emailResult.isValid) errors.email = emailResult.error
    if (!phoneResult.isValid) errors.phone = phoneResult.error
    setFieldErrors((prev) => ({ ...prev, ...errors }))
    return !errors.fullName && emailResult.isValid && phoneResult.isValid
  }, [form.fullName, form.email, form.phone])

  const validateStep2Fields = useCallback(() => {
    const errors: { software?: string; experience?: string } = {}
    if (form.software.length === 0) errors.software = 'Обязательное поле'
    if (!form.experience) errors.experience = 'Обязательное поле'
    setFieldErrors((prev) => ({ ...prev, ...errors }))
    return !errors.software && !errors.experience
  }, [form.software, form.experience])

  const isStep1Valid =
    form.fullName.trim().length > 0 &&
    validateEmail(form.email.trim()).isValid &&
    validatePhone(form.phone.trim()).isValid
  const isStep2Valid = form.software.length > 0 && Boolean(form.experience)
  const isStep3Valid = Boolean(form.resumeFile)

  const canProceed =
    step === 0 ? isStep1Valid : step === 1 ? isStep2Valid : isStep3Valid

  const handleFileSelect = (file: File | null) => {
    if (!file) {
      update('resumeFile', null)
      return
    }
    const ok =
      file.type === 'application/pdf' ||
      file.type === 'application/msword' ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    if (!ok) {
      alert('Пожалуйста, загрузите файл в формате PDF или DOC/DOCX')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('Файл не должен превышать 10 МБ')
      return
    }
    update('resumeFile', file)
  }

  const handleNext = () => {
    if (step === 0 && !validateStep1Fields()) return
    if (step === 1 && !validateStep2Fields()) return
    if (!canProceed) return
    if (step < 2) {
      setStep((s) => s + 1)
      return
    }
    void handleSubmit()
  }

  const handleSubmit = async () => {
    if (!isStep3Valid || isSubmitting) return
    setIsSubmitting(true)
    try {
      const payload: VacancyApplyPayload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        software: form.software,
        experience: form.experience,
        tenure: form.tenure.trim(),
        education: form.education.trim(),
        portfolioLink: form.portfolioLink.trim(),
        resumeFile: form.resumeFile,
      }
      if (onApply) {
        await onApply(payload)
      } else {
        await submitVacancyApplication(payload, ctx)
      }
      setIsSuccess(true)
    } catch (error) {
      console.error('Error submitting application:', error)
      alert('Произошла ошибка при отправке отклика')
    } finally {
      setIsSubmitting(false)
    }
  }

  const currentStep = STEPS[step]
  const isLastStep = step === 2
  const primaryLabel = isLastStep
    ? isSubmitting
      ? 'Отправка...'
      : 'Submit вакансию'
    : 'Следующий шаг'

  return (
    <section
      id={sectionId}
      className="vas-section"
      aria-labelledby="vas-section-title"
    >
      <div className="vas-inner">
        <div className="av-container">
          <div className="av-content">
            <div className="av-text-block">
              <div className="av-text-glow" aria-hidden />
              <h2 id="vas-section-title" className={`av-title ${interTight.className}`}>
                Отклик на вакансию
              </h2>
              <p className="av-vacancy-title">{vacancy.title}</p>
              {!isSuccess && (
                <>
                  <p className={`av-step-title ${step >= 1 ? 'av-step-title--lg' : ''}`}>
                    {currentStep.title}
                  </p>
                  <p className="av-step-progress">{currentStep.progress}</p>
                </>
              )}
            </div>

            {isSuccess ? (
              <div className="av-form">
                <ApplySuccessCard />
              </div>
            ) : (
              <form
                className="av-form"
                onSubmit={(e: FormEvent) => {
                  e.preventDefault()
                  handleNext()
                }}
              >
                <div className="av-fields">
                  {step === 0 && (
                    <>
                      <FloatInput
                        id="av-fullName"
                        label="Имя и Фамилия*"
                        value={form.fullName}
                        error={fieldErrors.fullName}
                        focused={focusedField === 'fullName'}
                        raised={isFieldRaised(focusedField === 'fullName', !!form.fullName)}
                        onFocus={() => setFocusedField('fullName')}
                        onBlur={() => {
                          setFocusedField(null)
                          if (!form.fullName.trim()) setFieldErrors((p) => ({ ...p, fullName: 'Обязательное поле' }))
                        }}
                        onChange={(v) => {
                          update('fullName', v)
                          if (fieldErrors.fullName && v.trim()) setFieldErrors((p) => ({ ...p, fullName: undefined }))
                        }}
                        required
                      />
                      <FloatInput
                        id="av-email"
                        label="E-mail*"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={form.email}
                        error={fieldErrors.email}
                        focused={focusedField === 'email'}
                        raised={isFieldRaised(focusedField === 'email', !!form.email)}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => {
                          setFocusedField(null)
                          const result = validateEmail(form.email.trim())
                          setFieldErrors((prev) => ({
                            ...prev,
                            email: result.isValid ? undefined : result.error,
                          }))
                        }}
                        onChange={handleEmailChange}
                        required
                      />
                      <FloatInput
                        id="av-phone"
                        label="Телефон*"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={form.phone}
                        error={fieldErrors.phone}
                        focused={focusedField === 'phone'}
                        raised={isFieldRaised(focusedField === 'phone', !!form.phone)}
                        onFocus={() => setFocusedField('phone')}
                        onBlur={() => {
                          setFocusedField(null)
                          const result = validatePhone(form.phone.trim())
                          setFieldErrors((prev) => ({
                            ...prev,
                            phone: result.isValid ? undefined : result.error,
                          }))
                          if (result.isValid && result.formatted && result.formatted !== form.phone) {
                            update('phone', result.formatted)
                          }
                        }}
                        onChange={handlePhoneChange}
                        required
                      />
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <MultiSelectField
                        id="av-software"
                        placeholder={SOFTWARE_PLACEHOLDER}
                        value={form.software}
                        options={[...SOFTWARE_OPTIONS]}
                        error={fieldErrors.software}
                        onChange={(v) => {
                          update('software', v)
                          if (fieldErrors.software && v.length > 0) setFieldErrors((p) => ({ ...p, software: undefined }))
                        }}
                      />
                      <SelectField
                        id="av-experience"
                        value={form.experience}
                        options={EXPERIENCE_OPTIONS}
                        error={fieldErrors.experience}
                        onChange={(v) => {
                          update('experience', v)
                          if (fieldErrors.experience && v) setFieldErrors((p) => ({ ...p, experience: undefined }))
                        }}
                      />
                      <FloatInput
                        id="av-tenure"
                        label="Стаж"
                        value={form.tenure}
                        focused={focusedField === 'tenure'}
                        raised={isFieldRaised(focusedField === 'tenure', !!form.tenure)}
                        onFocus={() => setFocusedField('tenure')}
                        onBlur={() => setFocusedField(null)}
                        onChange={(v) => update('tenure', v)}
                      />
                      <FloatInput
                        id="av-education"
                        label="Образование"
                        value={form.education}
                        focused={focusedField === 'education'}
                        raised={isFieldRaised(focusedField === 'education', !!form.education)}
                        onFocus={() => setFocusedField('education')}
                        onBlur={() => setFocusedField(null)}
                        onChange={(v) => update('education', v)}
                      />
                    </>
                  )}

                  {step === 2 && (
                    <div className="av-portfolio">
                      <p className="av-portfolio__hint">
                        GitHub, стратегия в виде файла или таблицы — можно загрузить здесь
                      </p>
                      <div className="av-portfolio__actions">
                        <button
                          type="button"
                          className="av-portfolio__row"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <div className="av-portfolio__icon av-portfolio__icon--upload">
                            <Upload className="w-5 h-5" />
                          </div>
                          <div className="av-portfolio__row-text">
                            <span className="av-portfolio__row-title">Upload файл*</span>
                            {form.resumeFile ? (
                              <span className="av-portfolio__row-sub av-portfolio__row-sub--filename">
                                {form.resumeFile.name}
                              </span>
                            ) : (
                              <span className="av-portfolio__row-sub">
                                Выберите файл размером до 10 мб в формате .pdf или .docx
                              </span>
                            )}
                          </div>
                        </button>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".pdf,.doc,.docx"
                          className="av-hidden"
                          onChange={(e) => handleFileSelect(e.target.files?.[0] ?? null)}
                        />

                        <div
                          className={`av-portfolio__row av-portfolio__row--link ${focusedField === 'link' ? 'av-portfolio__row--link-focused' : ''}`}
                        >
                          <div className="av-portfolio__icon av-portfolio__icon--link">
                            <Link2 className="w-5 h-5" aria-hidden />
                          </div>
                          <div className="av-portfolio__row-text">
                            <label className="av-portfolio__row-title" htmlFor="av-link">
                              Ссылка <span className="av-portfolio__optional">(необязательно)</span>
                            </label>
                            <input
                              id="av-link"
                              type="url"
                              inputMode="url"
                              className="av-portfolio__link-input"
                              placeholder="https://github.com/username"
                              value={form.portfolioLink}
                              onChange={(e) => update('portfolioLink', e.target.value)}
                              onFocus={() => setFocusedField('link')}
                              onBlur={() => setFocusedField(null)}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className={`av-submit ${canProceed ? 'av-submit--active' : ''}`}
                  disabled={!canProceed || isSubmitting}
                >
                  {primaryLabel}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .vas-section {
          position: relative;
          width: 100%;
          background: #000;
          padding: 100px 40px;
          scroll-margin-top: 88px;
          overflow: hidden;
        }

        .vas-inner {
          position: relative;
          width: 100%;
          max-width: 1130px;
          margin: 0 auto;
        }

        .av-container {
          position: relative;
        }

        .av-content {
          display: flex;
          gap: 16px;
          align-items: flex-start;
        }

        .av-text-block {
          position: relative;
          flex: 1 1 0;
          min-width: 0;
          max-width: 519px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .av-text-glow {
          position: absolute;
          left: -72px;
          top: -28px;
          width: min(580px, calc(100% + 64px));
          height: 248px;
          border-radius: 50%;
          background: radial-gradient(
            ellipse 90% 76% at 38% 32%,
            rgba(255, 72, 72, 0.38) 0%,
            rgba(200, 40, 55, 0.22) 38%,
            rgba(120, 20, 30, 0) 78%
          );
          filter: blur(82px);
          pointer-events: none;
          z-index: 0;
        }

        .av-title,
        .av-vacancy-title,
        .av-step-title,
        .av-step-progress {
          position: relative;
          z-index: 1;
          margin: 0;
        }

        .av-title {
          color: #fff;
          font-family: 'Inter Tight', sans-serif;
          font-size: clamp(32px, 4vw, 52px);
          font-weight: 400;
          line-height: 56px;
          letter-spacing: -1.04px;
        }

        .av-vacancy-title {
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 28px;
          font-weight: 500;
          line-height: 32px;
          letter-spacing: -0.504px;
        }

        .av-step-title {
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 24px;
          font-weight: 500;
          line-height: 28px;
          letter-spacing: -0.384px;
        }

        .av-step-title--lg {
          font-size: 28px;
          line-height: 32px;
          letter-spacing: -0.504px;
        }

        .av-step-progress {
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.17px;
        }

        .av-form {
          flex: 1 1 0;
          min-width: 0;
          max-width: 557px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .av-fields {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
        }

        .av-submit {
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
          cursor: not-allowed;
          transition: background 0.2s ease, color 0.2s ease, opacity 0.2s ease;
        }

        .av-submit--active {
          background: ${PRIMARY_GRADIENT};
          color: #fff;
          cursor: pointer;
        }

        .av-submit--active:hover {
          opacity: 0.92;
        }

        :global(.av-portfolio) {
          width: 100%;
          min-height: 279px;
          border-radius: 8px;
          background: rgba(79, 79, 89, 0.26);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        :global(.av-portfolio__hint) {
          margin: 0;
          padding: 12px 24px 13px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 500;
          line-height: 28px;
          letter-spacing: -0.44px;
        }

        :global(.av-portfolio__actions) {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 16px;
          padding: 25px 24px 24px;
        }

        :global(.av-portfolio__row) {
          display: flex;
          gap: 12px;
          align-items: center;
          width: 100%;
          min-height: 60px;
          padding: 0 16px 0 16px;
          border: 1px solid transparent;
          border-radius: 14px;
          background: #2f2f37;
          text-align: left;
          cursor: pointer;
          transition:
            background 0.2s ease,
            border-color 0.2s ease,
            box-shadow 0.2s ease;
          box-sizing: border-box;
        }

        :global(.av-portfolio__row:hover) {
          background: #383840;
        }

        :global(.av-portfolio__row--link) {
          cursor: text;
        }

        :global(.av-portfolio__row--link:hover) {
          background: #2f2f37;
        }

        :global(.av-portfolio__row--link-focused) {
          border-color: transparent;
          background:
            linear-gradient(#2f2f37, #2f2f37) padding-box,
            linear-gradient(90deg, #ffe479 0%, #de6d4b 53.31%, #a55aff 100%) border-box;
          box-shadow: inset 0 0 0 1px rgba(249, 166, 5, 0.12);
        }

        :global(.av-portfolio__icon) {
          flex-shrink: 0;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 999px;
          color: #fff;
        }

        :global(.av-portfolio__icon--upload) {
          background: rgba(255, 255, 255, 0.08);
          border: none;
        }

        :global(.av-portfolio__icon--link) {
          background: rgba(0, 188, 125, 0.1);
          color: #00bc7d;
        }

        :global(.av-portfolio__row-text) {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 1px;
          padding: 8px 0;
        }

        :global(.av-portfolio__row-title) {
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.112px;
        }

        :global(.av-portfolio__optional) {
          color: #6f6f7c;
          font-weight: 400;
        }

        :global(.av-portfolio__row-sub) {
          color: #6f6f7c;
          font-family: 'Inter', sans-serif;
          font-size: 11px;
          font-weight: 400;
          line-height: 16px;
          letter-spacing: 0.055px;
        }

        :global(.av-portfolio__row-sub--filename) {
          color: #ebebf2;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        :global(.av-portfolio__link-input) {
          width: 100%;
          border: none;
          background: transparent;
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 12px;
          font-weight: 400;
          line-height: 16px;
          letter-spacing: 0;
          outline: none;
          padding: 0;
          margin: 0;
        }

        :global(.av-portfolio__link-input::placeholder) {
          color: #71717a;
        }

        :global(.av-portfolio__link-input:not(:placeholder-shown)) {
          font-size: 14px;
          line-height: 20px;
          letter-spacing: -0.11px;
        }

        :global(.av-hidden) {
          display: none;
        }

        :global(.av-apply-success) {
          width: 100%;
          min-height: 279px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 24px;
          padding: 32px 24px 16px;
          border-radius: 8px;
          background: rgba(79, 79, 89, 0.26);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          box-sizing: border-box;
        }

        :global(.av-apply-success__icon-wrap) {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          border-radius: 40px;
          background: rgba(79, 79, 89, 0.22);
        }

        :global(.av-apply-success__text) {
          margin: 0;
          max-width: 407px;
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 20px;
          letter-spacing: -0.068px;
          text-align: center;
        }

        :global(.av-input-shell) {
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

        :global(.av-input-shell--gradient) {
          background:
            linear-gradient(#000, #000) padding-box,
            linear-gradient(90deg, #ffe479 0%, #de6d4b 53.31%, #a55aff 100%) border-box;
          border: 1px solid transparent;
          box-shadow: inset 0 0 0 1px rgba(249, 166, 5, 0.16);
        }

        :global(.av-input-shell--error) {
          border: 1px solid #ef5541;
          background: rgba(56, 32, 35, 0.45);
          box-shadow: none;
        }

        :global(.av-input-shell--error.av-input-shell--gradient) {
          background: rgba(56, 32, 35, 0.45);
          border: 1px solid #ef5541;
          box-shadow: none;
        }

        :global(.av-input-shell--error .av-input-label--accent) {
          color: #ef5541 !important;
        }

        :global(.av-field-error) {
          display: block;
          margin: 4px 0 0;
          padding: 0 2px 0 4px;
          color: #ef5541;
          font-family: 'Inter', sans-serif;
          font-size: 11px;
          font-weight: 400;
          line-height: 14px;
          letter-spacing: 0;
        }

        :global(.av-input-shell--float .av-input-label) {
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

        :global(.av-input-shell--float.av-input-shell--raised .av-input-label) {
          top: 8px;
          font-size: 12px;
          line-height: 16px;
          color: #a4a4b2;
        }

        :global(.av-input-label--accent) {
          color: #f9a605 !important;
        }

        :global(.av-input-shell--float input) {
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
        }

        :global(.av-input-shell--float:not(.av-input-shell--raised) input) {
          padding-top: 16px;
          padding-bottom: 16px;
        }

        :global(.av-input-shell--float input::placeholder) {
          color: transparent;
        }

        :global(.av-input-shell--plain) {
          padding: 8px 12px 8px 16px;
        }

        :global(.av-input-shell--plain .av-input-label) {
          display: block;
          margin: 0 0 0;
          padding: 8px 0 0;
          color: #a4a4b2;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.128px;
        }

        :global(.av-input-shell--plain input) {
          width: 100%;
          padding: 0;
          margin: 0;
          background: transparent;
          border: none;
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          line-height: 24px;
          letter-spacing: -0.128px;
          outline: none;
        }

        :global(.av-input-shell--select) {
          padding: 8px 12px 8px 16px;
        }

        :global(.av-select-row) {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          min-height: 40px;
          padding: 8px 0;
          box-sizing: border-box;
        }

        :global(.av-select-row__label) {
          color: #a4a4b2;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.128px;
          pointer-events: none;
        }

        :global(.av-input-shell--select.av-input-shell--filled .av-select-row__label) {
          color: #fff;
        }

        :global(.av-select-row__chevron) {
          flex-shrink: 0;
          color: #a4a4b2;
          pointer-events: none;
          transition: transform 0.2s ease;
        }

        :global(.av-select-row__native) {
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

        :global(.av-multiselect-wrap) {
          position: relative;
          width: 100%;
        }

        :global(.av-input-shell--multiselect) {
          position: relative;
        }

        :global(.av-input-shell--multiselect .av-select-row) {
          width: 100%;
          border: none;
          background: transparent;
          cursor: pointer;
          text-align: left;
        }

        :global(.av-select-row__label--wrap) {
          flex: 1;
          min-width: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        :global(.av-select-row__chevron--open) {
          transform: rotate(180deg);
        }

        :global(.av-multiselect-dropdown) {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          right: 0;
          z-index: 20;
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 6px;
          border-radius: 8px;
          background: #1e1e1f;
          border: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
        }

        :global(.av-multiselect-option) {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 6px;
          cursor: pointer;
          transition: background 0.15s ease;
        }

        :global(.av-multiselect-option:hover) {
          background: rgba(255, 255, 255, 0.06);
        }

        :global(.av-multiselect-option input) {
          width: 16px;
          height: 16px;
          margin: 0;
          accent-color: #f9a605;
          cursor: pointer;
          flex-shrink: 0;
        }

        :global(.av-multiselect-option span) {
          color: #ebebf2;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.128px;
        }

        @media (max-width: 960px) {
          .vas-section {
            padding: 72px 20px;
          }

          .av-content {
            flex-direction: column;
            gap: 32px;
          }

          .av-text-block {
            max-width: none;
          }

          .av-form {
            max-width: none;
            width: 100%;
          }
        }
      `}</style>
    </section>
  )
}

function ApplySuccessCard() {
  return (
    <div className="av-apply-success" role="status" aria-live="polite">
      <div className="av-apply-success__icon-wrap" aria-hidden>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="av-apply-check-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="2.67%" stopColor="#FEDA3B" />
              <stop offset="38.9%" stopColor="#EF5541" />
              <stop offset="77.17%" stopColor="#801FDB" />
              <stop offset="98.46%" stopColor="#7E2A89" />
            </linearGradient>
          </defs>
          <path
            d="M9.55 18L3.85 12.3L5.275 10.875L9.55 15.15L18.725 5.975L20.15 7.4L9.55 18Z"
            fill="url(#av-apply-check-gradient)"
          />
        </svg>
      </div>
      <p className="av-apply-success__text">Заявка отправлена</p>
    </div>
  )
}

function FloatInput({
  id,
  label,
  value,
  type = 'text',
  inputMode,
  autoComplete,
  focused,
  raised,
  error,
  onFocus,
  onBlur,
  onChange,
  required,
}: {
  id: string
  label: string
  value: string
  type?: string
  inputMode?: 'email' | 'tel' | 'text'
  autoComplete?: string
  focused: boolean
  raised: boolean
  error?: string
  onFocus: () => void
  onBlur: () => void
  onChange: (value: string) => void
  required?: boolean
}) {
  const hasError = Boolean(error)
  const showFocusGradient = focused && !hasError

  return (
    <div className="av-field-wrap">
      <div
        className={`av-input-shell av-input-shell--float ${raised ? 'av-input-shell--raised' : ''} ${showFocusGradient ? 'av-input-shell--gradient' : ''} ${value ? 'av-input-shell--filled' : ''} ${hasError ? 'av-input-shell--error' : ''}`}
      >
        <label
          className={`av-input-label ${focused || hasError ? 'av-input-label--accent' : ''}`}
          htmlFor={id}
        >
          {label}
        </label>
        <input
          id={id}
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          value={value}
          placeholder=" "
          required={required}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${id}-error` : undefined}
          onFocus={onFocus}
          onBlur={onBlur}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      {error ? (
        <span id={`${id}-error`} className="av-field-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  )
}

function PlainInput({
  id,
  label,
  value,
  focused,
  onFocus,
  onBlur,
  onChange,
}: {
  id: string
  label: string
  value: string
  focused: boolean
  onFocus: () => void
  onBlur: () => void
  onChange: (value: string) => void
}) {
  return (
    <div
      className={`av-input-shell av-input-shell--plain ${focused ? 'av-input-shell--gradient' : ''}`}
    >
      <label className="av-input-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onFocus={onFocus}
        onBlur={onBlur}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}

function MultiSelectField({
  id,
  placeholder,
  value,
  options,
  error,
  onChange,
}: {
  id: string
  placeholder: string
  value: string[]
  options: { value: string; label: string }[]
  error?: string
  onChange: (value: string[]) => void
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [open])

  const selectedLabels = options
    .filter((opt) => value.includes(opt.value))
    .map((opt) => opt.label)

  const displayLabel = selectedLabels.length > 0 ? selectedLabels.join(', ') : placeholder

  const toggleOption = (optionValue: string) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue))
      return
    }
    onChange([...value, optionValue])
  }

  return (
    <div ref={rootRef} className="av-multiselect-wrap">
      <div
        className={`av-input-shell av-input-shell--select av-input-shell--multiselect ${value.length > 0 ? 'av-input-shell--filled' : ''} ${open ? 'av-input-shell--open' : ''} ${error ? 'av-input-shell--error' : ''}`}
      >
        <button
          type="button"
          id={id}
          className="av-select-row"
          aria-expanded={open}
          aria-haspopup="listbox"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="av-select-row__label av-select-row__label--wrap">{displayLabel}</span>
          <ChevronDown
            className={`av-select-row__chevron ${open ? 'av-select-row__chevron--open' : ''}`}
            size={16}
            aria-hidden
          />
        </button>
        {open && (
          <div className="av-multiselect-dropdown" role="listbox" aria-multiselectable>
            {options.map((opt) => {
              const checked = value.includes(opt.value)
              return (
                <label key={opt.value} className="av-multiselect-option">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleOption(opt.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              )
            })}
          </div>
        )}
      </div>
      {error ? <span className="av-field-error" role="alert">{error}</span> : null}
    </div>
  )
}

function SelectField({
  id,
  value,
  options,
  error,
  onChange,
}: {
  id: string
  value: string
  options: { value: string; label: string }[]
  error?: string
  onChange: (value: string) => void
}) {
  const selectedOption = options.find((opt) => opt.value === value)
  const displayLabel = selectedOption?.value
    ? selectedOption.label
    : (options[0]?.label ?? '')

  return (
    <div className="av-field-wrap">
    <div
      className={`av-input-shell av-input-shell--select ${value ? 'av-input-shell--filled' : ''} ${error ? 'av-input-shell--error' : ''}`}
    >
      <div className="av-select-row">
        <span className="av-select-row__label">{displayLabel}</span>
        <ChevronDown className="av-select-row__chevron" size={16} aria-hidden />
        <select
          id={id}
          className="av-select-row__native"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={displayLabel}
        >
          {options.map((opt) => (
            <option key={opt.value || 'empty'} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
    {error ? <span className="av-field-error" role="alert">{error}</span> : null}
    </div>
  )
}

