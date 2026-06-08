import { LegalDocLayout } from '@/shared/ui'

export default function ConsentMarketingPage() {
  return (
    <LegalDocLayout title="Marketing Communications Consent">
      <section>
        <p>
          <strong>Demo legal text for portfolio purposes only — not legally binding.</strong>
        </p>
      </section>

      <section>
        <p>
          By opting in on{' '}
          <a href="https://demo.hackplatform.dev" target="_blank" rel="noopener noreferrer">
            demo.hackplatform.dev
          </a>
          , you agree to receive demo marketing and informational messages at the email address or
          phone number you provide. This consent applies only to the portfolio demonstration.
        </p>
      </section>

      <section>
        <h2>What You May Receive</h2>
        <ul>
          <li>Product updates and feature announcements</li>
          <li>Event invitations and educational content</li>
          <li>Promotional offers related to the HackPlatform demo</li>
        </ul>
      </section>

      <section>
        <h2>Duration</h2>
        <p>
          Consent remains in effect until you withdraw it. Giving consent is voluntary and not
          required to browse the demo site.
        </p>
      </section>

      <section>
        <h2>How to Opt Out</h2>
        <p>Use the unsubscribe link in any message, or email{' '}
          <a href="mailto:support@hackplatform.dev">support@hackplatform.dev</a>{' '}
          to stop demo communications.
        </p>
      </section>
    </LegalDocLayout>
  )
}
