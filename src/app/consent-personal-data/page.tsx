import { LegalDocLayout } from '@/shared/ui'
import Link from 'next/link'

export default function ConsentPersonalDataPage() {
  return (
    <LegalDocLayout title="Personal Data Consent">
      <section>
        <p>
          <strong>Demo legal text for portfolio purposes only — not legally binding.</strong>
        </p>
      </section>

      <section>
        <h2>Definitions</h2>
        <p>
          <strong>Operator</strong> — HackPlatform demo, available at{' '}
          <a href="https://demo.hackplatform.dev" target="_blank" rel="noopener noreferrer">
            demo.hackplatform.dev
          </a>
          .
        </p>
        <p>
          <strong>User</strong> — any person who visits the demo site or submits information through
          its forms.
        </p>
      </section>

      <section>
        <h2>Consent Text</h2>
        <p>
          By using the demo site or submitting information through its forms, you acknowledge that
          this is a portfolio demonstration. Any personal data you provide may be processed only to
          operate and improve the demo experience.
        </p>
        <p>
          You confirm that the information you provide is accurate and that you are authorized to
          share it.
        </p>
        <p>
          You may withdraw this demo consent at any time by emailing{' '}
          <a href="mailto:support@hackplatform.dev">support@hackplatform.dev</a>.
        </p>
        <p>
          By continuing to use the site, you also acknowledge the demo{' '}
          <Link href="/cookies-policy">Cookie Policy</Link>.
        </p>
      </section>

      <section>
        <p>
          For more details, see the{' '}
          <Link href="/privacy-policy">Privacy Policy</Link>.
        </p>
      </section>
    </LegalDocLayout>
  )
}
