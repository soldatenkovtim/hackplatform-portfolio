/**
 * Тип scope админ-панели в UI. Соответствует ResolvedScope из admin-auth.ts на сервере.
 *
 * Каждая страница админки знает свой scope из URL/сессии и пробрасывает его в общий
 * BugBountyAdminPanel. Панель использует scope, чтобы:
 * - выбрать, какие вкладки показывать (миниапп-лиды и продукты — только root),
 * - подставить productId/seasonId в админские fetch-запросы.
 */
export type AdminScope =
  | { kind: 'root' }
  | { kind: 'competition' }
  | { kind: 'product'; productId: string; productSlug: string; productName: string }
  | {
      kind: 'season'
      productId: string
      productSlug: string
      productName: string
      seasonId: string
      seasonSlug: string
      seasonName: string
    }

/** Параметры query, которыми надо ограничивать запросы к admin-API в рамках текущего scope. */
export function adminScopeQueryParams(scope: AdminScope, override?: { seasonId?: string }) {
  const params: Record<string, string> = {}
  if (scope.kind === 'product') {
    params.productId = scope.productId
  } else if (scope.kind === 'season') {
    params.productId = scope.productId
    params.seasonId = scope.seasonId
  }
  if (override?.seasonId) {
    params.seasonId = override.seasonId
  }
  return params
}

export function buildAdminQuery(
  scope: AdminScope,
  extra?: Record<string, string | number | undefined>,
): string {
  const out = new URLSearchParams()
  const scopeParams = adminScopeQueryParams(scope)
  for (const [k, v] of Object.entries(scopeParams)) out.set(k, v)
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      if (v === undefined) continue
      out.set(k, String(v))
    }
  }
  return out.toString()
}
