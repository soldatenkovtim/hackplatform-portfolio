'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function BlogPostPage() {
  const router = useRouter()

  // Временно скрыто для MVP - редирект на главную
  useEffect(() => {
    router.replace('/')
  }, [router])

  // Возвращаем пустой контент, так как произойдет редирект
  return null
}
