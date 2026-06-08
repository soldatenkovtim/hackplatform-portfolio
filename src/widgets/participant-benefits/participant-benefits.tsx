'use client'

import { Inter_Tight } from '@/shared/lib/app-fonts'
import Image from 'next/image'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const benefits = [
  {
    title: 'Cash prizes',
    description:
      'Test your skills on real-world cases and earn cash prizes for strong ideas and innovative approaches to solving challenges.',
    descriptionMobile: (
      <>
        Test your skills on real-world cases
        <br />
        and earn cash prizes for strong ideas
        <br />
        and innovative approaches to solving challenges.
      </>
    ),
    descriptionDesktop: (
      <>
        Test your skills on real-world cases and earn
        <br />
        cash prizes for strong ideas and innovative
        <br />
        approaches to solving challenges.
      </>
    ),
  },
  {
    title: 'Career opportunities',
    description:
      'Build a project portfolio that sets you apart from other candidates. Get recommendations from industry experts and unlock new career growth opportunities at leading companies.',
    descriptionMobile: (
      <>
        Build a project portfolio that sets you apart
        <br />
        from other candidates. Get
        <br />
        recommendations from industry experts
        <br />
        and unlock new career growth opportunities
        <br />
        at leading companies.
      </>
    ),
    descriptionDesktop:
      'Build a project portfolio that sets you apart from other candidates. Get recommendations from industry experts and unlock new career growth opportunities at leading companies.',
  },
  {
    title: 'Path to top funds',
    description:
      'Top performers get the chance to interview with leading funds and financial companies. We help talented specialists access career opportunities at top organizations.',
    descriptionDesktop: (
      <>
        Top performers get the chance to interview
        <br />
        with leading funds and financial companies.
        <br />
        We help talented specialists access
        <br />
        career opportunities at top organizations.
      </>
    ),
  },
]

