'use client';

import { bbLegalDocProse as s } from './bug-bounty-legal-doc-prose';

/** Privacy Policy — sections 7–10. */
export function BugBountyPrivacyPolicyPartC() {
  return (
    <>
      <h2 className={s.h2}>7. Cookies and Analytics</h2>
      <p className={s.p}>
        The demo may use cookies and analytics tools to remember settings and understand how the site
        is used. You can manage cookies through your browser or any consent tools shown in the demo.
      </p>

      <h2 className={s.h2}>8. Sharing with Third Parties</h2>
      <p className={s.p}>
        Demo data may be shared with hosting, analytics, email, and support providers only as needed
        to run the portfolio demonstration. Those providers are expected to protect data and use it
        only for demo-related services.
      </p>

      <h2 className={s.h2}>9. Retention</h2>
      <p className={s.p}>
        Demo data is retained only for as long as needed to operate the demonstration, resolve
        support issues, or meet basic record-keeping needs. When no longer needed, data is deleted or
        anonymized.
      </p>

      <h2 className={s.h2}>10. Security</h2>
      <p className={s.p}>
        Reasonable technical and organizational measures are used to protect demo data from
        unauthorized access, loss, or misuse. No online service can guarantee absolute security.
      </p>
    </>
  );
}
