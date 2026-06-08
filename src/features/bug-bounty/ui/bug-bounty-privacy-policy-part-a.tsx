'use client';

import { bbLegalDocProse as s } from './bug-bounty-legal-doc-prose';

/** Privacy Policy — introduction and sections 1–3. */
export function BugBountyPrivacyPolicyPartA() {
  return (
    <>
      <p className={s.p}>
        <strong>Demo legal text for portfolio purposes only — not legally binding.</strong>
      </p>
      <p className={s.p}>Last updated: portfolio demo</p>
      <p className={s.p}>
        This Privacy Policy describes how the HackPlatform demo at{' '}
        <a href="https://demo.hackplatform.dev" target="_blank" rel="noopener noreferrer">
          demo.hackplatform.dev
        </a>{' '}
        handles personal data. It is a placeholder for portfolio purposes only.
      </p>

      <h2 className={s.h2}>1. General</h2>
      <p className={s.p}>
        This policy applies to visitors and registered users of the demo site. The demo is not
        intended for users under 18.
      </p>
      <p className={s.p}>
        By using the demo, you acknowledge this placeholder policy. Where separate consent is
        required, it is requested in the interface.
      </p>

      <h2 className={s.h2}>2. Definitions</h2>
      <p className={s.p}>
        <strong>Personal data</strong> means information relating to an identified or identifiable
        user.
      </p>
      <p className={s.p}>
        <strong>Processing</strong> means any operation performed on personal data, such as
        collection, storage, use, or deletion.
      </p>
      <p className={s.p}>
        <strong>User</strong> means any person who visits or interacts with the demo site.
      </p>

      <h2 className={s.h2}>3. Principles</h2>
      <ul className={s.ul}>
        <li>data is processed lawfully and for defined demo purposes</li>
        <li>only data needed for the demo is collected</li>
        <li>data is kept accurate and up to date where practical</li>
        <li>data is stored only as long as needed for the demonstration</li>
        <li>reasonable security measures are applied to demo data</li>
      </ul>
    </>
  );
}