export function ParticipantBenefits() {
  return (
    <section className="participant-benefits">
      <div className="participant-benefits__ellipse" aria-hidden>
        <Image
          src="/icons/benefits/ellipse-bg.svg"
          alt=""
          fill
          style={{ objectFit: 'contain' }}
          unoptimized
        />
      </div>

      <div className="participant-benefits__inner">
        <div className="participant-benefits__col-left">
          <div className="participant-benefits__lead">
            <h2
              className={`participant-benefits__title participant-benefits__title--section ${interTight.className}`}
            >
              What&apos;s in it for you?
            </h2>
            <div className="participant-benefits__header">
              <p className="participant-benefits__intro participant-benefits__intro--mobile">
                HackPlatform opens doors for professional and financial
                growth: from new projects and hands-on experience to collaboration with
                platform teams.
              </p>
              <p className="participant-benefits__intro participant-benefits__intro--desktop">
                HackPlatform opens doors
                <br />
                for professional and financial growth:
                <br />
                from new projects and hands-on experience
                <br />
                to collaboration with platform teams.
              </p>
            </div>
          </div>

          <div className="participant-benefits__visual participant-benefits__visual--desktop">
            <Image
              src="/icons/benefits/graduation-cap.png"
              alt="Graduation cap"
              width={355}
              height={355}
              style={{ objectFit: 'cover' }}
              unoptimized
            />
          </div>
        </div>

        <ul className="participant-benefits__list">
          {benefits.map((benefit, index) => (
            <li key={index} className="participant-benefits__item">
              <h3 className="participant-benefits__item-title">{benefit.title}</h3>
              <p className="participant-benefits__item-desc participant-benefits__item-desc--mobile">
                {benefit.descriptionMobile ?? benefit.description}
              </p>
              <p className="participant-benefits__item-desc participant-benefits__item-desc--desktop">
                {benefit.descriptionDesktop ?? benefit.description}
              </p>
            </li>
          ))}
        </ul>

        <div className="participant-benefits__cap" aria-hidden>
          <Image
            src="/participant-benefits/graduation-cap-mobile.png"
            alt=""
            width={356}
            height={249}
            className="participant-benefits__cap-img"
            sizes="(max-width: 639px) 356px, 0"
            unoptimized
          />
        </div>
      </div>

      <style jsx global>{`
        .participant-benefits {
          position: relative;
          width: 100%;
          background: #000;
          padding: 60px 0 0;
          overflow-x: clip;
        }

        .participant-benefits__ellipse {
          display: none;
        }

        .participant-benefits__inner {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 50px;
          width: 100%;
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .participant-benefits__col-left {
          display: contents;
        }

        .participant-benefits__lead {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 14px;
          margin-left: 20px;
          width: min(336px, calc(100% - 40px));
          max-width: 336px;
          box-sizing: border-box;
        }

        .participant-benefits__title--section {
          margin: 0;
          width: 100%;
        }

        .participant-benefits__header {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0;
          margin: 0;
          width: 100%;
          box-sizing: border-box;
        }

        .participant-benefits__title {
          color: #fff;
          font-size: 30px;
          font-weight: 400;
          line-height: 110%;
          letter-spacing: -0.6px;
          margin: 0;
          width: 100%;
        }

        .participant-benefits__intro {
          color: rgba(255, 255, 255, 0.72);
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.17px;
          margin: 0;
          width: 100%;
        }

        .participant-benefits__intro--desktop {
          display: none;
        }

        .participant-benefits__list {
          list-style: none;
          margin: 0;
          margin-left: 20px;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 24px;
          width: min(336px, calc(100% - 40px));
          max-width: 336px;
          box-sizing: border-box;
        }

        .participant-benefits__item {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
          width: 100%;
          margin: 0;
          padding: 0;
        }

        .participant-benefits__item-title {
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.28px;
          margin: 0;
          width: 100%;
        }

        .participant-benefits__item-desc {
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-weight: 400;
          margin: 0;
          width: 100%;
        }

        .participant-benefits__item-desc--mobile {
          display: block;
          font-size: 14px;
          line-height: 1.4;
          letter-spacing: -0.14px;
        }

        .participant-benefits__item-desc--desktop {
          display: none;
        }

        .participant-benefits__visual--desktop {
          display: none;
        }

        .participant-benefits__cap {
          display: flex;
          width: 100%;
          height: 190px;
          justify-content: flex-end;
          align-items: flex-end;
          overflow: hidden;
          flex-shrink: 0;
          line-height: 0;
          margin-top: 18px;
          /* Верх картинки обрезается контейнером (overflow: hidden) и даёт
             жёсткую горизонтальную линию на чёрном фоне. Растворяем верхний
             край в прозрачность, чтобы стык был бесшовным. */
          -webkit-mask-image: linear-gradient(
            to bottom,
            transparent 0%,
            #000 30%
          );
          mask-image: linear-gradient(to bottom, transparent 0%, #000 30%);
        }

        .participant-benefits__cap :global(.participant-benefits__cap-img) {
          display: block;
          width: min(356px, 100%);
          height: auto;
          max-height: 249px;
          aspect-ratio: 356 / 249;
          flex-shrink: 0;
          object-fit: contain;
          object-position: right bottom;
        }

        @media (max-width: 355px) {
          .participant-benefits__cap {
            height: calc(100% * 190 / 356);
            margin-top: 18px;
          }
        }

        @media (min-width: 640px) {
          .participant-benefits {
            padding: 100px 0;
            overflow-x: clip;
            overflow-y: visible;
          }

          .participant-benefits__cap {
            display: none;
          }

          .participant-benefits__ellipse {
            display: block;
            position: absolute;
            width: 505px;
            height: 343px;
            left: calc(50% - 389.5px);
            top: calc(50% - 139.5px);
            transform: translate(-50%, -50%);
            pointer-events: none;
          }

          .participant-benefits__inner {
            flex-direction: column;
            align-items: center;
            gap: 40px;
            max-width: 1130px;
            margin: 0 auto;
            padding: 0 16px;
            box-sizing: border-box;
          }

          .participant-benefits__col-left {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 0;
            width: 100%;
          }

          .participant-benefits__lead {
            margin-left: 0;
            width: 100%;
            max-width: none;
            gap: 24px;
            margin-bottom: 40px;
          }

          .participant-benefits__title {
            font-size: clamp(32px, 5vw, 52px);
            line-height: 56px;
            letter-spacing: -1.04px;
          }

          .participant-benefits__intro--mobile {
            display: none;
          }

          .participant-benefits__intro--desktop {
            display: block;
          }

          .participant-benefits__list {
            margin-left: 0;
            width: 100%;
            max-width: none;
            gap: 50px;
          }

          .participant-benefits__item {
            gap: 14px;
          }

          .participant-benefits__item-title {
            font-size: 28px;
            line-height: 32px;
            letter-spacing: -0.504px;
          }

          .participant-benefits__item-desc--mobile {
            display: none;
          }

          .participant-benefits__item-desc--desktop {
            display: block;
            font-size: 17px;
            line-height: 24px;
            letter-spacing: -0.17px;
          }

          .participant-benefits__visual--desktop {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            height: 428px;
            overflow: hidden;
            transform: translateY(-28px);
          }
        }

        @media (min-width: 1024px) {
          .participant-benefits__inner {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            grid-template-rows: auto auto auto;
            column-gap: 40px;
            row-gap: 24px;
            align-items: start;
          }

          .participant-benefits__col-left {
            display: contents;
          }

          .participant-benefits__lead {
            display: contents;
          }

          .participant-benefits__title--section {
            grid-column: 1;
            grid-row: 1;
            margin: 0;
            width: 100%;
            align-self: start;
            line-height: 56px;
            transform: translateY(-3px);
          }

          .participant-benefits__header {
            grid-column: 1;
            grid-row: 2;
            margin: 0;
            width: 100%;
          }

          .participant-benefits__list {
            grid-column: 2;
            /* Строки 1–3 задаёт левая колонка; список только прижат к верху */
            grid-row: 1 / 4;
            margin: 0;
            padding: 0;
            justify-content: flex-start;
            align-self: start;
          }

          .participant-benefits__item:first-child .participant-benefits__item-title {
            line-height: 32px;
            margin: 0;
          }

          .participant-benefits__visual--desktop {
            grid-column: 1;
            grid-row: 3;
            align-self: center;
            width: 100%;
            height: 428px;
            flex-shrink: 0;
            transform: translateY(-28px);
          }
        }
      `}</style>
    </section>
  )
}
