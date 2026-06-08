'use client'

import { useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'

export default function DatasetPage() {
  const router = useRouter()
  const params = useParams()
  const datasetId = params?.id as string | undefined
  
  useEffect(() => {
    if (datasetId) {
      router.replace(`/tools/${datasetId}`)
    } else {
      router.replace('/tools')
    }
  }, [router, datasetId])
  
  return null
}
