'use client';

import { bbLegalDocProse as s } from './bug-bounty-legal-doc-prose';

/** Service Terms — introduction and sections 1–3. */
export function BugBountyTermsPart1() {
  return (
    <>
      <p className={s.p}>
        <strong>Demo legal text for portfolio purposes only — not legally binding.</strong>
      </p>
      <p className={s.p}>Last updated: portfolio demo</p>
      <p className={s.p}>
        These Terms govern use of the HackPlatform demo at{' '}
        <a href="https://demo.hackplatform.dev" target="_blank" rel="noopener noreferrer">
          demo.hackplatform.dev
        </a>
        . By accessing the demo, you agree to these placeholder terms.
      </p>

      <h2 className={s.h2}>1. The Service</h2>
      <p className={s.p}>
        The demo includes the website, bug bounty flows, account features, and related portfolio
        functionality made available for demonstration purposes.
      </p>
      <p className={s.p}>
        You choose which demo features to use. The site is a technical showcase, not a production
        commercial service.
      </p>

      <h2 className={s.h2}>2. Eligibility</h2>
      <p className={s.p}>By using the demo, you confirm that:</p>
      <ul className={s.ul}>
        <li>you are at least 18 years old</li>
        <li>you have authority to accept these terms</li>
        <li>the information you provide is accurate</li>
      </ul>

      <h2 className={s.h2}>3. Important Disclaimers</h2>
      <p className={s.p}>
        The demo is provided for informational and portfolio purposes only. It does not provide
        investment, legal, tax, or professional advice.
      </p>
      <p className={s.p}>
        Any rankings, rewards, reports, or analytics shown in the demo are illustrative. You are
        responsible for your own decisions and actions.
      </p>
    </>
  );
}
