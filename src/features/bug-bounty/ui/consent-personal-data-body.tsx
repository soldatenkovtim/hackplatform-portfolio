'use client';

import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';
import { bbLegalDocProse as legal } from './bug-bounty-legal-doc-prose';

function ConsentGradientLink({
  href,
  children,
  variant,
}: {
  href: string;
  children: ReactNode;
  variant: 'dark' | 'light' | 'document';
}) {
  /** На странице документов тёмный фон — ссылки остаются обычными фиолетовыми, без градиента (ветка `light`). */
  const effective = variant === 'document' ? 'light' : variant;
  if (effective === 'light') {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-[family-name:var(--font-inter-tight)] text-[14px] font-medium text-[#4F46E5] underline decoration-[#4F46E5]/35 underline-offset-[3px] hover:text-[#4338CA]"
      >
        {children}
      </a>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="bg-clip-text text-transparent underline decoration-white/30 underline-offset-[3px]"
      style={{
        backgroundImage: 'linear-gradient(90deg, #FDB938 0%, #DE6D4B 50%, #A55AFF 100%)',
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
      }}
    >
      {children}
    </a>
  );
}

export function ConsentPersonalDataBody({ variant }: { variant: 'dark' | 'light' | 'document' }) {
  const h2 =
    variant === 'document'
      ? legal.h2
      : cn(
          'mb-2 mt-2 text-[18px] font-bold md:text-[20px]',
          variant === 'dark' ? 'text-white' : 'text-[#040405]',
        );
  const strong =
    variant === 'document'
      ? 'font-semibold text-[var(--text-icon-black-inverse-a-100,#FFF)]'
      : variant === 'dark'
        ? 'text-white'
        : 'text-[#040405]';
  const p =
    variant === 'document'
      ? legal.p
      : cn(
          'mb-3 font-[family-name:var(--font-inter-tight)]',
          variant === 'dark' ? 'text-white/[0.85]' : 'text-[rgba(4,4,5,0.56)] text-[14px] leading-5 tracking-[-0.2px]',
        );
  const ul =
    variant === 'document'
      ? legal.ul
      : cn(
          'mb-3 ml-5 list-disc flex flex-col gap-1',
          variant === 'dark' ? 'marker:text-white/40' : 'marker:text-[rgba(4,4,5,0.35)]',
        );
  const li =
    variant === 'document' ? '' : variant === 'dark' ? '' : 'text-[14px] leading-5 tracking-[-0.2px] text-[rgba(4,4,5,0.56)]';
  const foot =
    variant === 'document'
      ? cn(legal.p, 'mt-2')
      : variant === 'dark'
        ? 'mt-2 text-white/50'
        : 'mt-2 text-[rgba(4,4,5,0.45)] text-[14px] leading-5';

  return (
    <div
      className={cn(
        'flex flex-col gap-1',
        variant === 'document' ? legal.root : 'font-[family-name:var(--font-inter-tight)]',
      )}
    >
      <p className={p}>
        <strong className={strong}>Demo legal text for portfolio purposes only — not legally binding.</strong>
      </p>

      <h2 className={h2}>Definitions</h2>

      <p className={p}>
        <strong className={strong}>Operator</strong> — HackPlatform demo at{' '}
        <ConsentGradientLink variant={variant} href="https://demo.hackplatform.dev">
          demo.hackplatform.dev
        </ConsentGradientLink>
        .
      </p>
      <p className={cn(p, 'mb-5')}>
        <strong className={strong}>User</strong> — any person who visits the demo site or submits
        information through its forms.
      </p>

      <h2 className={h2}>Consent Text</h2>

      <p className={p}>
        <strong className={strong}>1.</strong> By using the demo site or submitting information
        through its services, you acknowledge that this is a portfolio demonstration. Any personal
        data you provide may be collected, stored, and used only to operate and improve the demo
        experience.
      </p>

      <p className={p}>
        <strong className={strong}>2.</strong> You confirm that the information you provide is
        accurate and that you are authorized to share it.
      </p>

      <p className={p}>
        <strong className={strong}>3.</strong> The Operator may restrict access to demo services
        without explanation. Demo data may be deleted when access ends.
      </p>

      <p className={p}>
        <strong className={strong}>4.</strong> You may withdraw consent at any time by emailing{' '}
        <ConsentGradientLink variant={variant} href="mailto:support@hackplatform.dev">
          support@hackplatform.dev
        </ConsentGradientLink>
        .
      </p>

      <p className={p}>
        <strong className={strong}>5.</strong> By visiting the demo site, you acknowledge the demo
        cookie policy and related privacy notices.
      </p>

      <p className={cn(p, 'mb-2')}>
        <strong className={strong}>6.</strong> Demo data may be shared only as needed to run the
        portfolio site, including with:
      </p>
      <ul className={ul}>
        <li className={li}>hosting and infrastructure providers</li>
        <li className={li}>analytics tools used in the demo</li>
        <li className={li}>support staff responding to demo inquiries</li>
      </ul>

      <p className={p}>
        <strong className={strong}>7.</strong> Demo data is retained only for as long as needed for
        demonstration purposes.
      </p>

      <p className={p}>
        <strong className={strong}>8.</strong> The Operator applies reasonable technical and
        organizational measures to protect demo data.
      </p>

      <p className={cn(p, foot)}>
        For more details, see the demo Privacy Policy at{' '}
        <ConsentGradientLink variant={variant} href="https://demo.hackplatform.dev">
          demo.hackplatform.dev
        </ConsentGradientLink>
        .
      </p>
    </div>
  );
}
