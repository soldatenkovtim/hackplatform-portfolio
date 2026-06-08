'use client';

import { BugBountyAdminPanel } from '@/features/bug-bounty-admin/ui/bug-bounty-admin-panel';

type Props = {
  productId: string;
  productSlug: string;
  productName: string;
  seasonId: string;
  seasonSlug: string;
  seasonName: string;
};

export function SeasonAdminPanelClient(props: Props) {
  return (
    <BugBountyAdminPanel
      expectedScope={{
        kind: 'season',
        productId: props.productId,
        productSlug: props.productSlug,
        productName: props.productName,
        seasonId: props.seasonId,
        seasonSlug: props.seasonSlug,
        seasonName: props.seasonName,
      }}
    />
  );
}
