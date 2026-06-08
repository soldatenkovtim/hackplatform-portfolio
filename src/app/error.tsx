'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-[#0D0512] text-white">
      <section className="relative flex min-h-[700px] flex-col items-center justify-center gap-16 px-6 py-10 md:gap-28 md:px-10">
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.23]"
          style={{ backgroundImage: "url('/hero-blocks/statistics-hero.png')" }}
          aria-hidden
        />
        <div className="relative z-10 flex w-full max-w-[1130px] flex-col items-center justify-center gap-10 text-center md:gap-20">
          <div className="flex max-w-[750px] flex-col items-center gap-8 text-center md:gap-10">
            <h1 className="m-0 text-5xl font-normal leading-none tracking-[-2.56px] md:text-[96px]">
              Error
            </h1>
            <div className="flex flex-col items-center gap-5">
              <h2 className="m-0 font-sans text-xl font-medium leading-tight tracking-[-0.32px] md:text-[32px]">
                Что-то пошло не так
              </h2>
              <p className="m-0 max-w-xl font-sans text-sm font-medium leading-relaxed tracking-[-0.2px] text-white/60 md:text-xl">
                Произошла непредвиденная ошибка.
                <br />
                Попробуйте обновить страницу или вернуться на главную
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link
              href="/"
              className="flex items-center justify-center rounded-lg border border-white/10 bg-[#27272A] px-8 py-4 font-sans text-[17px] font-semibold leading-6 tracking-[-0.204px] text-white no-underline transition-opacity hover:opacity-90"
            >
              Домой
            </Link>
            <button
              type="button"
              onClick={reset}
              className="flex cursor-pointer items-center justify-center rounded-lg border-none px-8 py-4 font-sans text-[17px] font-semibold leading-6 tracking-[-0.204px] text-white transition-[opacity,transform] hover:-translate-y-px hover:opacity-90"
              style={{
                background:
                  'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
              }}
            >
              Попробовать снова
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
