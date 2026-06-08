export const categoryBadgeStyles = {
  purple: {
    background: 'rgba(214, 147, 252, 0.1)',
    color: '#d693fc',
  },
  blue: {
    background: 'rgba(147, 196, 252, 0.1)',
    color: '#93c4fc',
  },
  yellow: {
    background: 'rgba(255, 234, 148, 0.1)',
    color: '#ffea94',
  },
  green: {
    background: 'rgba(147, 252, 222, 0.1)',
    color: '#93fcde',
  },
} as const

export type CategoryVariant = keyof typeof categoryBadgeStyles
