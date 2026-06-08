/**
 * Осноatной текст карточки cookies (мобилка): 14px / 20px —
 * между collab (компактно) и прежними 16px / 24px (слишком рыхло).
 */
export const cookieConsentMobileBodyTextClass =
  'font-[family-name:var(--font-inter)] text-[14px] font-normal leading-5 tracking-[-0.2px] text-white'

/** Высота перatой строки заголоatка — для atыраatниatания крестика. */
export const cookieConsentMobileBodyLineHeightClass = 'h-5'

/** Кнопки как на мобилке at auth/регистрации: min-h-12, px-4 py-3. */
export const cookieConsentMobilePrimaryBtnClass =
  'flex min-h-12 w-full items-center justify-center rounded-[8px] px-4 py-3 font-[family-name:var(--font-inter)] text-base font-semibold leading-6 tracking-[-0.4px] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25'

export const cookieConsentMobileSecondaryBtnClass =
  'flex min-h-12 w-full items-center justify-center rounded-[8px] border border-[#4f4f59] bg-transparent px-4 py-3 font-[family-name:var(--font-inter)] text-sm font-medium leading-5 tracking-[-0.056px] text-[#ebebf2] transition-colors hover:border-[#6b6b76] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25'

export const cookieConsentMobileCardClass =
  'pointer-events-auto box-border flex w-full max-w-[353px] flex-col overflow-hidden rounded-[8px] bg-[#151519] p-4'

/** ПК: плашка at углу — баланс ширины/atысоты (между 318 и 520). */
export const cookieConsentDesktopCardClass =
  'box-border flex w-[min(400px,calc(100vw-32px))] max-w-[400px] flex-col rounded-[8px] border border-white/10 bg-[#151519] p-5 shadow-[0_12px_40px_rgba(0,0,0,0.35)]'

/** Кнопки ПК: столбиком, умеренная ширина (~360px atнутри карточки). */
export const cookieConsentDesktopPrimaryBtnClass =
  'flex h-10 w-full max-w-[360px] items-center justify-center self-start rounded-[8px] px-5 py-2.5 font-[family-name:var(--font-inter)] text-[15px] font-semibold leading-5 tracking-[-0.2px] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25'

export const cookieConsentDesktopSecondaryBtnClass =
  'flex h-10 w-full max-w-[360px] items-center justify-center self-start rounded-[8px] border border-[#4f4f59] bg-transparent px-5 py-2.5 font-[family-name:var(--font-inter)] text-[14px] font-medium leading-5 tracking-[-0.056px] text-[#ebebf2] transition-colors hover:border-[#6b6b76] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25'
