'use client'

import { createRef, useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode, type RefObject } from 'react'
import { ALL_COLLABORATION_FIELD_IDS, COLLABORATION_STEPS_BY_DESCRIPTOR } from './constants'
import { COLLABORATION_STEP_CONFIG } from './step-config'
import type {
  CollaborationDescriptor,
  CollaborationFieldId,
  CollaborationFormValues,
  CollaborationProfile,
  CollaborationStepConfig,
} from './types'

export interface CollaborationFormProfile {
  collaborationProfile?: CollaborationProfile | null
}

const DEFAULT_VALUES: CollaborationFormValues = ALL_COLLABORATION_FIELD_IDS.reduce((acc, fieldId) => {
  acc[fieldId] = fieldId === 'formats' ? [] : ''
  return acc
}, {} as CollaborationFormValues)

const SELECT_FIELDS = [
  'automationMode',
  'holdingPeriod',
  'hasDemand',
  'experienceYears',
  'formats',
  'orgType',
  'hasFintechProducts',
] as const

type SelectFieldKey = (typeof SELECT_FIELDS)[number] | 'descriptor'
type UploadKind = NonNullable<CollaborationStepConfig['uploadKind']>

function trimmed(value: string | string[] | undefined): string | string[] | undefined {
  if (Array.isArray(value)) return value.length ? value : undefined
  if (!value) return undefined
  const clean = value.trim()
  return clean || undefined
}

function getDescriptorPayload(
  descriptor: CollaborationDescriptor,
  values: CollaborationFormValues,
  submittedAt?: string,
): Partial<CollaborationProfile> {
  if (descriptor === 'algo_quant') {
    return {
      descriptor,
      algo: {
        tradingExperience: trimmed(values.tradingExperience) as string | undefined,
        algoExperience: trimmed(values.algoExperience) as string | undefined,
        fileName: trimmed(values.fileName) as string | undefined,
        link: trimmed(values.link) as string | undefined,
        markets: trimmed(values.markets) as string | undefined,
        strategy: trimmed(values.strategy) as string | undefined,
        automationMode: trimmed(values.automationMode) as string | undefined,
        holdingPeriod: trimmed(values.holdingPeriod) as string | undefined,
        edge: trimmed(values.edge) as string | undefined,
        riskLevel: trimmed(values.riskLevel) as string | undefined,
        maxDrawdown: trimmed(values.maxDrawdown) as string | undefined,
        riskManagement: trimmed(values.riskManagement) as string | undefined,
        researchProcess: trimmed(values.researchProcess) as string | undefined,
        apiExperience: trimmed(values.apiExperience) as string | undefined,
        submittedAt,
      },
    }
  }

  if (descriptor === 'manual_trader') {
    return {
      descriptor,
      manual: {
        tradingExperience: trimmed(values.tradingExperience) as string | undefined,
        competitionsExperience: trimmed(values.competitionsExperience) as string | undefined,
        fileName: trimmed(values.fileName) as string | undefined,
        link: trimmed(values.link) as string | undefined,
        markets: trimmed(values.markets) as string | undefined,
        strategy: trimmed(values.strategy) as string | undefined,
        holdingPeriod: trimmed(values.holdingPeriod) as string | undefined,
        edge: trimmed(values.edge) as string | undefined,
        riskLevel: trimmed(values.riskLevel) as string | undefined,
        maxDrawdown: trimmed(values.maxDrawdown) as string | undefined,
        riskManagement: trimmed(values.riskManagement) as string | undefined,
        dataSources: trimmed(values.dataSources) as string | undefined,
        infoSystems: trimmed(values.infoSystems) as string | undefined,
        submittedAt,
      },
    }
  }

  if (descriptor === 'startup') {
    return {
      descriptor,
      startup: {
        projectName: trimmed(values.projectName) as string | undefined,
        idea: trimmed(values.idea) as string | undefined,
        problemSolution: trimmed(values.problemSolution) as string | undefined,
        projectStage: trimmed(values.projectStage) as string | undefined,
        hasDemand: trimmed(values.hasDemand) as string | undefined,
        teamSize: trimmed(values.teamSize) as string | undefined,
        synergy: trimmed(values.synergy) as string | undefined,
        fileName: trimmed(values.fileName) as string | undefined,
        link: trimmed(values.link) as string | undefined,
        submittedAt,
      },
    }
  }

  if (descriptor === 'expert_po') {
    return {
      descriptor,
      expert: {
        about: trimmed(values.about) as string | undefined,
        expertiseAreas: trimmed(values.expertiseAreas) as string | undefined,
        experienceYears: trimmed(values.experienceYears) as string | undefined,
        directions: trimmed(values.directions) as string | undefined,
        formats: trimmed(values.formats) as string[] | undefined,
        competencies: trimmed(values.competencies) as string | undefined,
        resources: trimmed(values.resources) as string | undefined,
        profileLink: trimmed(values.profileLink) as string | undefined,
        fileName: trimmed(values.fileName) as string | undefined,
        attachmentLink: trimmed(values.attachmentLink) as string | undefined,
        submittedAt,
      },
    }
  }

  if (descriptor === 'partner') {
    return {
      descriptor,
      partner: {
        orgName: trimmed(values.orgName) as string | undefined,
        orgType: trimmed(values.orgType) as string | undefined,
        hasFintechProducts: trimmed(values.hasFintechProducts) as string | undefined,
        fintechProjects: trimmed(values.fintechProjects) as string | undefined,
        cases: trimmed(values.cases) as string | undefined,
        partnershipFormat: trimmed(values.partnershipFormat) as string | undefined,
        teamContact: trimmed(values.teamContact) as string | undefined,
        resources: trimmed(values.resources) as string | undefined,
        fileName: trimmed(values.fileName) as string | undefined,
        attachmentLink: trimmed(values.attachmentLink) as string | undefined,
        submittedAt,
      },
    }
  }

  return {
    descriptor,
    scout: {
      workFormat: trimmed(values.workFormat) as string | undefined,
      collaborations: trimmed(values.collaborations) as string | undefined,
      successCases: trimmed(values.successCases) as string | undefined,
      audience: trimmed(values.audience) as string | undefined,
      interestFormat: trimmed(values.interestFormat) as string | undefined,
      submittedAt,
    },
  }
}

