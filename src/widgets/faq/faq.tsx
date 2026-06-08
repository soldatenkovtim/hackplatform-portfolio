'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface FAQItem {
  question: string
  answer: string | React.ReactNode
  answerDesktop?: React.ReactNode
}

const faqItems: FAQItem[] = [
  {
    question: 'Who is this platform for?',
    answer: (
      <>
        The platform is built for anyone who wants to grow in data
        <br />
        and machine learning. It suits students looking for hands-on experience,
        developers who want to expand their skills
        <br />
        in ML and Data Science, and top industry experts who want to share
        expertise and discover talent.
      </>
    ),
    answerDesktop: (
      <>
        The platform is built for anyone who wants to grow in data and machine learning.
        It suits students looking for hands-on experience, developers
        who want to expand their skills in ML and Data Science,
        <br />
        and top industry experts who want to share expertise and discover
        talent.
      </>
    ),
  },
  {
    question: 'How do I join a competition?',
    answer: (
      <>
        To take part in competitions, you need to{' '}
        <Link href="/auth?mode=register" className="faq-answer__link">
          sign up
        </Link>
        <br />
        on the platform. After registration, you can browse available challenges, choose
        competitions that interest you, and submit applications
        <br />
        to participate. Each competition has its own rules and deadlines listed on the
        challenge page.
      </>
    ),
    answerDesktop: (
      <>
        To take part in competitions, you need to{' '}
        <Link href="/auth?mode=register" className="faq-answer__link">
          sign up
        </Link>{' '}
        on the platform. After registration, you can browse available challenges, choose
        competitions that interest you, and submit applications to participate. Each competition has its own
        rules and deadlines listed on the challenge page.
      </>
    ),
  },
  {
    question: 'What rewards can I earn for participating?',
    answer: 'Participants can win cash prizes from $500 to $5,000 for the best solutions. Top performers also get the chance to interview with leading investment funds and financial companies, plus industry expert recommendations for career growth.',
  },
  {
    question: 'How do I become a championship partner?',
    answer: (
      <>
        If you represent a company and want to host a championship on our platform, contact us through the{' '}
        <Link href="/partners#sotrudnichestvo" className="faq-answer__link">
          contact form
        </Link>
        . We will discuss partnership terms, prize pools, and help you run a competition that attracts talented specialists and lets you test your products.
      </>
    ),
  },
  {
    question: 'Who can I ask questions?',
    answer: 'You can reach us through the contact form on the site, by email, or through support. Our team is always ready to help with any questions about the platform, competitions, or technical issues.',
  },
]

