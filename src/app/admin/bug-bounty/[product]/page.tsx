import { notFound } from 'next/navigation';
import { prisma } from '@/shared/lib/db';
import { ProductAdminPanelClient } from './panel-client';

type RouteProps = { params: Promise<{ product: string }> };

/**
 * Серверный шим: получаем productId/productName по slug, чтобы клиент сразу знал
 * правильный scope без лишнего round-trip. Сама панель — клиентский компонент.
 */
export default async function BugBountyProductAdminPage({ params }: RouteProps) {
  const { product: slug } = await params;
  const product = await prisma.bugBountyProduct.findUnique({
    where: { slug },
    select: { id: true, slug: true, name: true },
  });
  if (!product) {
    notFound();
  }
  return (
    <div className="min-h-[100dvh] bg-zinc-950 px-4 py-8 text-zinc-100 md:px-8">
      <ProductAdminPanelClient
        productId={product.id}
        productSlug={product.slug}
        productName={product.name}
      />
    </div>
  );
}
