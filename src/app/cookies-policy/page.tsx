import { LegalDocLayout } from '@/shared/ui'

export default function CookiesPolicyPage() {
  return (
    <LegalDocLayout title="Cookie Policy">
      <section>
        <p>
          <strong>Demo legal text for portfolio purposes only — not legally binding.</strong>
        </p>
      </section>

      <section>
        <h2>1. What Are Cookies</h2>
        <p>
          Cookies are small text files stored on your device when you visit{' '}
          <a href="https://demo.hackplatform.dev" target="_blank" rel="noopener noreferrer">
            demo.hackplatform.dev
          </a>
          . They help the demo site remember preferences and basic session state.
        </p>
      </section>

      <section>
        <h2>2. How We Use Cookies</h2>
        <ul>
          <li>Essential cookies to keep the demo site working</li>
          <li>Preference cookies to remember settings you choose</li>
          <li>Analytics cookies to understand how the demo is used</li>
        </ul>
      </section>

      <section>
        <h2>3. Managing Cookies</h2>
        <p>
          You can control cookies through your browser settings. Disabling some cookies may affect
          parts of the demo experience.
        </p>
      </section>

      <section>
        <h2>4. Contact</h2>
        <p>
          Questions about this demo cookie policy:{' '}
          <a href="mailto:support@hackplatform.dev">support@hackplatform.dev</a>
        </p>
      </section>
    </LegalDocLayout>
  )
}
