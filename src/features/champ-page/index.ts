export { CompetitionChampPage } from './ui/competition-champ-page'
export { ChampPageDetailsBlock } from './ui/champ-page-details-block'
export { ChampPageRulesTab } from './ui/champ-page-rules-tab'
export { ChampPageHero } from './ui/champ-page-hero'
export {
  formatChampShortDate,
  formatDaysLeftLabel,
  formatParticipantsCount,
  formatPrizeLabel,
  getChampDetailsContent,
  getChampHeroContent,
} from './model/champ-page-content'
export type { ChampDetailsTab } from './model/champ-page-content'
export { getChampRulesSections } from './model/champ-rules-content'
export type { ChampRulesInline, ChampRulesSection } from './model/champ-rules-content'
export {
  fetchCompetitionById,
  isShowcaseCompetitionId,
} from './model/resolve-competition'
