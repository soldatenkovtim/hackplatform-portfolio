'use client'

import { useEffect, useState } from 'react'

/** 10-балльная шкала на ПК, 5-балльная на мобилке. */
export function useRatingStarScale(): 5 | 10 {
  const [scale, setScale] = useState<5 | 10>(10)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const update = () => setScale(mq.matches ? 5 : 10)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  return scale
}

export function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  return isMobile
}
