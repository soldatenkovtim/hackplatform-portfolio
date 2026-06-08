'use client';

import { bbLegalDocProse as s } from './bug-bounty-legal-doc-prose';
import { BugBountyTermsPart1 } from './bug-bounty-terms-part-1';
import { BugBountyTermsPart2 } from './bug-bounty-terms-part-2';
import { BugBountyTermsPart3 } from './bug-bounty-terms-part-3';
import { BugBountyTermsPart4 } from './bug-bounty-terms-part-4';
import { BugBountyTermsPart5 } from './bug-bounty-terms-part-5';

/** Service Terms — full text for the documents screen. */
export function BugBountyServiceTermsBody() {
  return (
    <div className={s.root}>
      <BugBountyTermsPart1 />
      <BugBountyTermsPart2 />
      <BugBountyTermsPart3 />
      <BugBountyTermsPart4 />
      <BugBountyTermsPart5 />
    </div>
  );
}
