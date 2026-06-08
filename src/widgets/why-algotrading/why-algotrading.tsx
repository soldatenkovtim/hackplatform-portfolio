'use client'

import { Inter_Tight } from '@/shared/lib/app-fonts'
import Image from 'next/image'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const collabFeatures = [
  {
    icon: '/new-icons/hacksandtasks.png',
    title: 'Участвуйте в соревнованиях',
    description: 'Финансовые компании публикуют реальные задачи.',
  },
  {
    icon: '/new-icons/bulb.png',
    title: 'Предлагайте решения',
    description: 'Создавайте торговые стратегии, ML-Модели и аналитические инструменты',
  },
  {
    icon: '/new-icons/star.png',
    title: 'Получайте награды',
    description: 'Денежные призы, приглашения в команды и карьерные возможности.',
  },
]

export function WhyAlgotrading() {
  return (
    <section 
      className="relative overflow-hidden"
      style={{
        backgroundColor: '#000',
        padding: '100px 0',
      }}
    >
      {/* Background gradient ellipse */}
      <div 
        className="absolute pointer-events-none"
        style={{
          width: '1136px',
          height: '732px',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        <Image
          src="/icons/collab/ellipse-bg.svg"
          alt=""
          fill
          style={{ objectFit: 'contain' }}
          unoptimized
        />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center gap-10 px-5 md:px-10 w-full">
        {/* Heading */}
        <div className="w-full max-w-[1130px] flex items-center justify-center">
          <h2 
            className={`${interTight.className} text-center`}
            style={{
              color: '#FFF',
              fontFamily: 'Inter Tight, sans-serif',
              fontStyle: 'normal',
              fontWeight: 400,
              fontSize: 'clamp(32px, 5vw, 52px)',
              lineHeight: '56px',
              letterSpacing: '-1.04px',
            }}
          >
            Как это работает
          </h2>
        </div>

        {/* Cards - 3 columns */}
        <div 
          className="w-full max-w-[1130px] grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {collabFeatures.map((feature, index) => (
            <div
              key={index}
              className="rounded-lg flex flex-col justify-between"
              style={{
                backgroundColor: '#151519',
                padding: '30px',
                height: '280px',
              }}
            >
              {/* Text content */}
              <div className="flex flex-col gap-[14px]">
                <h3 
                  style={{
                    color: '#FFF',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 500,
                    fontSize: '24px',
                    lineHeight: '28px',
                    letterSpacing: '-0.384px',
                  }}
                >
                  {feature.title}
                </h3>
                <p 
                  style={{
                    color: '#a4a4b2',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 400,
                    fontSize: '17px',
                    lineHeight: '24px',
                    letterSpacing: '-0.17px',
                  }}
                >
                  {feature.description}
                </p>
              </div>

              {/* Icon at bottom */}
              <div 
                className="relative overflow-hidden"
                style={{ width: '100px', height: '100px' }}
              >
                <Image
                  src={feature.icon}
                  alt=""
                  fill
                  style={{ objectFit: 'cover' }}
                  unoptimized
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
