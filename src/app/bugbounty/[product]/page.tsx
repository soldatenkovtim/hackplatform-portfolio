import { parseBbTabParam } from '@/features/bug-bounty/ui/bug-bounty-legal-href'
import { notFound, redirect } from 'next/navigation'
import BugBountyProductPageClient from '../bug-bounty-product-page-client'

type SearchParams = { bbAuth?: string; authTab?: string; resetToken?: string }

type Params = { product?: string }

const PRODUCT_SLUG_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/

export default function BugBountyProductPage({
  params,
  searchParams,
}: {
  params: Params
  searchParams: SearchParams
}) {
  const rawProduct = params.product?.trim()
  if (!rawProduct) notFound()

  const normalizedProduct = rawProduct.toLowerCase()
  if (!PRODUCT_SLUG_RE.test(normalizedProduct)) notFound()

  // Канонизируем URL по нижнему регистру, чтобы прямые ссылки не давали 404 из-за регистра.
  if (normalizedProduct !== rawProduct) {
    const query = new URLSearchParams()
    if (searchParams.bbAuth) query.set('bbAuth', searchParams.bbAuth)
    if (searchParams.authTab) query.set('authTab', searchParams.authTab)
    if (searchParams.resetToken) query.set('resetToken', searchParams.resetToken)
    const qs = query.toString()
    redirect(`/bugbounty/${normalizedProduct}${qs ? `?${qs}` : ''}`)
  }

  const authTab = parseBbTabParam(searchParams.authTab)
  const initialAuthRestore =
    searchParams.bbAuth === '1' && authTab !== null ? { authTab } : null
  const initialPasswordResetToken = searchParams.resetToken?.trim()
    ? searchParams.resetToken.trim()
    : null

  return (
    <BugBountyProductPageClient
      product={normalizedProduct}
      initialAuthRestore={initialAuthRestore}
      initialPasswordResetToken={initialPasswordResetToken}
    />
  )
}
