import '@/app/bug-bounty-globals.css'
import { BugBountyProductShell } from '../bug-bounty-product-shell'

export default function BugBountyProductShellLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <BugBountyProductShell>{children}</BugBountyProductShell>
}