function AccordionItem({ item, isOpen, onToggle }: { item: FAQItem; isOpen: boolean; onToggle: () => void }) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(0)

  const updateHeight = useCallback(() => {
    if (contentRef.current) {
      setHeight(contentRef.current.scrollHeight)
    }
  }, [])

  useEffect(() => {
    updateHeight()
  }, [isOpen, updateHeight])

  return (
    <div className={isOpen ? 'faq-item faq-item--open' : 'faq-item'}>
      <div className="faq-item__header">
        <button type="button" className="faq-item__trigger" onClick={onToggle} aria-expanded={isOpen}>
          <span className="faq-item__question">{item.question}</span>
        </button>

        <span className="faq-item__chevron" aria-hidden="true">
          <ChevronDown width={24} height={24} />
        </span>
      </div>

      <div
        ref={contentRef}
        className="faq-item__collapse"
        style={{
          maxHeight: isOpen ? `${height}px` : '0px',
          opacity: isOpen ? 1 : 0,
        }}
      >
        {item.answerDesktop ? (
          <>
            <div className="faq-item__answer faq-item__answer--mobile">{item.answer}</div>
            <div className="faq-item__answer faq-item__answer--desktop">{item.answerDesktop}</div>
          </>
        ) : (
          <div className="faq-item__answer">{item.answer}</div>
        )}
      </div>
    </div>
  )
}

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const toggleQuestion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <section className="faq">
      <div className="faq__inner">
        <h2 className={`faq__title ${interTight.className}`}>Frequently asked questions</h2>

        <div className="faq__list">
          {faqItems.map((item, index) => (
            <AccordionItem
              key={index}
              item={item}
              isOpen={openIndex === index}
              onToggle={() => toggleQuestion(index)}
            />
          ))}
        </div>
      </div>

      <style jsx global>{`
        .faq {
          position: relative;
          overflow: hidden;
          background: #0b0b0b;
          padding: 100px 0;
          box-sizing: border-box;
        }

        .faq__inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 40px;
          width: 100%;
          max-width: 1130px;
          margin: 0 auto;
          padding: 0 40px;
          box-sizing: border-box;
        }

        .faq__title {
          margin: 0;
          width: 100%;
          text-align: center;
          color: #fff;
          font-weight: 400;
          font-size: clamp(32px, 5vw, 52px);
          line-height: 56px;
          letter-spacing: -1.04px;
        }

        .faq__list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          width: 100%;
        }

        .faq-item {
          position: relative;
          background: #191919;
          border-radius: 8px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.04);
          overflow: hidden;
        }

        .faq-item__header {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .faq-item__trigger {
          display: flex;
          flex: 1 1 0;
          align-items: center;
          min-width: 0;
          margin: 0;
          padding: 24px 0 24px 20px;
          border: none;
          background: transparent;
          cursor: pointer;
          text-align: left;
          box-sizing: border-box;
        }

        .faq-item__question {
          flex: 1 0 0;
          padding: 4px 0;
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 24px;
          font-weight: 500;
          line-height: 28px;
          letter-spacing: -0.384px;
        }

        .faq-item__chevron {
          display: flex;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          margin-right: 20px;
          padding: 4px;
          color: rgba(255, 255, 255, 0.56);
          pointer-events: none;
          transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .faq-item__chevron svg {
          display: block;
          width: 24px;
          height: 24px;
        }

        .faq-item--open .faq-item__chevron {
          transform: rotate(180deg);
        }

        .faq-item__collapse {
          overflow: hidden;
          transition:
            max-height 0.35s cubic-bezier(0.4, 0, 0.2, 1),
            opacity 0.3s ease;
        }

        .faq-item__answer {
          padding: 0 20px 24px;
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.17px;
        }

        .faq-item__answer--desktop {
          display: none;
        }

        @media (min-width: 640px) {
          .faq-item__answer--mobile {
            display: none;
          }

          .faq-item__answer--desktop {
            display: block;
          }
        }

        .faq-answer__link {
          color: #a78bfa;
          font-weight: 500;
          text-decoration: none;
        }

        .faq-answer__link:hover {
          text-decoration: underline;
        }

        @media (max-width: 639px) {
          .faq {
            padding: 50px 0 60px;
          }

          .faq__inner {
            gap: 32px;
            padding: 0 20px;
            max-width: none;
            width: 100%;
            margin: 0;
            align-items: stretch;
            box-sizing: border-box;
          }

          .faq__title {
            max-width: none;
            width: 100%;
            font-size: 30px;
            line-height: 1.1;
            letter-spacing: -0.6px;
            text-align: center;
          }

          .faq__list {
            width: 100%;
            max-width: none;
            box-sizing: border-box;
          }

          .faq-item {
            border-bottom: none;
          }

          .faq-item__header {
            position: relative;
            display: block;
          }

          .faq-item:not(.faq-item--open) .faq-item__header {
            padding-bottom: 20px;
          }

          .faq-item__trigger {
            display: block;
            width: 100%;
            padding: 20px 44px 0 20px;
          }

          .faq-item__question {
            display: block;
            padding: 0;
            max-width: none;
            width: 100%;
            font-size: 20px;
            font-weight: 500;
            line-height: 1.3;
            letter-spacing: -0.32px;
            text-align: left;
          }

          .faq-item__chevron {
            position: absolute;
            top: 20px;
            right: 20px;
            margin-right: 0;
            padding: 0;
            color: rgba(255, 255, 255, 0.72);
            transform: none;
            transform-origin: center;
            transition: transform 0.25s ease;
          }

          .faq-item--open .faq-item__chevron {
            transform: rotate(180deg);
          }

          .faq-item--open .faq-item__trigger {
            padding: 20px 44px 0 20px;
          }

          .faq-item__collapse {
            position: relative;
            z-index: 1;
          }

          .faq-item--open .faq-item__collapse {
            margin-top: 14px;
          }

          .faq-item__answer {
            padding: 0 20px 20px;
            font-size: 16px;
            line-height: 22px;
            letter-spacing: -0.16px;
            color: #6f6f7c;
            text-align: left;
          }
        }
      `}</style>
    </section>
  )
}
