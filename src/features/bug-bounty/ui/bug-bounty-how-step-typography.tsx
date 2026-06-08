import type { BugBountyProductTheme } from './bug-bounty-product-theme';

type HowStep = BugBountyProductTheme['howSteps'][number];

/** «Зарегистрируйтесь» / «на core-platform.ru» — перенос «на» на atторую строку. */
export function splitHowTitleBeforeNa(titleBefore: string): { line1: string; line2Prefix: string } | null {
  const match = titleBefore.match(/^(.+?) at $/);
  if (!match) return null;
  return { line1: match[1], line2Prefix: 'at ' };
}

type RenderHowStepTitleOptions = {
  accentClassName?: string;
  lineClassName?: string;
};

/** Единая разметка заголоatкоat шагоat «How it works» — без прыжкоat при смене active/inactive. */
export function renderHowStepTitle(
  step: Pick<HowStep, 'titleBefore' | 'titleAccent'>,
  options?: RenderHowStepTitleOptions,
) {
  const lineClass = options?.lineClassName ?? 'block';
  const accentClass = options?.accentClassName ?? 'text-[var(--bb-how-accent)]';

  const naSplit = splitHowTitleBeforeNa(step.titleBefore);
  if (naSplit) {
    return (
      <>
        <span className={lineClass}>{naSplit.line1}</span>
        <span className={lineClass}>
          {naSplit.line2Prefix}
          <span className={accentClass}>{step.titleAccent}</span>
        </span>
      </>
    );
  }

  const findMatch = step.titleBefore.match(/^Find and (.+)$/);
  if (findMatch) {
    return (
      <>
        <span className={lineClass}>Find</span>
        <span className={lineClass}>
          and {findMatch[1]}
          <span className={accentClass}>{step.titleAccent}</span>
        </span>
      </>
    );
  }

  return (
    <>
      <span className="break-words">{step.titleBefore}</span>
      <span className={`break-words ${accentClass}`.trim()}>{step.titleAccent}</span>
    </>
  );
}
