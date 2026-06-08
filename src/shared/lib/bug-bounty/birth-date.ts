/** Ввод и разбор даты рождения в формате дд.мм.гггг (анкета багбаунти). */

export { maskDottedBirthDateInput as maskDdMmYyyyInput } from '@/shared/lib/validation';

export function parseDdMmYyyyToDate(s: string): Date | null {
  const t = s.trim();
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(t);
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return null;
  return d;
}

export function validateBugBountyBirthDate(s: string): { ok: true; date: Date } | { ok: false; error: string } {
  const t = s.trim();
  if (!t) return { ok: false, error: 'Укажите дату рождения' };
  const d = parseDdMmYyyyToDate(t);
  if (!d) return { ok: false, error: 'Формат: дд.мм.гггг' };
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  if (d > today) return { ok: false, error: 'Дата не может быть в будущем' };
  if (d.getFullYear() < 1900) return { ok: false, error: 'Проверьте дату рождения' };
  return { ok: true, date: d };
}
