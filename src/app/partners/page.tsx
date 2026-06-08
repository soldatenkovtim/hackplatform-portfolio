'use client'

import { useEffect, type ReactNode } from 'react'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { scrollToPartnershipSection, PARTNERSHIP_SECTION_ID } from '@/shared/lib/partnership-section'
import { PartnersHero, PartnershipForm, Partners } from '@/widgets'
import { ScrollReveal } from '@/shared/ui'
import { PartnershipScrollButton } from '@/shared/ui/partnership-scroll-button'
import { partnerSolidCtaStyle } from '@/widgets/partners/partner-solid-cta-style'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const partnerSteps: {
  number: number
  title: string
  description: ReactNode
}[] = [
  {
    number: 1,
    title: 'Fill out the form',
    description: 'Tell us briefly about yourself and what you want to build together',
  },
  {
    number: 2,
    title: 'Answer the questions',
    description: (
      <>
        Complete a short questionnaire
        <br className="step-item__desc-break-desktop" />
        so we can identify shared interests
      </>
    ),
  },
  {
    number: 3,
    title: 'Meet the team',
    description: 'We will discuss your expertise and the collaboration format for the competition',
  },
  {
    number: 4,
    title: 'Bring your idea to life',
    description: 'Build your project with our support',
  },
]

