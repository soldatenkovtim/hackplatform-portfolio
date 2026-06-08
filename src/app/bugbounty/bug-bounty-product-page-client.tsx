'use client'

import { Suspense, useEffect } from 'react'
import { BugBountyFlow } from '@/features/bug-bounty'
import { useAppStore } from '@/shared/store/app-store'

type Props = {
  product: string
  initialAuthRestore: { authTab: 'login' | 'register' } | null
  initialPasswordResetToken: string | null
}

function BugBountyProductPageInner({
  product,
  initialAuthRestore,
  initialPasswordResetToken,
}: Props) {
  const completeBugBountyVisit = useAppStore().completeBugBountyVisit

  useEffect(() => {
    completeBugBountyVisit()
  }, [completeBugBountyVisit])

  useEffect(() => {
    if (!initialAuthRestore && !initialPasswordResetToken) return
    const params = new URLSearchParams(window.location.search)
    if (params.get('bbAuth') !== '1' && !params.get('resetToken')) return
    params.delete('bbAuth')
    params.delete('authTab')
    params.delete('resetToken')
    const qs = params.toString()
    const next = `${window.location.pathname}${qs ? `?${qs}` : ''}`
    window.history.replaceState(window.history.state, '', next)
  }, [initialAuthRestore, initialPasswordResetToken])

  return (
    <div
      className="min-h-[100dvh] w-full min-w-0 overflow-x-clip bg-[var(--Background-BG-bgMain,#040405)] md:min-h-0"
      style={{ overscrollBehavior: 'none' }}
    >
      <div className="relative mx-auto min-h-[100dvh] w-full min-w-0 max-w-[393px] overflow-x-clip bg-[var(--Background-BG-bgMain,#040405)] md:mx-0 md:min-h-0 md:max-w-none">
        <BugBountyFlow
          productSlug={product}
          initialAuthRestore={initialAuthRestore}
          initialPasswordResetToken={initialPasswordResetToken}
        />
      </div>
    </div>
  )
}

export default function BugBountyProductPageClient(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100dvh] items-center justify-center bg-[#040405] text-white/50">
          Loading…
        </div>
      }
    >
      <BugBountyProductPageInner {...props} />
    </Suspense>
  )
}
