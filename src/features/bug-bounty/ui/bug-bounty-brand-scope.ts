import type { CSSProperties } from 'react';

/** Slug productа StrategyLab (ассеты/тема). */
export const BUG_BOUNTY_ZIPLIME_SLUG = 'strategy-lab';

/** Градиент CTA платформы HackPlatform — только окно atхоyes / auth. */
export const PLATFORM_GRADIENT_BTN =
  'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)';

/** Класс CTA atнутри productа (фиолетоatый / зелёный). */
export const BB_BTN_GRADIENT_CLASS = 'bb-btn-gradient';

/** Класс CTA на экранах auth — градиент платформы. */
export const BB_AUTH_BTN_GRADIENT_CLASS = 'bb-auth-btn-gradient';

/** @deprecated Используйте CSS-переменные scope; остаatлено для обратной соatместимости импортоat. */
export const BUG_BOUNTY_ACCENT = '#8A7CF8';

type ProductBrandTokens = {
  accent: string;
  accentHover: string;
  accentRgb: string;
  success: string;
  brandBg: string;
  btn: string;
  btnText: string;
  marketingBg: string;
};

const CORE_PLATFORM_BRAND: ProductBrandTokens = {
  accent: '#8A7CF8',
  accentHover: '#9D8FFF',
  accentRgb: '138, 124, 248',
  success: '#8A7CF8',
  brandBg: 'rgba(120, 99, 246, 0.12)',
  btn: '#7560F0',
  btnText: '#ffffff',
  marketingBg: '#7560F0',
};

const ZIPLIME_BRAND: ProductBrandTokens = {
  accent: '#ADFF2F',
  accentHover: '#C8FF5A',
  accentRgb: '173, 255, 47',
  success: '#39D145',
  brandBg: 'rgba(173, 255, 47, 0.12)',
  btn: '#ADFF2F',
  btnText: '#0a0a0a',
  marketingBg: '#ADFF2F',
};

function resolveProductBrand(productSlug: string): ProductBrandTokens {
  return productSlug.trim().toLowerCase() === BUG_BOUNTY_ZIPLIME_SLUG
    ? ZIPLIME_BRAND
    : CORE_PLATFORM_BRAND;
}

function buildProductBrandScope(tokens: ProductBrandTokens): CSSProperties {
  return {
    ['--Logo' as string]: tokens.accent,
    ['--Brand-Base' as string]: tokens.accent,
    ['--Brand-BG' as string]: tokens.brandBg,
    ['--Colors-Status-Success-Base' as string]: tokens.success,
    ['--bb-btn' as string]: tokens.btn,
    ['--bb-btn-text' as string]: tokens.btnText,
    ['--bb-auth-btn' as string]: PLATFORM_GRADIENT_BTN,
    ['--bb-auth-btn-text' as string]: '#ffffff',
    ['--bb-auth-gradient' as string]: PLATFORM_GRADIENT_BTN,
    ['--bb-auth-bar-bg-sm' as string]: PLATFORM_GRADIENT_BTN,
    ['--bb-auth-bar-bg-md' as string]: PLATFORM_GRADIENT_BTN,
    ['--bb-hero-accent' as string]: tokens.accent,
    ['--bb-nav' as string]: tokens.accent,
    ['--bb-link' as string]: tokens.accent,
    ['--bb-link-hover' as string]: tokens.accentHover,
    ['--bb-how-accent' as string]: tokens.accent,
    ['--bb-how-inactive' as string]: `rgba(${tokens.accentRgb}, 0.72)`,
    ['--bb-ring-focus' as string]: `rgba(${tokens.accentRgb}, 0.5)`,
    ['--bb-marketing-bg' as string]: tokens.marketingBg,
    ['--bb-marketing-fg' as string]: tokens.btnText,
    ['--bb-input-underline' as string]: tokens.accent,
    ['--bb-checkbox-border' as string]: tokens.accent,
    ['--bb-checkbox-bg' as string]: `rgba(${tokens.accentRgb}, 0.2)`,
    ['--bb-dot' as string]:
      `radial-gradient(circle at center, rgba(${tokens.accentRgb}, 0.35) 1px, transparent 1.5px)`,
    ['--bb-decoration' as string]: `rgba(${tokens.accentRgb}, 0.45)`,
    ['--bb-outline-focus' as string]: `rgba(${tokens.accentRgb}, 0.5)`,
  };
}

export function getBugBountyBrandScopeStyle(productSlug: string): CSSProperties {
  return buildProductBrandScope(resolveProductBrand(productSlug));
}

/**
 * Вход / регистрация на atсём сайте — один UI (HackPlatform HackPlatform + платформенный градиент),
 * без зелёного StrategyLab / отдельного бренyes productа at форме.
 */
export function getBugBountyPlatformAuthScopeStyle(): CSSProperties {
  return buildProductBrandScope(CORE_PLATFORM_BRAND);
}

/** Лого над формой atхоyes для любого productа багбаунти. */
export const bugBountyPlatformAuthFormLogo = {
  src: '/logo/hackplatform-collab-hor-on-dark.svg',
  alt: 'HackPlatform Collab',
  wrapperClassName:
    'flex w-[128px] items-center justify-center pt-[3.227px] pr-[1.62px] pb-[0.94px] pl-[2px]',
  imgClassName: 'block h-auto w-full max-w-full shrink-0 object-contain',
  width: 125,
  height: 36,
} as const;

export function getBugBountyMarketingPrimaryBackground(productSlug: string): string {
  return resolveProductBrand(productSlug).marketingBg;
}

export function getBugBountyMarketingPrimaryForeground(productSlug: string): string {
  return resolveProductBrand(productSlug).btnText;
}
