'use client'

import { CommunityHero } from '@/widgets/community-hero'
import { CommunityDashboard } from '@/widgets/community-dashboard'
import { BugBountyLandingRating } from '@/widgets/bug-bounty-landing-rating'
import { ScrollReveal } from '@/shared/ui'

export default function BugBountyPage() {
  return (
    <main>
      <CommunityHero />
      <ScrollReveal>
        <CommunityDashboard />
      </ScrollReveal>
      <ScrollReveal>
        <BugBountyLandingRating />
      </ScrollReveal>
    </main>
  )
}
