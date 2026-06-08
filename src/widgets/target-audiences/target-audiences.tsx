'use client'

import Image from 'next/image'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const cards = [
  {
    icon: '/target-audiences/icon-students.png',
    iconScale: 1.28,
    title: 'Students',
    description:
      'Gain hands-on experience working on real challenges. Join competitions, study top solutions, and build a project portfolio that sets you apart from other candidates.',
    descriptionMobile: (
      <>
        Gain hands-on experience,
        <br />
        working on real challenges.
        <br />
        Join competitions,
        <br />
        study top solutions
        <br />
        and build a project portfolio
        <br />
        that sets you apart from other
        <br />
        candidates.
      </>
    ),
    descriptionDesktop: (
      <>
        Gain hands-on experience working on real challenges. Join competitions,
        study top solutions
        <br />
        and build a project portfolio that sets you apart from other candidates.
      </>
    ),
  },
  {
    icon: '/target-audiences/icon-developers.png',
    title: 'Developers',
    description:
      'Grow your ML and Data Science skills: tackle complex problems, learn cutting-edge techniques, and exchange knowledge with industry professionals.',
    descriptionMobile: (
      <>
        Grow your ML and Data
        <br />
        Science skills: tackle complex problems,
        <br />
        learn cutting-edge techniques
        <br />
        and exchange knowledge
        <br />
        with industry professionals.
      </>
    ),
    descriptionDesktop: (
      <>
        Grow your ML and Data Science skills: tackle complex problems, learn cutting-edge techniques
        <br />
        and exchange knowledge
        <br />
        with industry professionals.
      </>
    ),
  },
  {
    icon: '/target-audiences/icon-tops.png',
    title: 'Industry leaders',
    description:
      'Share expertise, host competitions, and discover talent. Use the platform to solve business challenges and strengthen your brand in the professional community.',
    descriptionMobile: (
      <>
        Share expertise, host
        <br />
        competitions and discover talent.
        <br />
        Use the platform
        <br />
        to solve business challenges
        <br />
        and strengthen your brand
        <br />
        in the professional community.
      </>
    ),
    descriptionDesktop: (
      <>
        Share expertise, host competitions and discover talent. Use the platform
        <br />
        to solve business challenges
        <br />
        and strengthen your brand
        <br />
        in the professional community.
      </>
    ),
  },
]

