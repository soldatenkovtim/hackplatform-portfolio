'use client'

import { useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'

export default function UserProfileRedirectPage() {
  const router = useRouter()
  const params = useParams()
  const raw = params?.username
  const username = (Array.isArray(raw) ? raw[0] : raw) ?? ''

  // Редирект на единую страницу профиля с query параметром
  useEffect(() => {
    if (username) {
      router.replace(`/profile?username=${encodeURIComponent(username)}`)
    }
  }, [username, router])

  return null
}