function extractValuesFromProfile(profile: CollaborationProfile): CollaborationFormValues {
  const descriptor = profile.descriptor
  const values = { ...DEFAULT_VALUES }

  const assign = (source: Record<string, unknown> | undefined) => {
    if (!source) return
    for (const fieldId of ALL_COLLABORATION_FIELD_IDS) {
      if (source[fieldId] !== undefined) values[fieldId] = source[fieldId] as string | string[]
    }
  }

  if (descriptor === 'algo_quant') assign(profile.algo as Record<string, unknown> | undefined)
  if (descriptor === 'manual_trader') assign(profile.manual as Record<string, unknown> | undefined)
  if (descriptor === 'startup') assign(profile.startup as Record<string, unknown> | undefined)
  if (descriptor === 'expert_po') assign(profile.expert as Record<string, unknown> | undefined)
  if (descriptor === 'partner') assign(profile.partner as Record<string, unknown> | undefined)
  if (descriptor === 'scout') assign(profile.scout as Record<string, unknown> | undefined)

  return values
}

function hasStepData(stepConfig: CollaborationStepConfig, values: CollaborationFormValues): boolean {
  return stepConfig.fieldIds.some((fieldId) => {
    const value = values[fieldId]
    if (Array.isArray(value)) return value.length > 0
    return !!value?.trim()
  })
}

function getSubmittedAt(profile: CollaborationProfile, descriptor: CollaborationDescriptor): string | undefined {
  if (descriptor === 'algo_quant') return profile.algo?.submittedAt
  if (descriptor === 'manual_trader') return profile.manual?.submittedAt
  if (descriptor === 'startup') return profile.startup?.submittedAt
  if (descriptor === 'expert_po') return profile.expert?.submittedAt
  if (descriptor === 'partner') return profile.partner?.submittedAt
  return profile.scout?.submittedAt
}

