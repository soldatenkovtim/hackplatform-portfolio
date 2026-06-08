'use client';

import { BugBountyAdminPanel } from '@/features/bug-bounty-admin/ui/bug-bounty-admin-panel';

type Props = {
  productId: string;
  productSlug: string;
  productName: string;
};

export function ProductAdminPanelClient({ productId, productSlug, productName }: Props) {
  return (
    <BugBountyAdminPanel
      expectedScope={{ kind: 'product', productId, productSlug, productName }}
    />
  );
}