export function TargetAudiences() {
  return (
    <section className="target-audiences">
      <div className="target-audiences__bg target-audiences__bg--mobile">
        <Image
          src="/target-audiences/bg-mobile.png"
          alt=""
          fill
          style={{ objectFit: 'cover' }}
          priority={false}
        />
      </div>
      <div className="target-audiences__bg target-audiences__bg--desktop">
        <Image
          src="/target-audiences/bg.png"
          alt=""
          fill
          style={{ objectFit: 'cover' }}
          priority={false}
        />
      </div>

      <div className="target-audiences__inner">
        <div className="target-audiences__header">
          <h2 className={`target-audiences__title ${interTight.className}`}>
            Who is our platform for?
          </h2>
          <p className="target-audiences__subtitle">
            HackPlatform is built for anyone who wants to grow in data and machine learning
          </p>
        </div>

        <div className="target-audiences__cards">
          {cards.map((card, i) => (
            <div key={i} className="target-audiences__card">
              <div className="target-audiences__card-top">
                <div className="target-audiences__card-icon">
                  <Image
                    src={card.icon}
                    alt={card.title}
                    width={100}
                    height={100}
                    style={{
                      objectFit: 'contain',
                      transform: `scale(${card.iconScale ?? 1})`,
                      transformOrigin: 'center',
                    }}
                  />
                </div>
                <h3 className="target-audiences__card-title">{card.title}</h3>
              </div>
              <p className="target-audiences__card-desc target-audiences__card-desc--mobile">
                {card.descriptionMobile ?? card.description}
              </p>
              <p className="target-audiences__card-desc target-audiences__card-desc--desktop">
                {card.descriptionDesktop ?? card.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <style jsx global>{`
        .target-audiences {
          position: relative;
          width: 100%;
          padding: 60px 0;
          overflow: hidden;
        }

        .target-audiences__bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }

        .target-audiences__bg--desktop {
          display: none;
        }

        .target-audiences__inner {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 32px;
          width: 100%;
          margin: 0;
          padding: 0 20px;
          box-sizing: border-box;
        }

        .target-audiences__header {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          margin: 0;
          box-sizing: border-box;
          text-align: center;
        }

        .target-audiences__title {
          color: #fff;
          font-size: 30px;
          font-weight: 400;
          line-height: 110%;
          letter-spacing: -0.6px;
          text-align: center;
          margin: 0;
          width: 100%;
        }

        .target-audiences__subtitle {
          display: none;
        }

        .target-audiences__cards {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
          margin: 0;
          box-sizing: border-box;
        }

        .target-audiences__card {
          width: 100%;
          min-height: 411px;
          background: #151519;
          border-radius: 8px;
          padding: 30px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          box-sizing: border-box;
        }

        .target-audiences__card-top {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
        }

        .target-audiences__card-icon {
          width: 100px;
          height: 100px;
          overflow: hidden;
          flex-shrink: 0;
        }

        .target-audiences__card-title {
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.28px;
          margin: 0;
          text-align: left;
          width: 100%;
        }

        .target-audiences__card-desc {
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.17px;
          margin: 0;
          text-align: left;
        }

        .target-audiences__card-desc--desktop {
          display: none;
        }

        @media (min-width: 640px) {
          .target-audiences {
            padding: 100px 0;
          }

          .target-audiences__bg--mobile {
            display: none;
          }

          .target-audiences__bg--desktop {
            display: block;
          }

          .target-audiences__inner {
            align-items: center;
            max-width: 1130px;
            margin: 0 auto;
            gap: 40px;
            padding: 0 16px;
          }

          .target-audiences__header,
          .target-audiences__cards {
            width: 100%;
            max-width: none;
            margin: 0;
          }

          .target-audiences__header {
            gap: 10px;
            text-align: center;
          }

          .target-audiences__title {
            font-size: 44px;
            line-height: 48px;
            letter-spacing: -0.88px;
          }

          .target-audiences__card-top {
            align-items: flex-start;
          }

          .target-audiences__card-title,
          .target-audiences__card-desc {
            text-align: left;
          }

          .target-audiences__subtitle {
            display: block;
            color: rgba(255, 255, 255, 0.72);
            font-family: 'Inter', sans-serif;
            font-size: 17px;
            font-weight: 400;
            line-height: 24px;
            letter-spacing: -0.17px;
            margin: 0;
            text-align: center;
          }

          .target-audiences__cards {
            flex-direction: row;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
          }

          .target-audiences__cards::-webkit-scrollbar {
            display: none;
          }

          .target-audiences__card {
            flex: 1 1 0;
            min-width: 0;
            min-height: 0;
            width: auto;
            height: auto;
          }

          .target-audiences__card-title {
            font-size: 20px;
            line-height: 24px;
          }

          .target-audiences__card-desc--mobile {
            display: none;
          }

          .target-audiences__card-desc--desktop {
            display: block;
          }

          .target-audiences__card-desc {
            font-size: 16px;
            line-height: 23px;
            letter-spacing: -0.16px;
          }
        }

        @media (min-width: 1024px) {
          .target-audiences__title {
            font-size: 52px;
            line-height: 56px;
            letter-spacing: -1.04px;
          }

          .target-audiences__cards {
            overflow-x: visible;
          }

          .target-audiences__card {
            width: 366px;
            height: 411px;
          }

          .target-audiences__card-desc {
            font-size: 17px;
            line-height: 24px;
            letter-spacing: -0.17px;
          }
        }
      `}</style>
    </section>
  )
}
