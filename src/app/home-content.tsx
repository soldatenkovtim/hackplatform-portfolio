'use client'

import { Hero, HowItWorks, WhyAlgotrading, TargetAudiences, CurrentTasks, Partners, AlternativeCooperation, ParticipantBenefits, FAQ } from '@/widgets'
import { ScrollReveal } from '@/shared/ui'

export function HomeContent() {
  return (
    <>
    <div
      className="home-page min-h-screen w-full max-w-full overflow-x-clip box-border"
      style={{ backgroundColor: '#000' }}
    >
      <Hero />
      <ScrollReveal className="reveal-section">
        <HowItWorks />
      </ScrollReveal>
      <ScrollReveal className="reveal-section">
        <TargetAudiences />
      </ScrollReveal>
      <ScrollReveal className="reveal-section">
        <ParticipantBenefits />
      </ScrollReveal>
      <ScrollReveal className="reveal-section">
        <CurrentTasks />
      </ScrollReveal>
      <ScrollReveal className="reveal-section">
        <Partners />
      </ScrollReveal>
      <ScrollReveal className="reveal-section">
        <AlternativeCooperation />
      </ScrollReveal>
      <ScrollReveal className="reveal-section">
        <FAQ />
      </ScrollReveal>
    </div>
    <style jsx global>{`
      @media (max-width: 639px) {
        .home-page {
          width: 100%;
          max-width: 100%;
          overflow-x: clip;
        }

        .home-page > section,
        .home-page > .reveal-section,
        .home-page > .reveal-section > section {
          width: 100%;
          max-width: 100%;
          overflow-x: clip;
          box-sizing: border-box;
        }
      }
    `}</style>
    </>
  )
}
