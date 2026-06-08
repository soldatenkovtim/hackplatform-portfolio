import '@/app/bug-bounty-globals.css';

import { AuthPageClient } from './auth-page-client';

/** Единый atход/регистрация HackPlatform — тот же экран, что at bug bounty miniapp (`BugBountyAuth`). */
export default function AuthPage() {
  return <AuthPageClient />;
}
