'use client';

import { bbLegalDocProse as s } from './bug-bounty-legal-doc-prose';

/** Service Terms — sections 10–12. */
export function BugBountyTermsPart4() {
  return (
    <>
      <h2 className={s.h2}>10. Acceptable Use</h2>
      <p className={s.p}>You may not:</p>
      <ul className={s.ul}>
        <li>use the demo unlawfully or to harm others</li>
        <li>attempt unauthorized access, scraping, or reverse engineering</li>
        <li>disrupt demo performance, security, or availability</li>
        <li>upload malware or infringing material</li>
        <li>misrepresent demo output as official or guaranteed guidance</li>
      </ul>
      <p className={s.p}>
        Violations may result in suspension or removal from the demo without notice.
      </p>

      <h2 className={s.h2}>11. Intellectual Property</h2>
      <p className={s.p}>
        The demo software, design, branding, and content provided by HackPlatform remain protected
        by applicable intellectual property laws. No rights are granted except as needed to use the
        demo.
      </p>

      <h2 className={s.h2}>12. Privacy and Cookies</h2>
      <p className={s.p}>
        Use of the demo is also subject to the demo Privacy Policy and Cookie Policy published on{' '}
        <a href="https://demo.hackplatform.dev" target="_blank" rel="noopener noreferrer">
          demo.hackplatform.dev
        </a>
        .
      </p>
    </>
  );
}
