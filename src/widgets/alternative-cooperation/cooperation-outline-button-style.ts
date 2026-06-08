import type { CSSProperties } from 'react'

/** Outline S — Figma button small (block-5 cards) */
export const cooperationOutlineButtonStyle: CSSProperties = {
  display: 'flex',
  padding: 'var(--spacing-buttonS-padding, 10px) var(--spacing-s, 12px)',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 'var(--spacing-micro, 2px)',
  borderRadius: 'var(--radius-buttonS, 8px)',
  border: '1px solid #4F4F59',
  background: 'transparent',
  color: '#EBEBF2',
  fontFamily: "'Inter', sans-serif",
  fontSize: '14px',
  fontWeight: 500,
  lineHeight: '20px',
  letterSpacing: '-0.056px',
  textDecoration: 'none',
  boxSizing: 'border-box',
  cursor: 'pointer',
  flexShrink: 0,
  transition: 'opacity 0.2s ease',
}

/** Список в карточке «Трейдеры» — Tailwind preflight сбрасывает list-style */
export const cooperationBulletsListStyle: CSSProperties = {
  margin: 0,
  paddingLeft: 21,
  listStyleType: 'disc',
  listStylePosition: 'outside',
  color: 'var(--text-base-secondary, rgba(255, 255, 255, 0.72))',
  fontFamily: 'Inter, sans-serif',
  fontSize: '14px',
  fontStyle: 'normal',
  fontWeight: 400,
  lineHeight: '20px',
  letterSpacing: '-0.14px',
}

export const cooperationBulletsListItemStyle: CSSProperties = {
  marginBottom: 14,
  display: 'list-item',
}
