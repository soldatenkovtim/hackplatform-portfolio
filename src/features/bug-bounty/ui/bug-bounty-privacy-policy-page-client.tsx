'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { BugBountyLegalDocumentsDesktop } from './bug-bounty-legal-documents-desktop';
import { BugBountyLegalDocumentsMobile } from './bug-bounty-legal-documents-mobile';

type Props = {
  productSlug: string;
  bbReturn: string | null;
  bbTab: 'login' | 'register' | null;
};

export function BugBountyPrivacyPolicyPageClient({ productSlug, bbReturn, bbTab }: Props) {
  const router = useRouter();

  const onClose = useCallback(() => {
    if (bbReturn && bbTab) {
      router.push(`${bbReturn}?bbAuth=1&authTab=${bbTab}`);
      return;
    }
    if (bbReturn) {
      router.push(bbReturn);
      return;
    }
    router.back();
  }, [bbReturn, bbTab, router]);

  return (
    <>
      <div className="md:hidden">
        <BugBountyLegalDocumentsMobile docId="privacy" productSlug={productSlug} onClose={onClose} />
      </div>
      <div className="hidden min-h-[100dvh] md:block">
        <BugBountyLegalDocumentsDesktop initialDoc="privacy" productSlug={productSlug} onClose={onClose} />
      </div>
    </>
  );
}
