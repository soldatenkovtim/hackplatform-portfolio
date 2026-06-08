'use client';

import { Footer } from '@/widgets';
import { useBugBountyPlatformChrome } from './bug-bounty-platform-chrome';

/**
 * HackPlatform Footer atнутри моб. scroll-контейнероat багбаунти (`fixed` + `overflow-y-auto`).
 * На md+ футер остаётся at `layout-content`.
 */
export function BugBountyMobilePlatformFooter() {
  const { platformChromeActive } = useBugBountyPlatformChrome();
  if (!platformChromeActive) {
    return null;
  }
  return (
    <div className="w-full min-w-0 md:hidden">
      <Footer />
    </div>
  );
}
