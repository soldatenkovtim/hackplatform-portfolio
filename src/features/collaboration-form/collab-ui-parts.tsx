'use client'

import type { ChangeEvent, ReactNode, Ref, RefObject } from 'react'
import { Check, ChevronDown, Globe, Upload } from 'lucide-react'
import { CollabFloatingField } from './collab-floating-field'

export function CollabMobileHeader({
  title,
  onEdit,
  step,
  totalSteps,
}: {
  title: string
  onEdit: () => void
  step: number
  totalSteps: number
}) {
  return (
    <div className="flex flex-col gap-3 w-full">
      <div className="flex items-center justify-between w-full">
        <h2 className="text-[20px] font-medium leading-6 tracking-[-0.28px] text-white">{title}</h2>
        <button
          type="button"
          onClick={onEdit}
          className="text-[12px] leading-4 transition-opacity hover:opacity-80"
          style={{ color: 'rgba(255, 255, 255, 0.72)' }}
        >
          Edit
        </button>
      </div>
      <p className="text-[14px] font-medium leading-6 tracking-[-0.168px] uppercase" style={{ color: '#a4a4b2' }}>
        Progress: {step} of {totalSteps} steps
      </p>
    </div>
  )
}

export function CollabMobileField({
  label,
  value,
  onChange,
  multiline = true,
  hasError,
  hint,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  multiline?: boolean
  hasError?: boolean
  hint?: string
}) {
  return (
    <div className="flex flex-col gap-2 w-full">
      <CollabFloatingField label={label} value={value} onChange={onChange} multiline={multiline} hasError={hasError} />
      {hint && (
        <p className="text-[14px] leading-5" style={{ color: 'rgba(255, 255, 255, 0.56)' }}>
          {hint}
        </p>
      )}
    </div>
  )
}

