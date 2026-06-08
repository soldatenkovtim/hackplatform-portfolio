import type { CollaborationStepsByDescriptor } from './types'

/**
 * Questionnaire grouping: no more than 3 fields per step;
 * if exactly 4 remain at the end, show all 4 on one page.
 * File upload is not counted as a question and appears as a separate block on the step.
 */
export const COLLABORATION_STEP_CONFIG: CollaborationStepsByDescriptor = {
  algo_quant: [
    {
      title: 'About you',
      fieldIds: ['tradingExperience', 'algoExperience'],
      uploadKind: 'trader',
      requiredFieldIds: ['tradingExperience', 'algoExperience'],
    },
    {
      title: 'About your strategy',
      fieldIds: ['markets', 'strategy', 'automationMode'],
      requiredFieldIds: ['markets', 'strategy', 'automationMode'],
    },
    {
      title: 'About your strategy',
      fieldIds: ['holdingPeriod', 'edge', 'riskLevel'],
      requiredFieldIds: ['holdingPeriod', 'edge', 'riskLevel'],
    },
    {
      title: 'Risk / capital',
      fieldIds: ['maxDrawdown', 'riskManagement', 'researchProcess', 'apiExperience'],
      requiredFieldIds: ['maxDrawdown', 'riskManagement', 'researchProcess', 'apiExperience'],
      isSubmit: true,
    },
  ],
  manual_trader: [
    {
      title: 'About you',
      fieldIds: ['tradingExperience', 'competitionsExperience'],
      uploadKind: 'trader',
      requiredFieldIds: ['tradingExperience', 'competitionsExperience'],
    },
    {
      title: 'About your strategy',
      fieldIds: ['markets', 'strategy', 'holdingPeriod'],
      requiredFieldIds: ['markets', 'strategy', 'holdingPeriod'],
    },
    {
      title: 'Risk / capital',
      fieldIds: ['edge', 'riskLevel', 'maxDrawdown'],
      requiredFieldIds: ['edge', 'riskLevel', 'maxDrawdown'],
    },
    {
      title: 'Technical setup',
      fieldIds: ['riskManagement', 'dataSources', 'infoSystems'],
      requiredFieldIds: ['riskManagement', 'dataSources', 'infoSystems'],
      isSubmit: true,
    },
  ],
  startup: [
    {
      title: 'Basic information',
      fieldIds: ['projectName', 'idea', 'problemSolution'],
      requiredFieldIds: ['projectName', 'idea', 'problemSolution'],
    },
    {
      title: 'About the project',
      fieldIds: ['projectStage', 'hasDemand', 'teamSize'],
      requiredFieldIds: ['projectStage', 'hasDemand', 'teamSize'],
    },
    {
      title: 'Strategy',
      fieldIds: ['synergy'],
      uploadKind: 'startup',
      requiredFieldIds: ['synergy'],
      isSubmit: true,
    },
  ],
  expert_po: [
    {
      title: 'About you',
      fieldIds: ['about', 'expertiseAreas', 'experienceYears'],
      requiredFieldIds: ['about', 'expertiseAreas', 'experienceYears'],
    },
    {
      title: 'About collaboration',
      fieldIds: ['directions', 'formats', 'competencies'],
      requiredFieldIds: ['directions', 'formats', 'competencies'],
    },
    {
      title: 'Your experience',
      fieldIds: ['resources', 'profileLink'],
      uploadKind: 'expert',
      requiredFieldIds: ['profileLink'],
      isSubmit: true,
    },
  ],
  partner: [
    {
      title: 'About you',
      fieldIds: ['orgName', 'orgType', 'hasFintechProducts'],
      requiredFieldIds: ['orgName', 'orgType', 'hasFintechProducts'],
    },
    {
      title: 'About partnership',
      fieldIds: ['fintechProjects', 'cases', 'partnershipFormat'],
      requiredFieldIds: ['cases', 'partnershipFormat'],
    },
    {
      title: 'Resources',
      fieldIds: ['teamContact', 'resources'],
      uploadKind: 'partner',
      requiredFieldIds: [],
      isSubmit: true,
    },
  ],
  scout: [
    {
      title: 'About you',
      fieldIds: ['workFormat', 'collaborations', 'successCases'],
      requiredFieldIds: ['workFormat', 'collaborations'],
    },
    {
      title: 'About collaboration',
      fieldIds: ['audience', 'interestFormat'],
      requiredFieldIds: ['audience', 'interestFormat'],
      isSubmit: true,
    },
  ],
}
