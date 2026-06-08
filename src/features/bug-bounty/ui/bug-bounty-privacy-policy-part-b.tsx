'use client';

import { bbLegalDocProse as s } from './bug-bounty-legal-doc-prose';

/** Privacy Policy — sections 4–6. */
export function BugBountyPrivacyPolicyPartB() {
  return (
    <>
      <h2 className={s.h2}>4. Data Categories</h2>
      <h3 className={s.h3}>4.1. Account Data</h3>
      <ul className={s.ul}>
        <li>name and email address</li>
        <li>authentication credentials</li>
        <li>profile preferences</li>
      </ul>

      <h3 className={s.h3}>4.2. Usage Data</h3>
      <ul className={s.ul}>
        <li>messages, reports, and form submissions</li>
        <li>support requests and feedback</li>
        <li>bug bounty submissions and related metadata</li>
      </ul>

      <h3 className={s.h3}>4.3. Technical Data</h3>
      <ul className={s.ul}>
        <li>browser, device, and session information</li>
        <li>cookies and similar identifiers</li>
        <li>product analytics events</li>
      </ul>

      <h2 className={s.h2}>5. Sources of Data</h2>
      <ul className={s.ul}>
        <li>directly from you when you register or submit information</li>
        <li>automatically when you use the demo site</li>
        <li>from demo service providers acting on our behalf</li>
      </ul>

      <h2 className={s.h2}>6. Purposes of Processing</h2>
      <ul className={s.ul}>
        <li>operating the demo site and user accounts</li>
        <li>providing bug bounty and platform features</li>
        <li>responding to support requests</li>
        <li>improving the demo experience and security</li>
        <li>sending service-related communications you request</li>
      </ul>
    </>
  );
}