export function CollabMobileSelect({
  placeholder,
  options,
  isOpen,
  onToggle,
  hasError,
  multi = false,
  value,
  onSelect,
  selectedValues,
  onToggleValue,
}: {
  placeholder: string
  options: Array<{ value: string; label: string }>
  isOpen: boolean
  onToggle: () => void
  hasError?: boolean
  multi?: boolean
  value?: string
  onSelect?: (value: string) => void
  selectedValues?: string[]
  onToggleValue?: (value: string) => void
}) {
  const hasValue = multi ? (selectedValues?.length ?? 0) > 0 : !!value
  const displayLabel = multi
    ? selectedValues?.length
      ? options
          .filter((option) => selectedValues.includes(option.value))
          .map((option) => option.label)
          .join(', ')
      : placeholder
    : value
      ? options.find((option) => option.value === value)?.label
      : placeholder

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-start justify-between gap-2 rounded-lg pl-4 pr-3 py-4 text-left transition-colors"
        style={{
          backgroundColor: 'rgba(79, 79, 89, 0.26)',
          border: hasError ? '1px solid #ef4444' : '1px solid transparent',
        }}
      >
        <span
          className="flex-1 text-[16px] leading-6 tracking-[-0.128px] break-words"
          style={{ color: hasValue ? '#FFFFFF' : '#a4a4b2' }}
        >
          {displayLabel}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          style={{ color: '#a4a4b2' }}
        />
      </button>

      {isOpen && (
        <div
          className="absolute left-[-6px] right-[-6px] top-full z-30 mt-1.5 rounded-lg overflow-hidden flex flex-col gap-1 px-1 py-2"
          style={{
            backgroundColor: '#1a1a1f',
            boxShadow:
              '0px 0px 1px 0px rgba(0,0,0,0.24), 0px 5px 10px 0px rgba(0,0,0,0.32), 0px 15px 30px 0px rgba(0,0,0,0.32)',
          }}
        >
          {options.map((option, index) => {
            const isSelected = multi ? !!selectedValues?.includes(option.value) : value === option.value
            return (
              <div key={option.value} className="flex flex-col">
                <button
                  type="button"
                  onClick={() => (multi ? onToggleValue?.(option.value) : onSelect?.(option.value))}
                  className="flex min-h-10 items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/5"
                >
                  <span
                    className="flex items-center justify-center shrink-0 transition-colors"
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: multi ? 4 : isSelected ? 10 : 9,
                      backgroundColor: isSelected ? '#6553c9' : 'rgba(79, 79, 89, 0)',
                      border: isSelected ? 'none' : '2px solid #4f4f59',
                    }}
                  >
                    {isSelected && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                  </span>
                  <span className="flex-1 text-left text-[14px] leading-5 tracking-[-0.056px]" style={{ color: '#ebebf2' }}>
                    {option.label}
                  </span>
                </button>
                {index < options.length - 1 && (
                  <div className="h-px w-full" style={{ backgroundColor: 'rgba(255, 255, 255, 0.06)' }} />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function CollabMobileUpload({
  heading,
  fileName,
  fileInputRef,
  accept = '.pdf,.docx',
  fileHint = 'Choose a file up to 10 MB in .pdf or .docx format',
  onPickFile,
  linkOpen,
  onToggleLink,
  linkValue,
  onChangeLink,
  linkPlaceholder,
  children,
}: {
  heading: ReactNode
  fileName?: string
  fileInputRef: RefObject<HTMLInputElement | null>
  accept?: string
  fileHint?: string
  onPickFile: (event: ChangeEvent<HTMLInputElement>) => void
  linkOpen: boolean
  onToggleLink: () => void
  linkValue: string
  onChangeLink: (value: string) => void
  linkPlaceholder: string
  children?: ReactNode
}) {
  return (
    <div
      className="w-full rounded-lg flex flex-col"
      style={{ backgroundColor: 'rgba(79, 79, 89, 0.26)', boxShadow: '0px 25px 50px -12px rgba(0,0,0,0.25)' }}
    >
      <div className="px-4 pt-3 pb-[13px]" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <p className="text-[16px] font-medium leading-6 tracking-[-0.32px] text-white">{heading}</p>
      </div>
      <div className="px-4 py-5 flex flex-col gap-4">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-3 h-16 pl-4 pr-3 rounded-[14px] text-left transition-opacity hover:opacity-90"
          style={{ backgroundColor: '#151519' }}
        >
          <span className="shrink-0 flex items-center justify-center rounded-full" style={{ width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.06)' }}>
            <Upload className="w-5 h-5 text-white" />
          </span>
          <span className="flex flex-col min-w-0">
            <span className="text-[14px] leading-6 tracking-[-0.112px] text-white truncate">{fileName || 'Upload file'}</span>
            <span className="text-[11px] leading-4 tracking-[0.055px] truncate" style={{ color: '#6f6f7c' }}>
              {fileHint}
            </span>
          </span>
        </button>
        <input ref={fileInputRef as Ref<HTMLInputElement>} type="file" accept={accept} className="hidden" onChange={onPickFile} />

        <button
          type="button"
          onClick={onToggleLink}
          className="flex items-center gap-3 h-16 pl-4 pr-3 rounded-[14px] text-left transition-opacity hover:opacity-90"
          style={{ backgroundColor: '#151519' }}
        >
          <span className="shrink-0 flex items-center justify-center rounded-full" style={{ width: 40, height: 40, backgroundColor: 'rgba(0,188,125,0.1)' }}>
            <Globe className="w-5 h-5" style={{ color: '#00bc7d' }} />
          </span>
          <span className="flex flex-col min-w-0">
            <span className="text-[14px] leading-5 tracking-[-0.1504px] text-white truncate">Link</span>
            <span className="text-[12px] leading-4 truncate" style={{ color: '#71717a' }}>
              Crawl website
            </span>
          </span>
        </button>

        {linkOpen && (
          <input
            type="url"
            value={linkValue}
            onChange={(event) => onChangeLink(event.target.value)}
            placeholder={linkPlaceholder}
            className="w-full rounded-lg px-4 py-3 text-[14px] leading-6 text-white placeholder:text-[#6f6f7c] focus:outline-none"
            style={{ backgroundColor: '#151519', border: '1px solid rgba(255,255,255,0.08)' }}
          />
        )}

        {children}
      </div>
    </div>
  )
}

export function CollabMobileError({
  show,
  text = 'Fill in required fields to continue',
}: {
  show: boolean
  text?: string
}) {
  if (!show) return null
  return (
    <p className="text-[14px] leading-5" style={{ color: '#ef4444' }}>
      {text}
    </p>
  )
}

export function CollabMobileButtons({
  primaryLabel,
  savingLabel,
  isSaving,
  onPrimary,
  primaryDisabled,
  onBack,
}: {
  primaryLabel: string
  savingLabel: string
  isSaving: boolean
  onPrimary: () => void
  primaryDisabled: boolean
  onBack: () => void
}) {
  return (
    <>
      <button
        type="button"
        onClick={onPrimary}
        disabled={primaryDisabled}
        className="w-full shrink-0 flex h-[50px] min-h-[50px] items-center justify-center rounded-[10px] px-6 font-semibold text-[17px] leading-6 tracking-[-0.204px] transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ backgroundColor: '#FFFFFF', color: '#1a1a1f', boxSizing: 'border-box' }}
      >
        {isSaving ? savingLabel : primaryLabel}
      </button>
      <button
        type="button"
        onClick={onBack}
        disabled={isSaving}
        className="w-full shrink-0 flex h-[50px] min-h-[50px] items-center justify-center rounded-[10px] px-6 font-semibold text-[17px] leading-6 tracking-[-0.204px] text-white transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ backgroundColor: '#2f2f37', boxSizing: 'border-box' }}
      >
        Back
      </button>
    </>
  )
}

export function CollabDesktopStepHeader({
  title,
  step,
  totalSteps,
  interTightClassName,
}: {
  title: string
  step: number
  totalSteps: number
  interTightClassName: string
}) {
  const gradientId = `collabStepRing-${title}-${step}`.replace(/\s+/g, '-')
  return (
    <div className="flex items-center justify-between w-full">
      <h2 className={`${interTightClassName} text-[22px] sm:text-[28px] font-medium leading-8 tracking-[-0.504px] text-white`}>
        {title}
      </h2>
      <div className="relative shrink-0" style={{ width: 54, height: 54 }}>
        <svg width="54" height="54" viewBox="0 0 54 54" className="-rotate-90">
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEDA3B" />
              <stop offset="35%" stopColor="#EF5541" />
              <stop offset="75%" stopColor="#801FDB" />
              <stop offset="100%" stopColor="#7E2A89" />
            </linearGradient>
          </defs>
          <circle cx="27" cy="27" r="24" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
          <circle
            cx="27"
            cy="27"
            r="24"
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 24}
            strokeDashoffset={2 * Math.PI * 24 * (1 - step / totalSteps)}
          />
        </svg>
        <span
          className={`${interTightClassName} absolute inset-0 flex items-center justify-center text-white`}
          style={{ fontSize: 23.625, letterSpacing: '-0.4725px' }}
        >
          {step}
        </span>
      </div>
    </div>
  )
}

export function CollabDesktopUpload({
  heading,
  fileName,
  fileInputRef,
  onPickFile,
  linkOpen,
  onToggleLink,
  linkValue,
  onChangeLink,
  linkPlaceholder,
  children,
}: {
  heading: ReactNode
  fileName?: string
  fileInputRef: RefObject<HTMLInputElement | null>
  onPickFile: (event: ChangeEvent<HTMLInputElement>) => void
  linkOpen: boolean
  onToggleLink: () => void
  linkValue: string
  onChangeLink: (value: string) => void
  linkPlaceholder: string
  children?: ReactNode
}) {
  return (
    <div
      className="w-full rounded-lg flex flex-col"
      style={{ backgroundColor: 'rgba(79, 79, 89, 0.26)', boxShadow: '0px 25px 50px -12px rgba(0,0,0,0.25)' }}
    >
      <div className="px-6 pt-3 pb-[13px]" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <p className="text-[16px] sm:text-[18px] font-medium leading-7 tracking-[-0.44px] text-white">{heading}</p>
      </div>
      <div className="px-6 py-6 flex flex-col sm:flex-row gap-4">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 flex items-center gap-3 h-16 pl-4 pr-3 rounded-[14px] text-left transition-opacity hover:opacity-90"
          style={{ backgroundColor: '#151519' }}
        >
          <span className="shrink-0 flex items-center justify-center rounded-full" style={{ width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.06)' }}>
            <Upload className="w-5 h-5 text-white" />
          </span>
          <span className="flex flex-col min-w-0">
            <span className="text-[14px] leading-6 tracking-[-0.112px] text-white truncate">{fileName || 'Upload file'}</span>
            <span className="text-[11px] leading-4 tracking-[0.055px] truncate" style={{ color: '#6f6f7c' }}>
              Choose a file up to 10 MB in .pdf or .docx format
            </span>
          </span>
        </button>
        <input ref={fileInputRef as Ref<HTMLInputElement>} type="file" accept=".pdf,.docx" className="hidden" onChange={onPickFile} />

        <button
          type="button"
          onClick={onToggleLink}
          className="flex-1 flex items-center gap-3 h-16 pl-4 pr-3 rounded-[14px] text-left transition-opacity hover:opacity-90"
          style={{ backgroundColor: '#151519' }}
        >
          <span className="shrink-0 flex items-center justify-center rounded-full" style={{ width: 40, height: 40, backgroundColor: 'rgba(0,188,125,0.1)' }}>
            <Globe className="w-5 h-5" style={{ color: '#00bc7d' }} />
          </span>
          <span className="flex flex-col min-w-0">
            <span className="text-[14px] leading-5 tracking-[-0.1504px] text-white truncate">Link</span>
            <span className="text-[12px] leading-4 truncate" style={{ color: '#71717a' }}>
              Crawl website
            </span>
          </span>
        </button>
      </div>

      {linkOpen && (
        <div className="px-6 pb-6">
          <input
            type="url"
            value={linkValue}
            onChange={(event) => onChangeLink(event.target.value)}
            placeholder={linkPlaceholder}
            className="w-full rounded-lg px-4 py-3 text-[14px] leading-6 text-white placeholder:text-[#6f6f7c] focus:outline-none"
            style={{ backgroundColor: '#151519', border: '1px solid rgba(255,255,255,0.08)' }}
          />
        </div>
      )}

      {children && <div className="px-6 pb-6">{children}</div>}
    </div>
  )
}

export function CollabDesktopSelect({
  placeholder,
  options,
  value,
  selectedValues,
  multi = false,
  hasError = false,
  isOpen,
  onToggle,
  onSelect,
  onToggleValue,
}: {
  placeholder: string
  options: Array<{ value: string; label: string }>
  value?: string
  selectedValues?: string[]
  multi?: boolean
  hasError?: boolean
  isOpen: boolean
  onToggle: () => void
  onSelect?: (value: string) => void
  onToggleValue?: (value: string) => void
}) {
  const hasValue = multi ? (selectedValues?.length ?? 0) > 0 : !!value
  const display = multi
    ? selectedValues?.length
      ? options.filter((option) => selectedValues.includes(option.value)).map((option) => option.label).join(', ')
      : placeholder
    : value
      ? options.find((option) => option.value === value)?.label
      : placeholder

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-2 rounded-lg pl-4 pr-3 py-4 text-left transition-colors"
        style={{
          backgroundColor: 'rgba(79, 79, 89, 0.26)',
          border: hasError ? '1px solid #ef4444' : '1px solid transparent',
        }}
      >
        <span className="text-[16px] leading-6 tracking-[-0.128px]" style={{ color: hasValue ? '#FFFFFF' : '#a4a4b2' }}>
          {display}
        </span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} style={{ color: '#a4a4b2' }} />
      </button>

      {isOpen && (
        <div
          className="absolute left-[-6px] right-[-6px] top-full z-30 mt-1.5 rounded-lg overflow-hidden flex flex-col gap-1 px-1 py-2"
          style={{
            backgroundColor: '#1a1a1f',
            boxShadow:
              '0px 0px 1px 0px rgba(0,0,0,0.24), 0px 5px 10px 0px rgba(0,0,0,0.32), 0px 15px 30px 0px rgba(0,0,0,0.32)',
          }}
        >
          {options.map((option, index) => {
            const isSelected = multi ? !!selectedValues?.includes(option.value) : value === option.value
            return (
              <div key={option.value} className="flex flex-col">
                <button
                  type="button"
                  onClick={() => (multi ? onToggleValue?.(option.value) : onSelect?.(option.value))}
                  className="flex h-10 items-center gap-2 rounded-lg px-2 transition-colors hover:bg-white/5"
                >
                  <span
                    className="flex items-center justify-center shrink-0 transition-colors"
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: multi ? 4 : isSelected ? 10 : 9,
                      backgroundColor: isSelected ? '#6553c9' : 'rgba(79, 79, 89, 0)',
                      border: isSelected ? 'none' : '2px solid #4f4f59',
                    }}
                  >
                    {isSelected && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                  </span>
                  <span className="flex-1 text-left text-[14px] leading-5 tracking-[-0.056px] truncate" style={{ color: '#ebebf2' }}>
                    {option.label}
                  </span>
                </button>
                {index < options.length - 1 && (
                  <div className="h-px w-full" style={{ backgroundColor: 'rgba(255, 255, 255, 0.06)' }} />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
