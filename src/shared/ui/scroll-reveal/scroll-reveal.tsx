'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'none'

interface ScrollRevealProps {
  children: ReactNode
  /** Направление, откуда «выезжает» блок. По умолчанию снизу вверх. */
  direction?: RevealDirection
  /** Смещение в пикселях для стартовой позиции. */
  distance?: number
  /** Длительность анимации в миллисекундах. */
  duration?: number
  /** Задержка перед стартом в миллисекундах (удобно для каскада секций). */
  delay?: number
  /** Доля блока, которая должна попасть в экран до запуска (0–1). */
  threshold?: number
  /** Проигрывать анимацию только один раз. */
  once?: boolean
  className?: string
  style?: CSSProperties
}

const OFFSETS: Record<RevealDirection, (d: number) => string> = {
  up: (d) => `translate3d(0, ${d}px, 0)`,
  down: (d) => `translate3d(0, -${d}px, 0)`,
  left: (d) => `translate3d(${d}px, 0, 0)`,
  right: (d) => `translate3d(-${d}px, 0, 0)`,
  none: () => 'none',
}

export function ScrollReveal({
  children,
  direction = 'up',
  distance = 28,
  duration = 700,
  delay = 0,
  threshold = 0.15,
  once = true,
  className,
  style,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReduceMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const node = ref.current
    if (!node) return

    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true)
            if (once) observer.unobserve(entry.target)
          } else if (!once) {
            setVisible(false)
          }
        })
      },
      { threshold, rootMargin: '0px 0px -10% 0px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [once, threshold, reduceMotion])

  const hidden = !visible && !reduceMotion

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: hidden ? 0 : 1,
        transform: hidden ? OFFSETS[direction](distance) : 'none',
        transition: reduceMotion
          ? undefined
          : `opacity ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
        willChange: hidden ? 'opacity, transform' : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  )
}
