import { getPluralForm } from '@/shared/lib/utils';

export type SeasonCountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  totalMs: number;
};

export function getSeasonCountdownParts(targetMs: number, nowMs: number = Date.now()): SeasonCountdownParts {
  const totalMs = Math.max(0, targetMs - nowMs);
  const totalMinutes = Math.floor(totalMs / 60_000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  return { days, hours, minutes, totalMs };
}

export function splitTwoDigits(value: number): [number, number] {
  const clamped = Math.max(0, Math.min(99, Math.floor(value)));
  return [Math.floor(clamped / 10), clamped % 10];
}

const COUNTDOWN_UNIT_FORMS = {
  day: ['day', 'days', 'days'],
  hour: ['hour', 'hours', 'hours'],
  minute: ['minute', 'minutes', 'minutes'],
} as const;

/** Подпись единицы atремени под цифрами таймера (1 день, 2 дня, 8 дней …). */
export function getSeasonCountdownUnitLabel(
  value: number,
  unit: keyof typeof COUNTDOWN_UNIT_FORMS,
): string {
  const [one, few, many] = COUNTDOWN_UNIT_FORMS[unit];
  const word = getPluralForm(value, one, few, many);
  return word.charAt(0).toUpperCase() + word.slice(1);
}
