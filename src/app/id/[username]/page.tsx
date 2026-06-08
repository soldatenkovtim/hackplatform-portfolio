'use client'

import { useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'

export default function UserPublicProfilePage() {
  const router = useRouter()
  const params = useParams()
  const raw = params?.username
  const username = (Array.isArray(raw) ? raw[0] : raw) ?? ''

  useEffect(() => {
    if (username) {
      router.replace(`/profile?username=${encodeURIComponent(username)}`)
    }
  }, [username, router])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#CCFF00]"></div>
    </div>
  )
}
