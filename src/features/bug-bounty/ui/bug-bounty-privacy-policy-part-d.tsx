'use client';

import { bbLegalDocProse as s } from './bug-bounty-legal-doc-prose';

/** Privacy Policy — sections 11–13. */
export function BugBountyPrivacyPolicyPartD() {
  return (
    <>
      <h2 className={s.h2}>11. Your Rights</h2>
      <p className={s.p}>You may request to:</p>
      <ul className={s.ul}>
        <li>access information about your demo data</li>
        <li>correct inaccurate information</li>
        <li>delete demo data where applicable</li>
        <li>withdraw consent for optional processing</li>
        <li>opt out of marketing communications</li>
      </ul>
      <p className={s.p}>
        Send requests to{' '}
        <a href="mailto:support@hackplatform.dev">support@hackplatform.dev</a>.
      </p>

      <h2 className={s.h2}>12. User Responsibilities</h2>
      <ul className={s.ul}>
        <li>provide accurate information</li>
        <li>keep account credentials confidential</li>
        <li>do not submit third-party personal data without permission</li>
        <li>avoid uploading unnecessary sensitive information</li>
      </ul>

      <h2 className={s.h2}>13. Contact</h2>
      <p className={s.p}>
        Website:{' '}
        <a href="https://demo.hackplatform.dev" target="_blank" rel="noopener noreferrer">
          demo.hackplatform.dev
        </a>
      </p>
      <p className={s.p}>
        Email: <a href="mailto:support@hackplatform.dev">support@hackplatform.dev</a>
      </p>
      <p className={s.p}>
        This policy may be updated for the portfolio demo. The current version is published on the
        demo site.
      </p>
    </>
  );
}
