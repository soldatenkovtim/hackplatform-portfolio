export type CollaborationDescriptor =
  | 'algo_quant'
  | 'manual_trader'
  | 'startup'
  | 'expert_po'
  | 'partner'
  | 'scout'

export interface CollaborationProfile {
  descriptor?: CollaborationDescriptor
  algo?: {
    tradingExperience?: string
    algoExperience?: string
    fileName?: string
    link?: string
    markets?: string
    strategy?: string
    automationMode?: string
    holdingPeriod?: string
    edge?: string
    riskLevel?: string
    maxDrawdown?: string
    riskManagement?: string
    researchProcess?: string
    apiExperience?: string
    submittedAt?: string
  }
  manual?: {
    tradingExperience?: string
    competitionsExperience?: string
    fileName?: string
    link?: string
    markets?: string
    strategy?: string
    holdingPeriod?: string
    edge?: string
    riskLevel?: string
    maxDrawdown?: string
    riskManagement?: string
    dataSources?: string
    infoSystems?: string
    submittedAt?: string
  }
  startup?: {
    projectName?: string
    idea?: string
    problemSolution?: string
    projectStage?: string
    hasDemand?: string
    teamSize?: string
    synergy?: string
    fileName?: string
    link?: string
    submittedAt?: string
  }
  expert?: {
    about?: string
    expertiseAreas?: string
    experienceYears?: string
    directions?: string
    formats?: string[]
    competencies?: string
    resources?: string
    profileLink?: string
    fileName?: string
    attachmentLink?: string
    submittedAt?: string
  }
  partner?: {
    orgName?: string
    orgType?: string
    hasFintechProducts?: string
    fintechProjects?: string
    cases?: string
    partnershipFormat?: string
    teamContact?: string
    resources?: string
    fileName?: string
    attachmentLink?: string
    submittedAt?: string
  }
  scout?: {
    workFormat?: string
    collaborations?: string
    successCases?: string
    audience?: string
    interestFormat?: string
    submittedAt?: string
  }
}

export type CollaborationFieldId =
  | 'tradingExperience'
  | 'algoExperience'
  | 'fileName'
  | 'link'
  | 'markets'
  | 'strategy'
  | 'automationMode'
  | 'holdingPeriod'
  | 'edge'
  | 'riskLevel'
  | 'maxDrawdown'
  | 'riskManagement'
  | 'researchProcess'
  | 'apiExperience'
  | 'competitionsExperience'
  | 'dataSources'
  | 'infoSystems'
  | 'projectName'
  | 'idea'
  | 'problemSolution'
  | 'projectStage'
  | 'hasDemand'
  | 'teamSize'
  | 'synergy'
  | 'about'
  | 'expertiseAreas'
  | 'experienceYears'
  | 'directions'
  | 'formats'
  | 'competencies'
  | 'resources'
  | 'profileLink'
  | 'attachmentLink'
  | 'orgName'
  | 'orgType'
  | 'hasFintechProducts'
  | 'fintechProjects'
  | 'cases'
  | 'partnershipFormat'
  | 'teamContact'
  | 'workFormat'
  | 'collaborations'
  | 'successCases'
  | 'audience'
  | 'interestFormat'

export type CollaborationFieldType = 'text' | 'select' | 'multi-select'

export type CollaborationOptionsKey =
  | 'holdingPeriod'
  | 'automationMode'
  | 'startupDemand'
  | 'expertExperience'
  | 'expertFormats'
  | 'partnerOrgType'
  | 'partnerHasFintech'

export interface CollaborationFieldMeta {
  label: string
  hint?: string
  multiline?: boolean
  required?: boolean
  type: CollaborationFieldType
  optionsKey?: CollaborationOptionsKey
}

export interface CollaborationStepConfig {
  title: string
  fieldIds: CollaborationFieldId[]
  uploadKind?: 'trader' | 'startup' | 'expert' | 'partner'
  isSubmit?: boolean
  requiredFieldIds: CollaborationFieldId[]
}

export type CollaborationStepsByDescriptor = Record<CollaborationDescriptor, CollaborationStepConfig[]>

export type CollaborationFormValues = Record<CollaborationFieldId, string | string[]>
