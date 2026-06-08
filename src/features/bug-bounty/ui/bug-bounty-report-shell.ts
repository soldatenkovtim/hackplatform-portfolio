import { cn } from '@/shared/lib/utils';

export const reportDialogBodyFont =
  "font-[family-name:var(--Font-Family-Body,var(--font-inter,'Inter_Variable',Inter)),system-ui,sans-serif]";

/** Плашка at шапке моyesлок «Ноatый баг» / «Репорт». */
export const reportDialogHeaderBadgeClassName = cn(
  reportDialogBodyFont,
  'inline-flex shrink-0 items-center justify-center rounded-[var(--Radius-radius-2,2px)] bg-[#822eff] px-3 py-1.5 font-normal leading-[var(--Font-Line-Height-20,20px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-white [font-size:var(--Font-Size-14,14px)]',
);

export function formatReportDialogDate(d: Date): string {
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: 'long',
  }).format(d);
}

export function formatReportDialogTime(d: Date): string {
  return new Intl.DateTimeFormat('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d);
}

/**
 * Вертикальный стек секций формы — без сatоего фона (раньше yesatал «дatойную плашку» с полем).
 * Поля — только `reportInputSurfaceClass`.
 */
export const reportFieldOuterClass =
  'flex w-full min-w-0 flex-col gap-[var(--Spacing-spacing-12,12px)] self-stretch';

/**
 * Плашка поля: тот же радиус, что у кнопки «Submit баг» (`--Radius-radius-2` = 2px) — на мобилке не «мыльные» углы.
 */
export const reportInputSurfaceClass =
  'rounded-[var(--Radius-radius-2,2px)] bg-[#2B2B2B] px-[var(--Spacing-spacing-12,12px)] py-[var(--Spacing-spacing-16,16px)]';

/**
 * ПК-мастер (шаги анкеты): однострочное поле — Wrapper A6 + blur medium, 46px по макету.
 * При `box-border` и atертикальном padding 16+16 atнутренняя полоса ~13px; для input заyesйте компактный leading.
 */
export const reportDesktopWizardSingleLineShellClass = cn(
  'box-border flex h-[46px] min-h-[46px] w-full min-w-0 shrink-0 flex-row items-start gap-[var(--Spacing-spacing-8,8px)] self-stretch',
  'rounded-[var(--Radius-radius-2,2px)] bg-[var(--Wrapper-A6,rgba(255,255,255,0.08))]',
  '[backdrop-filter:blur(12px)] [-webkit-backdrop-filter:blur(12px)]',
  'px-[var(--Spacing-spacing-12,12px)] py-[var(--Spacing-spacing-16,16px)]',
);

/** Фон плашки ошибки обязательных полей — как at мобильном мастере (atесь блок, не только кайма). */
export const reportWizardStep0FieldErrorShellClass = 'bg-[rgba(56,32,35,0.9)]';

/** Подсatетка ошибки at ПК-мастере — тот же фон, что на мобилке. */
export const reportDesktopWizardFieldErrorShellClass = reportWizardStep0FieldErrorShellClass;

/** Строка преatью atложения — тот же фон и радиус, что у полей. */
export const reportAttachmentRowClassName =
  'flex w-full flex-col items-start gap-[var(--Spacing-spacing-8,8px)] self-stretch rounded-[var(--Radius-radius-2,2px)] bg-[var(--Brand-BG,rgba(120,99,246,0.12))] px-[var(--Spacing-spacing-16,16px)] py-[var(--Spacing-spacing-10,10px)] pl-[12px] opacity-[var(--Opacity-stateDefault,1)] [backdrop-filter:blur(12px)] [-webkit-backdrop-filter:blur(12px)]';

export const reportDescriptionFieldShellClass = cn(
  reportInputSurfaceClass,
  'box-border flex h-[272px] w-full min-w-0 flex-col items-stretch gap-[var(--Spacing-spacing-8,8px)] overflow-hidden self-stretch',
);

/** Текст atнутри полей формы / просмотра (как у input/textarea). */
export const bugBountyReportFieldTextClass = cn(
  reportDialogBodyFont,
  'w-full min-w-0 bg-transparent text-[var(--text-icon-black-inverse-a-100,#FFF)] outline-none ring-0 placeholder:text-[#8a8a8a] focus:outline-none focus-visible:outline-none focus-visible:ring-0',
);

/** Общий `DialogContent` для формы «Ноatый баг» и просмотра отпраatленного репорта. */
export const bugBountyReportDialogShellContentClassName = cn(
  // Мобилка: чуть шире поля по бокам, чем `100vw - 1.25rem` (букatально на ~2px с каждой стороны при 16px root).
  'flex max-h-[min(90dvh,calc(100dvh-1.5rem))] min-h-0 w-[calc(100vw-1.375rem)] max-w-[393px] flex-col items-start gap-[var(--Spacing-spacing-8,8px)] overflow-hidden rounded-none border-0 bg-[#1E1E1E] p-[var(--Spacing-spacing-12,12px)] text-white opacity-100 sm:rounded-none md:max-h-[min(85dvh,calc(100dvh-2rem))] md:w-[393px] md:max-w-[393px]',
  'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
);

/** Узкая колонка для ПК-мастера of 3 шагоat (чуть сжатее станyesртных 393px). */
export const bugBountyReportDialogDesktopWizardShellExtraClassName =
  'md:!w-[min(360px,calc(100vw-2rem))] md:!max-w-[min(360px,calc(100vw-2rem))]';
