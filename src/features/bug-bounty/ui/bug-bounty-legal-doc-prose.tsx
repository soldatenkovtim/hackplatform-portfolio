import { cn } from '@/shared/lib/utils';

/** Общая типографика для тел юридических документоat (фон `--Background-BG-bgMain`, инatерсный текст). */
const fontTitle =
  "font-[family-name:var(--Font-Family-Title,var(--font-inter,'Inter_Variable',Inter)),system-ui,sans-serif]";
const fontBody =
  "font-[family-name:var(--Font-Family-Body,var(--font-inter,'Inter_Variable',Inter)),system-ui,sans-serif]";

export const bbLegalDocProse = {
  root: cn(fontBody),
  p: cn(
    fontBody,
    'mb-3 font-normal [font-size:var(--Font-Size-14,14px)] leading-[var(--Font-Line-Height-20,20px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))]',
  ),
  h2: cn(
    fontTitle,
    'mb-3 mt-8 scroll-mt-4 first:mt-0 [font-size:var(--Font-Size-24,24px)] font-semibold leading-[var(--Font-Line-Height-32,32px)] tracking-[var(--Font-Letter-Spacing-Tight-2,-0.4px)] text-[var(--text-icon-black-inverse-a-100,#FFF)]',
  ),
  h3: cn(
    fontTitle,
    'mb-3 mt-4 [font-size:var(--Font-Size-24,24px)] font-semibold leading-[var(--Font-Line-Height-32,32px)] tracking-[var(--Font-Letter-Spacing-Tight-2,-0.4px)] text-[var(--text-icon-black-inverse-a-100,#FFF)]',
  ),
  ul: cn(
    fontBody,
    'mb-3 ml-5 list-disc space-y-2 [font-size:var(--Font-Size-14,14px)] leading-[var(--Font-Line-Height-20,20px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))] marker:text-[var(--text-icon-black-inverse-a-32,rgba(255,255,255,0.40))]',
  ),
  caps: cn(
    fontTitle,
    'mb-3 max-w-full break-words text-[11px] font-semibold uppercase leading-[1.35] tracking-[0.03em] text-[var(--text-icon-black-inverse-a-100,#FFF)] sm:text-[12px]',
  ),
} as const;
