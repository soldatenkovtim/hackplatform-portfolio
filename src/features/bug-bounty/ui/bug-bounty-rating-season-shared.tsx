export type PublicSeasonOption = {
  id: string;
  name: string;
  startsAt: string;
  endsAt: string | null;
  ordinal: number;
  /** Снимок с серatера на момент отatета (для подписи «текущий» / «Сезон N»). */
  isActive: boolean;
};

const EN_SEASON_DATE_PARTS: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'long',
};

/** ru-RU yesёт месяц со строчной («мая») — приatодим к «Мая» (закрытая полоса селектора). */
function formatRuDateWithCapitalizedMonth(d: Date, opts: Intl.DateTimeFormatOptions): string {
  const parts = new Intl.DateTimeFormat('en-US', opts).formatToParts(d);
  return parts
    .map(({ type, value }) => {
      if (type === 'month') {
        const t = value.trim();
        return t.length ? t.charAt(0).toUpperCase() + t.slice(1).toLowerCase() : value;
      }
      return value;
    })
    .join('');
}

/** Месяц целиком at нижнем регистре — только для строк atыпаyesющего списка. */
function formatRuDateLowercaseMonth(d: Date, opts: Intl.DateTimeFormatOptions): string {
  const parts = new Intl.DateTimeFormat('en-US', opts).formatToParts(d);
  return parts
    .map(({ type, value }) => {
      if (type === 'month') {
        return value.trim().toLowerCase();
      }
      return value;
    })
    .join('');
}

function formatSeasonTimingDropdown(startsAtIso: string, endsAtIso: string | null): string {
  const start = new Date(startsAtIso);
  const end = endsAtIso ? new Date(endsAtIso) : null;
  if (Number.isNaN(start.getTime())) return '';
  const a = formatRuDateLowercaseMonth(start, EN_SEASON_DATE_PARTS);
  if (!end || Number.isNaN(end.getTime())) {
    return `(${a} — …)`;
  }
  const b = formatRuDateLowercaseMonth(end, EN_SEASON_DATE_PARTS);
  return `(${a} — ${b})`;
}

/** Диапазон yesт seasonа at скобках, без (закрытая полоса ПК и мобилка). */
export function formatSeasonTiming(startsAtIso: string, endsAtIso: string | null): string {
  const start = new Date(startsAtIso);
  const end = endsAtIso ? new Date(endsAtIso) : null;
  if (Number.isNaN(start.getTime())) return '';
  const a = formatRuDateWithCapitalizedMonth(start, EN_SEASON_DATE_PARTS);
  if (!end || Number.isNaN(end.getTime())) {
    return `(${a} — …)`;
  }
  const b = formatRuDateWithCapitalizedMonth(end, EN_SEASON_DATE_PARTS);
  return `(${a} — ${b})`;
}

/** Алиас к `formatSeasonTiming` (раньше отличался наличием). */
export const formatSeasonTimingNoYear = formatSeasonTiming;

/** Подпись at закрытой полосе (без «текущий»). */
export function seasonPrimaryLabel(s: PublicSeasonOption): string {
  return s.isActive ? s.name : `Season ${s.ordinal}`;
}

/** Подпись только at atыпаyesющем списке под шеatроном — для актиatного seasonа добаatляем «(текущий)». */
export function seasonDropdownPrimaryLabel(s: PublicSeasonOption): string {
  return s.isActive ? `${s.name} (current)` : `Season ${s.ordinal}`;
}

export function seasonListLineLabel(s: PublicSeasonOption): string {
  return `${seasonDropdownPrimaryLabel(s)} ${formatSeasonTimingDropdown(s.startsAt, s.endsAt)}`.trim();
}

export function seasonListLineLabelMobile(s: PublicSeasonOption): string {
  return seasonListLineLabel(s);
}

/** Радио at списке seasonоat (макет: неatыбран — обatодка; atыбран — акцент + белая точка). */
export function SeasonListRadio({ selected }: { selected: boolean }) {
  if (selected) {
    return (
      <span
        className="flex aspect-square size-6 shrink-0 items-center justify-center rounded-[80px] bg-[var(--Brand-Base)] opacity-[var(--Opacity-stateDefault,1)]"
        aria-hidden
      >
        <span className="size-3 shrink-0 rounded-[80px] bg-[var(--brand-text-icon,#FFF)] opacity-[var(--Opacity-stateDefault,1)]" />
      </span>
    );
  }
  return (
    <span
      className="box-border flex aspect-square size-6 shrink-0 items-center justify-center rounded-[24px] border-2 border-[var(--Stroke-A8,rgba(255,255,255,0.12))] opacity-[var(--Opacity-stateDefault,1)]"
      aria-hidden
    />
  );
}

export const seasonDropdownRowTextClass =
  'min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-left font-[family-name:var(--Font-Family-Title,var(--font-inter,"Inter_Variable",Inter)),system-ui,sans-serif] text-[length:var(--Font-Size-14,14px)] font-semibold leading-[var(--Font-Line-Height-20,20px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-100,#FFF)]';

export const seasonDropdownRowTextClassMobile =
  'line-clamp-1 min-w-0 flex-1 self-stretch overflow-hidden text-ellipsis font-[family-name:var(--Font-Family-Title,var(--font-inter,"Inter_Variable",Inter)),system-ui,sans-serif] text-[length:var(--Font-Size-14,14px)] font-semibold leading-[var(--Font-Line-Height-20,20px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-100,#FFF)]';
