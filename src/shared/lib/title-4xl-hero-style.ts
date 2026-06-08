import type { CSSProperties } from 'react';

/** Title/4XL — hero, онбординг, карточки профиля. Figma: Font-Family-Title, 24/32, 600, -0.4px. */
export const title4xlHeroStyle: CSSProperties = {
  color: 'var(--text-icon-black-inverse-a-100, #FFF)',
  fontFamily:
    'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
  fontSize: 'var(--Font-Size-24, 24px)',
  fontStyle: 'normal',
  fontWeight: 600,
  lineHeight: 'var(--Font-Line-Height-32, 32px)',
  letterSpacing: 'var(--Font-Letter-Spacing-Tight-2, -0.4px)',
};
