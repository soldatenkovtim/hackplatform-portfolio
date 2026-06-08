import { LegalDocLayout } from '@/shared/ui'

export default function PrivacyPolicyPage() {
  return (
    <LegalDocLayout title="Privacy Policy">
      <section>
        <p>
          <strong>Demo legal text for portfolio purposes only — not legally binding.</strong>
        </p>
      </section>

      <section>
        <h2>1. Introduction</h2>
        <p>
          This Privacy Policy describes how the HackPlatform demo at{' '}
          <a href="https://demo.hackplatform.dev" target="_blank" rel="noopener noreferrer">
            demo.hackplatform.dev
          </a>{' '}
          handles personal data. This document is a portfolio placeholder and does not reflect a real
          data-processing operation.
        </p>
      </section>

      <section>
        <h2>2. Data We May Collect</h2>
        <ul>
          <li>Account details such as name and email address</li>
          <li>Usage data such as pages visited and feature interactions</li>
          <li>Technical data such as browser type and device information</li>
        </ul>
      </section>

      <section>
        <h2>3. How Data Is Used</h2>
        <p>
          Demo data may be used to operate the portfolio site, demonstrate product flows, and improve
          the user experience. No real commercial processing is performed.
        </p>
      </section>

      <section>
        <h2>4. Your Rights</h2>
        <p>
          You may request information about demo data or ask for its removal by contacting{' '}
          <a href="mailto:support@hackplatform.dev">support@hackplatform.dev</a>.
        </p>
      </section>

      <section>
        <h2>5. Contact</h2>
        <p>
          Website:{' '}
          <a href="https://demo.hackplatform.dev" target="_blank" rel="noopener noreferrer">
            demo.hackplatform.dev
          </a>
        </p>
        <p>
          Email: <a href="mailto:support@hackplatform.dev">support@hackplatform.dev</a>
        </p>
      </section>
    </LegalDocLayout>
  )
}
