import { redirect } from 'next/navigation';

type RouteProps = { params: Promise<{ product: string; season: string }> };

/** Сезонные админы убраны — редирект на панель продукта. */
export default async function BugBountySeasonAdminPage({ params }: RouteProps) {
  const { product } = await params;
  redirect(`/admin/bug-bounty/${encodeURIComponent(product)}`);
}
