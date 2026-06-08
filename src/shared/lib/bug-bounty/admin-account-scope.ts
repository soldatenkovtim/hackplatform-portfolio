import type { AdminAccountScope } from '@/shared/lib/bug-bounty/admin-session-cookie'

/** Нормализует scope учётки из БД в cookie/session payload. */
export function adminAccountScopeFromDb(account: {
  scopeKind: string
  productId: string | null
  seasonId: string | null
}): AdminAccountScope | null {
  if (account.scopeKind === 'DESIGNER') {
    return { kind: 'DESIGNER' }
  }
  if (account.scopeKind === 'COMPETITION') {
    return { kind: 'COMPETITION' }
  }
  if (account.scopeKind === 'PRODUCT' && account.productId) {
    return { kind: 'PRODUCT', productId: account.productId }
  }
  /** Legacy: сезонные учётки работают как продуктовые (весь продукт). */
  if (account.scopeKind === 'SEASON' && account.productId) {
    return { kind: 'PRODUCT', productId: account.productId }
  }
  return null
}
