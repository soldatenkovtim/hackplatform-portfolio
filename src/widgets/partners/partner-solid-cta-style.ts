import type { CSSProperties } from 'react'

/** Сплошная тёмная CTA — одна форма для «Стать партнером», «Предложить идею» и т.п. */
export const partnerSolidCtaStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  padding: '16px 36px',
  background: '#1c1c1e',
  borderRadius: '14px',
  border: 'none',
  color: '#fff',
  fontFamily: "'Inter', sans-serif",
  fontSize: '17px',
  fontWeight: 600,
  lineHeight: '24px',
  letterSpacing: '-0.17px',
  textDecoration: 'none',
  cursor: 'pointer',
  boxSizing: 'border-box',
}
