'use client';

import { bbLegalDocProse as s } from './bug-bounty-legal-doc-prose';
import { BugBountyPrivacyPolicyPartA } from './bug-bounty-privacy-policy-part-a';
import { BugBountyPrivacyPolicyPartB } from './bug-bounty-privacy-policy-part-b';
import { BugBountyPrivacyPolicyPartC } from './bug-bounty-privacy-policy-part-c';
import { BugBountyPrivacyPolicyPartD } from './bug-bounty-privacy-policy-part-d';

export function BugBountyPrivacyPolicyBody() {
  return (
    <div className={s.root}>
      <BugBountyPrivacyPolicyPartA />
      <BugBountyPrivacyPolicyPartB />
      <BugBountyPrivacyPolicyPartC />
      <BugBountyPrivacyPolicyPartD />
    </div>
  );
}
