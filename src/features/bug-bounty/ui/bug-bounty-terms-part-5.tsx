'use client';

import { bbLegalDocProse as s } from './bug-bounty-legal-doc-prose';

/** Service Terms — sections 13–15. */
export function BugBountyTermsPart5() {
  return (
    <>
      <h2 className={s.h2}>13. Availability and Changes</h2>
      <p className={s.p}>
        The demo may change, pause, or be withdrawn at any time for maintenance, testing, or
        portfolio updates. Features marked as beta or experimental may be unstable or removed.
      </p>

      <h2 className={s.h2}>14. No Warranties</h2>
      <p className={s.p}>
        The demo is provided &quot;as is&quot; and &quot;as available&quot; without warranties of
        accuracy, availability, fitness for a particular purpose, or non-infringement.
      </p>

      <h2 className={s.h2}>15. Limitation of Liability</h2>
      <p className={s.p}>
        To the fullest extent permitted by law, HackPlatform is not liable for indirect, incidental,
        or consequential damages arising from use of the demo. You use the demo at your own risk.
      </p>

      <h2 className={s.h2}>16. Termination</h2>
      <p className={s.p}>
        You may stop using the demo at any time. We may suspend or end demo access if these terms are
        violated or if the portfolio demonstration is retired.
      </p>

      <h2 className={s.h2}>17. Changes to These Terms</h2>
      <p className={s.p}>
        These placeholder terms may be updated for the portfolio demo. Continued use after an update
        means you accept the revised version.
      </p>

      <h2 className={s.h2}>18. Contact</h2>
      <p className={s.p}>
        Website:{' '}
        <a href="https://demo.hackplatform.dev" target="_blank" rel="noopener noreferrer">
          demo.hackplatform.dev
        </a>
      </p>
      <p className={s.p}>
        Email: <a href="mailto:support@hackplatform.dev">support@hackplatform.dev</a>
      </p>
    </>
  );
}
