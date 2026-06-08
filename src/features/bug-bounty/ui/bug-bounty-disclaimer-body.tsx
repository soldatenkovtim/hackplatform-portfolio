'use client';

import { bbLegalDocProse as s } from './bug-bounty-legal-doc-prose';
import { BugBountyDisclaimerPart1 } from './bug-bounty-disclaimer-part-1';
import { BugBountyDisclaimerPart2 } from './bug-bounty-disclaimer-part-2';

/** Отказ от ответственности (дисклеймер) — полный текст. */
export function BugBountyDisclaimerBody() {
  return (
    <div className={s.root}>
      <BugBountyDisclaimerPart1 />
      <BugBountyDisclaimerPart2 />
    </div>
  );
}
