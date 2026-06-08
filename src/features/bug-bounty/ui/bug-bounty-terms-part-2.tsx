'use client';

import { bbLegalDocProse as s } from './bug-bounty-legal-doc-prose';

/** Service Terms — sections 4–6. */
export function BugBountyTermsPart2() {
  return (
    <>
      <h2 className={s.h2}>4. Accounts</h2>
      <p className={s.p}>
        Some demo features require an account. You are responsible for keeping your credentials
        secure and for activity under your account.
      </p>
      <p className={s.p}>
        We may suspend or remove demo access if information appears inaccurate, abusive, or used in
        violation of these terms.
      </p>

      <h2 className={s.h2}>5. Profile and Personalization</h2>
      <p className={s.p}>
        The demo may ask for preferences to customize the interface and showcase product behavior.
        Such settings are illustrative and do not create professional recommendations.
      </p>

      <h2 className={s.h2}>6. AI and Automated Features</h2>
      <p className={s.p}>
        Demo AI features may produce incomplete or incorrect output. You must verify any information
        before relying on it. AI responses are not advice and may change without notice.
      </p>
    </>
  );
}
