'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { BugBountyLegalDocId } from './bug-bounty-legal-documents-desktop';
import { BugBountyLegalDocumentsDesktop } from './bug-bounty-legal-documents-desktop';
import { BugBountyLegalDocumentsMobile } from './bug-bounty-legal-documents-mobile';

type Props = {
  productSlug: string;
  initialDoc: BugBountyLegalDocId;
  bbReturn: string | null;
  bbTab: 'login' | 'register' | null;
};

export function BugBountyConsentPersonalDataPageClient({
  productSlug,
  initialDoc,
  bbReturn,
  bbTab,
}: Props) {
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
        <BugBountyLegalDocumentsMobile docId={initialDoc} productSlug={productSlug} onClose={onClose} />
      </div>
      <div className="hidden md:block">
        <BugBountyLegalDocumentsDesktop initialDoc={initialDoc} productSlug={productSlug} onClose={onClose} />
      </div>
    </>
  );
}
