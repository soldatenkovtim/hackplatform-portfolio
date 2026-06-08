'use client';

import { bbLegalDocProse as s } from './bug-bounty-legal-doc-prose';

/** Service Terms — sections 7–9. */
export function BugBountyTermsPart3() {
  return (
    <>
      <h2 className={s.h2}>7. Bug Bounty Program</h2>
      <p className={s.p}>
        The bug bounty demo may display submission flows, severity labels, leaderboards, and reward
        examples. These elements are for portfolio demonstration only.
      </p>
      <p className={s.p}>
        Only test within the scope described in the demo rules. Do not attack systems you are not
        authorized to test.
      </p>

      <h2 className={s.h2}>8. Third-Party Services</h2>
      <p className={s.p}>
        The demo may link to or integrate with external services. Those services are governed by
        their own terms. We do not control or guarantee third-party availability, accuracy, or
        security.
      </p>

      <h2 className={s.h2}>9. User Content</h2>
      <p className={s.p}>
        You retain ownership of content you submit, but grant the demo operator a limited license to
        host and display it for portfolio purposes.
      </p>
      <p className={s.p}>
        You must have the rights to any content you upload. We may remove content that appears
        unlawful, abusive, or outside the demo scope.
      </p>
    </>
  );
}
