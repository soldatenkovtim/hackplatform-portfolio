'use client'

import { Check, ChevronDown } from 'lucide-react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { SuccessModal } from '@/shared/ui/success-modal/success-modal'
import {
  COLLABORATION_DESCRIPTOR_OPTIONS,
  COLLABORATION_FIELD_META,
  COLLABORATION_SELECT_OPTIONS,
  COLLABORATION_STARTUP_PRESENTATION_SLIDES,
} from './constants'
import {
  CollabDesktopSelect,
  CollabDesktopStepHeader,
  CollabDesktopUpload,
  CollabMobileButtons,
  CollabMobileError,
  CollabMobileField,
  CollabMobileHeader,
  CollabMobileSelect,
  CollabMobileUpload,
} from './collab-ui-parts'
import { useCollaborationForm, type CollaborationFormProfile } from './use-collaboration-form'
import type { CollaborationDescriptor, CollaborationFieldId } from './types'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface CollaborationFormProps<T extends CollaborationFormProfile = CollaborationFormProfile> {
  profile: T | null
  setProfile: (profile: T) => void
  variant: 'mobile' | 'desktop'
  showStatusBar?: boolean
}

function CollabMobileDescriptorLabel({
  label,
  mobileTitle,
  mobileSubtitle,
  selected = false,
}: {
  label: string
  mobileTitle?: string
  mobileSubtitle?: string
  selected?: boolean
}) {
  const title = mobileTitle ?? label
  if (!mobileSubtitle) {
    return <span style={{ color: selected ? '#FFFFFF' : '#ebebf2' }}>{title}</span>
  }

  return (
    <span className="flex flex-col gap-0.5 min-w-0">
      <span className="text-[16px] leading-6 tracking-[-0.128px] font-medium break-words" style={{ color: selected ? '#FFFFFF' : '#ebebf2' }}>
        {title}
      </span>
      <span className="text-[13px] leading-5 tracking-[-0.06px] break-words" style={{ color: 'rgba(255, 255, 255, 0.56)' }}>
        {mobileSubtitle}
      </span>
    </span>
  )
}

