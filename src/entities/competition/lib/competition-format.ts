import type { Competition, CompetitionScoringMode } from '../types'

/** Трейдинг-чемпы: регистрация через критерии, без загрузки решения. */
export function isTradingCompetition(
  competition: Pick<Competition, 'scoringMode'>,
): boolean {
  return competition.scoringMode === 'profit_loss'
}

/** Значение P/L или баллов для рейтинга и админки (1 → «1%», не рубли). */
export function formatCompetitionScoreValue(
  score: number,
  scoringMode?: CompetitionScoringMode,
): string {
  if (scoringMode === 'profit_loss') {
    const formatted = new Intl.NumberFormat('ru-RU', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
      signDisplay: 'exceptZero',
    }).format(score)
    return `${formatted}%`
  }
  return score.toFixed(4)
}

/** Подпись в карточке профиля для трейдинг-соревнования. */
export function getTradingBalanceChangeLabel(percent: number): string {
  return percent < 0
    ? 'Убыль баланса по стратегии'
    : 'Прирост баланса по стратегии'
}

/** Цвет акцента для P/L в профиле. */
export function getTradingBalanceChangeColor(percent: number): string {
  return percent < 0 ? '#ef5541' : '#1d9169'
}