export default function PartnersPage() {
  useEffect(() => {
    if (window.location.hash === `#${PARTNERSHIP_SECTION_ID}`) {
      scrollToPartnershipSection()
    }
  }, [])

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      <PartnersHero />
      
      {/* Sponsors and Partners Block from Main Page */}
      <ScrollReveal>
        <Partners scrollCooperationCta />
      </ScrollReveal>

      {/* Become Partner Steps Section */}
      <ScrollReveal>
      <section className="steps-section">
        <div className="steps-section__inner">
          <h2 className={`steps-section__title ${interTight.className}`}>
            Four steps to become<br className="steps-section__title-break" />a partner
          </h2>

          <div className="steps-list">
            {partnerSteps.map((step, index) => (
              <div key={step.number} className="step-item">
                <div className="step-item__left">
                  {index < partnerSteps.length - 1 && (
                    <div className="step-item__line" />
                  )}
                  <div className="step-item__circle">
                    <span className="step-item__number">{step.number}</span>
                  </div>
                </div>
                <div className="step-item__text">
                  <h3 className="step-item__heading">{step.title}</h3>
                  <p className="step-item__desc">{step.description}</p>
                </div>

                {/* Desktop: horizontal connecting line */}
                {index < partnerSteps.length - 1 && (
                  <div className="step-item__hline" />
                )}
              </div>
            ))}
          </div>

          <PartnershipScrollButton className="steps-section__cta" style={partnerSolidCtaStyle}>
            Submit an idea
          </PartnershipScrollButton>
        </div>

        <style jsx>{`
          /* ===== Mobile-first ===== */
          .steps-section {
            background-color: #000;
            padding: 50px 0 60px;
            width: 100%;
          }

          .steps-section__inner {
            display: flex;
            flex-direction: column;
            align-items: stretch;
            gap: 30px;
            width: 100%;
            max-width: none;
            margin: 0;
            padding: 0 20px;
            box-sizing: border-box;
          }

          .steps-section__title {
            margin: 0;
            color: #fff;
            font-family: 'Inter Tight', sans-serif;
            font-size: 30px;
            font-weight: 400;
            line-height: 1.1;
            letter-spacing: -0.6px;
            text-align: center;
            width: 100%;
          }

          .steps-section__title-break {
            display: inline;
          }

          .steps-list {
            display: flex;
            flex-direction: column;
            gap: 32px;
            width: 100%;
            position: relative;
          }

          .step-item {
            display: flex;
            flex-direction: row;
            align-items: flex-start;
            gap: 14px;
            position: relative;
          }

          .step-item__left {
            position: relative;
            flex-shrink: 0;
          }

          .step-item__line {
            position: absolute;
            left: 50%;
            top: 60px;
            width: 2px;
            height: calc(100% + 32px);
            transform: translateX(-50%);
            background: linear-gradient(180deg, #45344C 0%, #A9A8A9 50%, #45344C 100%);
          }

          .step-item__circle {
            position: relative;
            z-index: 1;
            width: 60px;
            height: 60px;
            border-radius: 999px;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            background:
              radial-gradient(
                ellipse at 110% 110%,
                rgba(228, 70, 242, 0.15) 0%,
                rgba(230, 103, 240, 0.12) 15%,
                rgba(231, 136, 237, 0.09) 30%,
                rgba(234, 201, 231, 0.06) 60%,
                rgba(255, 246, 224, 0.03) 85%
              ),
              linear-gradient(90deg, #12100D 0%, #12100D 100%);
            box-shadow:
              inset -2px -2px 2px 0px rgba(196, 141, 196, 0.56),
              inset 2px 2px 2px 0px rgba(255, 255, 255, 0.56);
          }

          .step-item__number {
            font-family: 'Inter', sans-serif;
            font-weight: 500;
            font-size: 30px;
            line-height: 48px;
            letter-spacing: -0.6px;
            color: rgba(255, 255, 255, 0.9);
            text-align: center;
          }

          .step-item__text {
            display: flex;
            flex-direction: column;
            gap: 14px;
            flex: 1;
            min-width: 0;
          }

          .step-item__heading {
            margin: 0;
            font-family: 'Inter', sans-serif;
            font-weight: 600;
            font-size: 20px;
            line-height: 24px;
            letter-spacing: -0.32px;
            color: rgba(255, 255, 255, 0.9);
          }

          .step-item__desc {
            margin: 0;
            font-family: 'Inter', sans-serif;
            font-weight: 400;
            font-size: 14px;
            line-height: 1.4;
            letter-spacing: -0.084px;
            color: rgba(255, 255, 255, 0.72);
          }

          .step-item__desc-break-desktop {
            display: none;
          }

          .step-item__hline {
            display: none;
          }

          /* ===== Tablet (640px+) ===== */
          @media (min-width: 640px) {
            .steps-section {
              background-color: #121212;
              padding: 100px 40px;
            }

            .steps-section__inner {
              max-width: 1130px;
              margin: 0 auto;
              align-items: center;
              gap: 60px;
              padding: 0;
            }

            .steps-section__cta {
              align-self: center;
            }

            .steps-section__title {
              font-size: clamp(28px, 4vw, 52px);
              line-height: 56px;
              letter-spacing: -1.04px;
            }

            .steps-list {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 32px;
            }

            .step-item {
              flex-direction: column;
              align-items: center;
              gap: 20px;
            }

            .step-item__left {
              flex-shrink: unset;
            }

            .step-item__line {
              display: none;
            }

            .step-item__circle {
              width: 96px;
              height: 96px;
            }

            .step-item__number {
              font-size: 40px;
              letter-spacing: -0.8px;
            }

            .step-item__text {
              gap: 14px;
              text-align: center;
            }
          }

          /* ===== Desktop (1024px+) ===== */
          @media (min-width: 1024px) {
            .step-item__desc-break-desktop {
              display: inline;
            }

            .steps-section__title {
              text-align: center;
            }

            .steps-section__title-break {
              display: none;
            }

            .steps-list {
              grid-template-columns: repeat(4, 1fr);
            }

            .step-item__hline {
              display: block;
              position: absolute;
              top: 47px;
              left: calc(50% + 48px);
              width: calc(100% - 64px + 32px);
              height: 2px;
              background: linear-gradient(90deg, #45344C 0%, #A9A8A9 100%);
              z-index: 0;
            }
          }
        `}</style>
      </section>
      </ScrollReveal>

      {/* Partnership Form Section */}
      <ScrollReveal>
        <PartnershipForm />
      </ScrollReveal>
    </div>
  )
}
