import type { ReactNode } from 'react'

/** Figma Workspace node 3050:8128 — горизонтальный ellipse glow за активностью в профиле */
export const PROFILE_MOBILE_ACTIVITY_GLOW = '/competitions/profile-mobile-activity-glow.svg'

/**
 * Фоновое свечение за карточкой активности в профиле. Только mobile (`md:hidden`).
 * Оборачивай каждый блок «карточка + опциональные поля под ней (credentials и т.п.)».
 */
export function ProfileMobileActivityGlow({ children }: { children: ReactNode }) {
  return (
    <div className="md:hidden relative w-full py-[30px]">
      <div
        aria-hidden
        className="pointer-events-none absolute left-[calc(50%+20px)] top-[calc(50%+28.5px)] h-[243px] w-[594px] -translate-x-1/2 -translate-y-1/2"
      >
        <div className="absolute inset-[-65.84%_-26.94%]">
          <img
            src={PROFILE_MOBILE_ACTIVITY_GLOW}
            alt=""
            className="block h-full w-full max-w-none"
            decoding="async"
          />
        </div>
      </div>
      <div className="relative z-[1] mx-auto flex w-full max-w-[336px] flex-col items-center">
        {children}
      </div>
    </div>
  )
}