export function CollaborationForm<T extends CollaborationFormProfile>({ profile, setProfile, variant, showStatusBar = true }: CollaborationFormProps<T>) {
  const {
    descriptor,
    setDescriptorAndReset,
    step,
    totalSteps,
    progressStep,
    currentStepConfig,
    values,
    setFieldValue,
    toggleMultiValue,
    openSelect,
    toggleSelect,
    setOpenSelect,
    selectRefs,
    isSaving,
    showErrors,
    submitSuccess,
    setSubmitSuccess,
    isStartupInstructionOpen,
    setIsStartupInstructionOpen,
    uploadLinkOpen,
    setUploadLinkOpen,
    fileInputRefs,
    handleCategoryNext,
    handleNext,
    goStep,
    isFieldInvalid,
    isCurrentStepValid,
    pickFile,
    getUploadHeading,
    getUploadLinkField,
    getUploadPlaceholder,
  } = useCollaborationForm({ profile, setProfile })

  const renderField = (fieldId: CollaborationFieldId, isMobile: boolean) => {
    const fieldMeta = COLLABORATION_FIELD_META[fieldId]
    if (!fieldMeta) return null

    if (fieldMeta.type === 'select' && fieldMeta.optionsKey) {
      const options = COLLABORATION_SELECT_OPTIONS[fieldMeta.optionsKey]
      if (isMobile) {
        return (
          <div key={fieldId} ref={selectRefs[fieldId as keyof typeof selectRefs]}>
            <CollabMobileSelect
              placeholder={fieldMeta.label}
              options={options}
              value={String(values[fieldId] || '')}
              isOpen={openSelect === fieldId}
              onToggle={() => toggleSelect(fieldId as keyof typeof selectRefs)}
              onSelect={(value) => {
                setFieldValue(fieldId, value)
                setOpenSelect(null)
              }}
              hasError={isFieldInvalid(fieldId)}
            />
          </div>
        )
      }

      return (
        <div key={fieldId} ref={selectRefs[fieldId as keyof typeof selectRefs]}>
          <CollabDesktopSelect
            placeholder={fieldMeta.label}
            options={options}
            value={String(values[fieldId] || '')}
            isOpen={openSelect === fieldId}
            onToggle={() => toggleSelect(fieldId as keyof typeof selectRefs)}
            onSelect={(value) => {
              setFieldValue(fieldId, value)
              setOpenSelect(null)
            }}
            hasError={isFieldInvalid(fieldId)}
          />
        </div>
      )
    }

    if (fieldMeta.type === 'multi-select' && fieldMeta.optionsKey) {
      const options = COLLABORATION_SELECT_OPTIONS[fieldMeta.optionsKey]
      const selectedValues = Array.isArray(values[fieldId]) ? values[fieldId] : []
      if (isMobile) {
        return (
          <div key={fieldId} ref={selectRefs[fieldId as keyof typeof selectRefs]}>
            <CollabMobileSelect
              placeholder={fieldMeta.label}
              options={options}
              multi
              selectedValues={selectedValues}
              isOpen={openSelect === fieldId}
              onToggle={() => toggleSelect(fieldId as keyof typeof selectRefs)}
              onToggleValue={(value) => toggleMultiValue(fieldId, value)}
              hasError={isFieldInvalid(fieldId)}
            />
          </div>
        )
      }

      return (
        <div key={fieldId} ref={selectRefs[fieldId as keyof typeof selectRefs]}>
          <CollabDesktopSelect
            placeholder={fieldMeta.label}
            options={options}
            multi
            selectedValues={selectedValues}
            isOpen={openSelect === fieldId}
            onToggle={() => toggleSelect(fieldId as keyof typeof selectRefs)}
            onToggleValue={(value) => toggleMultiValue(fieldId, value)}
            hasError={isFieldInvalid(fieldId)}
          />
        </div>
      )
    }

    if (isMobile) {
      return (
        <CollabMobileField
          key={fieldId}
          label={fieldMeta.label}
          hint={fieldMeta.hint}
          multiline={fieldMeta.multiline}
          value={String(values[fieldId] || '')}
          onChange={(value) => setFieldValue(fieldId, value)}
          hasError={isFieldInvalid(fieldId)}
        />
      )
    }

    return (
      <div key={fieldId} className={fieldMeta.hint ? 'flex flex-col gap-1.5 w-full' : 'w-full'}>
        <CollabMobileField
          label={fieldMeta.label}
          hint={fieldMeta.hint}
          multiline={fieldMeta.multiline}
          value={String(values[fieldId] || '')}
          onChange={(value) => setFieldValue(fieldId, value)}
          hasError={isFieldInvalid(fieldId)}
        />
      </div>
    )
  }

  const renderCategoryStep = (isMobile: boolean) => {
    if (!isMobile) {
      return (
        <div className="w-full rounded-lg pt-5 pb-[30px] px-4 sm:px-10 flex flex-col gap-6" style={{ backgroundColor: '#151519' }}>
          <h2 className={`${interTight.className} text-[22px] sm:text-[28px] font-medium leading-8 tracking-[-0.504px] text-white`}>
            About you
          </h2>
          <div className="relative flex flex-col gap-1.5 max-w-[1064px]" ref={selectRefs.descriptor}>
            <button
              type="button"
              onClick={() => toggleSelect('descriptor')}
              className="w-full flex items-center justify-between gap-2 rounded-lg pl-4 pr-3 py-4 text-left transition-colors"
              style={{ backgroundColor: 'rgba(79, 79, 89, 0.26)' }}
            >
              <span className="text-[16px] leading-6 tracking-[-0.128px]" style={{ color: descriptor ? '#FFFFFF' : '#a4a4b2' }}>
                {descriptor
                  ? COLLABORATION_DESCRIPTOR_OPTIONS.find((option) => option.value === descriptor)?.label
                  : 'What best describes you?'}
              </span>
              <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openSelect === 'descriptor' ? 'rotate-180' : ''}`} style={{ color: '#a4a4b2' }} />
            </button>
            <p className="text-[14px] leading-5" style={{ color: 'rgba(255, 255, 255, 0.56)' }}>
              Choose the option that fits best
            </p>

            {openSelect === 'descriptor' && (
              <div
                className="absolute left-0 right-0 top-full z-30 mt-1.5 rounded-lg overflow-hidden flex flex-col gap-1 px-1 py-2"
                style={{
                  backgroundColor: '#1a1a1f',
                  boxShadow:
                    '0px 0px 1px 0px rgba(0,0,0,0.24), 0px 5px 10px 0px rgba(0,0,0,0.32), 0px 15px 30px 0px rgba(0,0,0,0.32)',
                }}
              >
                {COLLABORATION_DESCRIPTOR_OPTIONS.map((option, index) => {
                  const isSelected = descriptor === option.value
                  return (
                    <div key={option.value} className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => {
                          setDescriptorAndReset(option.value)
                          setOpenSelect(null)
                        }}
                        className="flex h-10 items-center gap-2 rounded-lg px-2 transition-colors hover:bg-white/5"
                      >
                        <span
                          className="flex items-center justify-center shrink-0 transition-colors"
                          style={{
                            width: 20,
                            height: 20,
                            borderRadius: isSelected ? 10 : 9,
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
                      {index < COLLABORATION_DESCRIPTOR_OPTIONS.length - 1 && (
                        <div className="h-px w-full" style={{ backgroundColor: 'rgba(255, 255, 255, 0.06)' }} />
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleCategoryNext}
            disabled={!descriptor || isSaving}
            className="w-full shrink-0 flex h-[50px] min-h-[50px] items-center justify-center rounded-[10px] px-6 font-semibold text-[17px] leading-6 tracking-[-0.204px] transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ backgroundColor: '#FFFFFF', color: '#1a1a1f', boxSizing: 'border-box' }}
          >
            {isSaving ? 'Saving...' : 'Next'}
          </button>
        </div>
      )
    }

    return (
      <div className="w-full rounded-lg p-5 flex flex-col gap-5" style={{ backgroundColor: '#151519' }}>
        <div className="flex items-center justify-between w-full">
          <h2 className="text-[20px] font-medium leading-6 tracking-[-0.28px] text-white">Profile</h2>
          <button type="button" className="text-[12px] leading-4" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
            Edit
          </button>
        </div>

        <div className="relative flex flex-col gap-2" ref={selectRefs.descriptor}>
          <button
            type="button"
            onClick={() => toggleSelect('descriptor')}
            className="w-full flex items-start justify-between gap-2 rounded-lg pl-4 pr-3 py-4 text-left transition-colors"
            style={{ backgroundColor: 'rgba(79, 79, 89, 0.26)' }}
          >
            {descriptor ? (
              <CollabMobileDescriptorLabel
                label={COLLABORATION_DESCRIPTOR_OPTIONS.find((option) => option.value === descriptor)?.label || ''}
                mobileTitle={COLLABORATION_DESCRIPTOR_OPTIONS.find((option) => option.value === descriptor)?.mobileTitle}
                mobileSubtitle={COLLABORATION_DESCRIPTOR_OPTIONS.find((option) => option.value === descriptor)?.mobileSubtitle}
                selected
              />
            ) : (
              <span className="text-[16px] leading-6 tracking-[-0.128px]" style={{ color: '#a4a4b2' }}>
                What best describes you?
              </span>
            )}
            <ChevronDown className={`w-4 h-4 shrink-0 mt-1 transition-transform ${openSelect === 'descriptor' ? 'rotate-180' : ''}`} style={{ color: '#a4a4b2' }} />
          </button>
          {openSelect === 'descriptor' && (
            <div
              className="absolute left-[-6px] right-[-6px] top-full z-30 mt-1.5 rounded-lg overflow-hidden flex flex-col gap-1 px-1 py-2"
              style={{
                backgroundColor: '#1a1a1f',
                boxShadow:
                  '0px 0px 1px 0px rgba(0,0,0,0.24), 0px 5px 10px 0px rgba(0,0,0,0.32), 0px 15px 30px 0px rgba(0,0,0,0.32)',
              }}
            >
              {COLLABORATION_DESCRIPTOR_OPTIONS.map((option, index) => {
                const isSelected = descriptor === option.value
                return (
                  <div key={option.value} className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => {
                        setDescriptorAndReset(option.value)
                        setOpenSelect(null)
                      }}
                      className="flex min-h-10 items-start gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-white/5"
                    >
                      <span
                        className="flex items-center justify-center shrink-0 mt-0.5 transition-colors"
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: isSelected ? 10 : 9,
                          backgroundColor: isSelected ? '#6553c9' : 'rgba(79, 79, 89, 0)',
                          border: isSelected ? 'none' : '2px solid #4f4f59',
                        }}
                      >
                        {isSelected && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                      </span>
                      <span className="flex-1 min-w-0 text-left">
                        <CollabMobileDescriptorLabel
                          label={option.label}
                          mobileTitle={option.mobileTitle}
                          mobileSubtitle={option.mobileSubtitle}
                          selected={isSelected}
                        />
                      </span>
                    </button>
                    {index < COLLABORATION_DESCRIPTOR_OPTIONS.length - 1 && (
                      <div className="h-px w-full" style={{ backgroundColor: 'rgba(255, 255, 255, 0.06)' }} />
                    )}
                  </div>
                )
              })}
            </div>
          )}
          <p className="text-[14px] leading-5" style={{ color: 'rgba(255, 255, 255, 0.56)' }}>
            Choose the option that fits best
          </p>
        </div>
        <button
          type="button"
          onClick={handleCategoryNext}
          disabled={!descriptor || isSaving}
          className="w-full shrink-0 flex h-[50px] min-h-[50px] items-center justify-center rounded-[10px] px-6 font-semibold text-[17px] leading-6 tracking-[-0.204px] transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ backgroundColor: '#FFFFFF', color: '#1a1a1f', boxSizing: 'border-box' }}
        >
          {isSaving ? 'Saving...' : 'Next'}
        </button>
      </div>
    )
  }

  const renderActiveStep = (isMobile: boolean) => {
    if (!descriptor || !currentStepConfig) return null

    const uploadKind = currentStepConfig.uploadKind
    const isSubmit = !!currentStepConfig.isSubmit
    const primaryLabel = isSubmit ? 'Submit' : 'Next'
    const savingLabel = isSubmit ? 'Submitting...' : 'Saving...'
    const uploadLinkField = uploadKind ? getUploadLinkField(uploadKind) : null

    return (
      <div
        className={
          isMobile
            ? 'w-full rounded-lg p-5 flex flex-col gap-5'
            : 'w-full rounded-lg pt-5 pb-[30px] pl-[26px] pr-4 sm:pr-10 flex flex-col gap-4'
        }
        style={{ backgroundColor: '#151519' }}
      >
        {isMobile ? (
          <CollabMobileHeader title={currentStepConfig.title} onEdit={() => goStep(0)} step={step} totalSteps={totalSteps} />
        ) : (
          <CollabDesktopStepHeader
            title={currentStepConfig.title}
            step={step}
            totalSteps={totalSteps}
            interTightClassName={interTight.className}
          />
        )}

        {currentStepConfig.fieldIds.map((fieldId) => renderField(fieldId, isMobile))}

        {uploadKind && uploadLinkField && (
          <>
            {isMobile ? (
              <CollabMobileUpload
                heading={getUploadHeading(uploadKind)}
                fileName={String(values.fileName || '')}
                fileInputRef={fileInputRefs[uploadKind]}
                onPickFile={(event) => pickFile(uploadKind, event)}
                linkOpen={uploadLinkOpen[uploadKind]}
                onToggleLink={() => setUploadLinkOpen((prev) => ({ ...prev, [uploadKind]: !prev[uploadKind] }))}
                linkValue={String(values[uploadLinkField] || '')}
                onChangeLink={(value) => setFieldValue(uploadLinkField, value)}
                linkPlaceholder={getUploadPlaceholder(uploadKind)}
              >
                {uploadKind === 'startup' && (
                  <button
                    type="button"
                    onClick={() => setIsStartupInstructionOpen(true)}
                    className="self-start flex items-center justify-center rounded-lg px-6 py-4 font-semibold text-[17px] leading-6 tracking-[-0.204px] text-white text-center transition-opacity hover:opacity-90"
                    style={{ backgroundImage: 'linear-gradient(206deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)' }}
                  >
                    Instructions
                  </button>
                )}
              </CollabMobileUpload>
            ) : (
              <CollabDesktopUpload
                heading={getUploadHeading(uploadKind)}
                fileName={String(values.fileName || '')}
                fileInputRef={fileInputRefs[uploadKind]}
                onPickFile={(event) => pickFile(uploadKind, event)}
                linkOpen={uploadLinkOpen[uploadKind]}
                onToggleLink={() => setUploadLinkOpen((prev) => ({ ...prev, [uploadKind]: !prev[uploadKind] }))}
                linkValue={String(values[uploadLinkField] || '')}
                onChangeLink={(value) => setFieldValue(uploadLinkField, value)}
                linkPlaceholder={getUploadPlaceholder(uploadKind)}
              >
                {uploadKind === 'startup' && (
                  <button
                    type="button"
                    onClick={() => setIsStartupInstructionOpen(true)}
                    className="self-start flex items-center justify-center rounded-lg px-6 py-4 font-semibold text-[17px] leading-6 tracking-[-0.204px] text-white text-center transition-opacity hover:opacity-90"
                    style={{ backgroundImage: 'linear-gradient(206deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)' }}
                  >
                    Instructions
                  </button>
                )}
              </CollabDesktopUpload>
            )}
          </>
        )}

        <CollabMobileError show={showErrors && !isCurrentStepValid} />

        {isMobile ? (
          <CollabMobileButtons
            primaryLabel={primaryLabel}
            savingLabel={savingLabel}
            isSaving={isSaving}
            onPrimary={handleNext}
            primaryDisabled={isSaving || !isCurrentStepValid}
            onBack={() => goStep(step === 1 ? 0 : step - 1)}
          />
        ) : (
          <div className="flex items-center justify-between w-full">
            <button
              type="button"
              onClick={() => goStep(step === 1 ? 0 : step - 1)}
              disabled={isSaving}
              className="flex items-center justify-center rounded-lg px-6 py-4 font-semibold text-[17px] leading-6 tracking-[-0.204px] text-white transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#2f2f37' }}
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={isSaving || !isCurrentStepValid}
              className="flex items-center justify-center rounded-lg px-6 py-4 font-semibold text-[17px] leading-6 tracking-[-0.204px] transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#FFFFFF', color: '#000000' }}
            >
              {isSaving ? savingLabel : primaryLabel}
            </button>
          </div>
        )}
      </div>
    )
  }

  const renderStartupInstructionModal = () => {
    if (!isStartupInstructionOpen) return null
    return (
      <div
        className="fixed inset-0 z-[1000] flex items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.75)' }}
        onClick={() => setIsStartupInstructionOpen(false)}
      >
        <div
          className="flex max-h-[90vh] w-full max-w-[560px] flex-col gap-[26px] overflow-y-auto rounded-lg p-6"
          style={{ backgroundColor: '#1e1e1f' }}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex flex-col gap-6 w-full">
            <h3 className="text-[22px] md:text-[24px] font-medium leading-7 tracking-[-0.384px] text-white">
              Startup presentation structure
            </h3>
            {COLLABORATION_STARTUP_PRESENTATION_SLIDES.map((slide, index) => (
              <div key={index} className="flex items-start gap-2.5">
                <Check className="w-6 h-6 shrink-0" strokeWidth={2} style={{ color: '#FFFFFF' }} />
                <p className="whitespace-pre-line text-[16px] md:text-[17px] leading-6 tracking-[-0.17px]" style={{ color: 'rgba(255, 255, 255, 0.56)' }}>
                  {slide}
                </p>
              </div>
            ))}
          </div>
          <p className="text-[16px] md:text-[17px] leading-6 tracking-[-0.17px]" style={{ color: 'rgba(255, 255, 255, 0.56)' }}>
            (Extra research or product details can go in Additional slides or an appendix.)
          </p>
          <div className="flex items-center justify-center w-full">
            <button
              type="button"
              onClick={() => setIsStartupInstructionOpen(false)}
              className="flex h-10 items-center justify-center rounded-lg px-3 py-2.5 text-[14px] font-medium leading-5 tracking-[-0.056px] text-white transition-opacity hover:opacity-90"
              style={{ backgroundImage: 'linear-gradient(212deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)' }}
            >
              Got it
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (variant === 'mobile') {
    return (
      <div className="md:hidden w-full flex flex-col gap-5">
        <SuccessModal isOpen={submitSuccess} onClose={() => setSubmitSuccess(false)} />
        {renderStartupInstructionModal()}
        {step === 0 ? renderCategoryStep(true) : renderActiveStep(true)}
      </div>
    )
  }

  return (
    <div className="hidden md:flex w-full flex-col gap-5">
      <SuccessModal isOpen={submitSuccess} onClose={() => setSubmitSuccess(false)} />
      {renderStartupInstructionModal()}

      {showStatusBar && (
        <div className="w-full rounded-lg pt-5 pb-[30px] px-4 sm:px-10 flex flex-col gap-6" style={{ backgroundColor: '#151519' }}>
          <h2 className={`${interTight.className} text-[22px] sm:text-[28px] font-medium leading-8 tracking-[-0.504px] text-white`}>
            Application status
          </h2>
          <div className="flex flex-col gap-2.5">
            <p className="text-[18px] sm:text-[20px] font-medium leading-6 tracking-[-0.28px] text-white">Fill out the form below</p>
            <div className="flex flex-col gap-1">
              <div className="h-[11px] w-full rounded-[9px] overflow-hidden flex" style={{ backgroundColor: '#363636' }}>
                <div
                  className="h-full rounded-[9px] transition-all duration-500"
                  style={{
                    width: totalSteps > 0 ? `${(progressStep / totalSteps) * 100}%` : '0%',
                    background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                  }}
                />
              </div>
              <p className="text-[14px] font-medium leading-6 tracking-[-0.168px] uppercase" style={{ color: '#a4a4b2' }}>
                Progress: {progressStep} of {totalSteps || 0} steps
              </p>
            </div>
          </div>
        </div>
      )}

      {step === 0 ? renderCategoryStep(false) : renderActiveStep(false)}
    </div>
  )
}