export function useCollaborationForm<T extends CollaborationFormProfile>({
  profile,
  setProfile,
}: {
  profile: T | null
  setProfile: (profile: T) => void
}) {
  const [descriptor, setDescriptor] = useState<CollaborationDescriptor | ''>('')
  const [step, setStep] = useState(0)
  const [values, setValues] = useState<CollaborationFormValues>(DEFAULT_VALUES)
  const [openSelect, setOpenSelect] = useState<SelectFieldKey | null>(null)
  const [showErrors, setShowErrors] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [isStartupInstructionOpen, setIsStartupInstructionOpen] = useState(false)
  const [uploadLinkOpen, setUploadLinkOpen] = useState<Record<UploadKind, boolean>>({
    trader: false,
    startup: false,
    expert: false,
    partner: false,
  })

  const stepInitRef = useRef(false)
  const selectRefs = useMemo(
    () =>
      SELECT_FIELDS.reduce(
        (acc, key) => {
          acc[key] = createRef<HTMLDivElement>()
          return acc
        },
        { descriptor: createRef<HTMLDivElement>() } as Record<SelectFieldKey, RefObject<HTMLDivElement>>,
      ),
    [],
  )

  const fileInputRefs = useMemo(
    () => ({
      trader: createRef<HTMLInputElement>(),
      startup: createRef<HTMLInputElement>(),
      expert: createRef<HTMLInputElement>(),
      partner: createRef<HTMLInputElement>(),
    }),
    [],
  )

  const totalSteps = descriptor ? COLLABORATION_STEPS_BY_DESCRIPTOR[descriptor] : 0
  const currentStepConfig = descriptor && step > 0 ? COLLABORATION_STEP_CONFIG[descriptor][step - 1] : null
  const progressStep = Math.min(step, totalSteps)

  useEffect(() => {
    const collaborationProfile = profile?.collaborationProfile
    if (!collaborationProfile) {
      setDescriptor('')
      setValues(DEFAULT_VALUES)
      setStep(0)
      return
    }

    setDescriptor(collaborationProfile.descriptor ?? '')
    setValues(extractValuesFromProfile(collaborationProfile))
    setUploadLinkOpen({
      trader: !!(collaborationProfile.algo?.link || collaborationProfile.manual?.link),
      startup: !!collaborationProfile.startup?.link,
      expert: !!collaborationProfile.expert?.attachmentLink,
      partner: !!collaborationProfile.partner?.attachmentLink,
    })

    if (stepInitRef.current || !collaborationProfile.descriptor) {
      if (!collaborationProfile.descriptor) setStep(0)
      return
    }

    const currentDescriptor = collaborationProfile.descriptor
    const cfg = COLLABORATION_STEP_CONFIG[currentDescriptor]
    const extractedValues = extractValuesFromProfile(collaborationProfile)
    const submittedAt = getSubmittedAt(collaborationProfile, currentDescriptor)

    let nextStep = 1
    for (let index = cfg.length - 1; index >= 0; index -= 1) {
      const isSubmittedStep = cfg[index].isSubmit && !!submittedAt
      if (isSubmittedStep || hasStepData(cfg[index], extractedValues)) {
        nextStep = index + 1
        break
      }
    }

    setStep(nextStep)
    stepInitRef.current = true
  }, [profile])

  useEffect(() => {
    if (!openSelect) return
    const handler = (event: MouseEvent) => {
      const target = event.target as Node
      const currentRef = selectRefs[openSelect]
      if (currentRef.current && !currentRef.current.contains(target)) {
        setOpenSelect(null)
      }
    }

    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [openSelect, selectRefs])

  const setFieldValue = (fieldId: CollaborationFieldId, value: string | string[]) => {
    setValues((prev) => ({ ...prev, [fieldId]: value }))
  }

  const toggleMultiValue = (fieldId: CollaborationFieldId, optionValue: string) => {
    const currentValue = values[fieldId]
    const currentArray = Array.isArray(currentValue) ? currentValue : []
    const next = currentArray.includes(optionValue)
      ? currentArray.filter((item) => item !== optionValue)
      : [...currentArray, optionValue]
    setFieldValue(fieldId, next)
  }

  const toggleSelect = (key: SelectFieldKey) => {
    setOpenSelect((prev) => (prev === key ? null : key))
  }

  const validateStep = (stepConfig: CollaborationStepConfig) => {
    return stepConfig.requiredFieldIds.filter((fieldId) => {
      const value = values[fieldId]
      if (Array.isArray(value)) return value.length === 0
      return !value.trim()
    })
  }

  const saveCollaboration = async (patch: Partial<CollaborationProfile>): Promise<boolean> => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collaborationProfile: patch }),
      })
      if (!response.ok) return false
      const updated = (await response.json()) as T
      setProfile(updated)
      return true
    } catch (error) {
      console.error('Error saving collaboration profile:', error)
      return false
    } finally {
      setIsSaving(false)
    }
  }

  const handleCategoryNext = async () => {
    if (!descriptor) return
    const ok = await saveCollaboration({ descriptor })
    if (ok) setStep(1)
  }

  const goStep = (nextStep: number) => {
    setShowErrors(false)
    setStep(nextStep)
  }

  const handleNext = async () => {
    if (!descriptor || !currentStepConfig) return
    const invalid = validateStep(currentStepConfig)
    if (invalid.length > 0) {
      setShowErrors(true)
      return
    }
    setShowErrors(false)

    const submittedAt = currentStepConfig.isSubmit ? new Date().toISOString() : undefined
    const patch = getDescriptorPayload(descriptor, values, submittedAt)
    const ok = await saveCollaboration(patch)
    if (!ok) return

    if (currentStepConfig.isSubmit) {
      setSubmitSuccess(true)
      return
    }

    setStep((prev) => Math.min(prev + 1, totalSteps))
  }

  const setDescriptorAndReset = (next: CollaborationDescriptor) => {
    setDescriptor(next)
    setShowErrors(false)
  }

  const isFieldInvalid = (fieldId: CollaborationFieldId): boolean => {
    if (!showErrors || !currentStepConfig) return false
    if (!currentStepConfig.requiredFieldIds.includes(fieldId)) return false
    const value = values[fieldId]
    if (Array.isArray(value)) return value.length === 0
    return !value.trim()
  }

  const isCurrentStepValid = currentStepConfig ? validateStep(currentStepConfig).length === 0 : false

  const pickFile = (kind: UploadKind, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) setFieldValue('fileName', file.name)
    if (kind === 'expert' || kind === 'partner' || kind === 'startup' || kind === 'trader') {
      // all upload blocks store visible file title in the same transient field
    }
  }

  const getUploadLinkField = (kind: UploadKind): CollaborationFieldId => {
    if (kind === 'expert' || kind === 'partner') return 'attachmentLink'
    return 'link'
  }

  const getUploadPlaceholder = (kind: UploadKind): string => {
    if (kind === 'startup') return 'https://... link to presentation'
    if (kind === 'expert') return 'https://... link to portfolio / case study / presentation'
    if (kind === 'partner') return 'https://... link to presentation / proposal / product overview'
    return 'https://github.com/... or link to strategy'
  }

  const getUploadHeading = (kind: UploadKind): ReactNode => {
    if (kind === 'startup') return 'Upload your presentation (see instructions below)'
    if (kind === 'expert') return 'Attach portfolio / case study / presentation'
    if (kind === 'partner') return 'If you have a presentation, commercial proposal, or product overview, you can upload it here'
    return 'If you have a resume, GitHub, strategy file, or spreadsheet, you can upload it here'
  }

  return {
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
    getUploadLinkField,
    getUploadPlaceholder,
    getUploadHeading,
  }
}
