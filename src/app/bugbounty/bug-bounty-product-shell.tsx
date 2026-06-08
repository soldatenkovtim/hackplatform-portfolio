'use client'

import { BugBountyToaster } from './bug-bounty-toaster'

export function BugBountyProductShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="bb-route-root min-h-0 w-full">
      {children}
      <BugBountyToaster />
    </div>
  )
}
