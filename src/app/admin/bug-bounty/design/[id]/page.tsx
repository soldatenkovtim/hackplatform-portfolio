'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import type { Competition } from '@/entities/competition/types'
import { DesignerCompetitionWorkspace } from '@/features/bug-bounty-admin/ui/designer-competition-workspace'

const fetchOpts: RequestInit = { credentials: 'include' }

export default function DesignerCompetitionPage() {
  const params = useParams()
  const router = useRouter()
  const rawId = params?.id
  const id = (Array.isArray(rawId) ? rawId[0] : rawId) ?? ''

  const [competition, setCompetition] = useState<Competition | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    void (async () => {
      try {
        const sessionRes = await fetch('/api/bug-bounty/admin/session', fetchOpts)
        const session = (await sessionRes.json()) as { ok?: boolean; scope?: { kind: string } }
        if (!session.ok || (session.scope?.kind !== 'designer' && session.scope?.kind !== 'root')) {
          router.replace('/admin/bug-bounty/login')
          return
        }

        const listRes = await fetch('/api/bug-bounty/admin/competitions/designer', fetchOpts)
        if (!listRes.ok) {
          setError('Нет доступа к заданию')
          return
        }
        const list = (await listRes.json()) as Competition[]
        const found = list.find((c) => c.id === id)
        if (!found) {
          setError('Competition not found or уже передано админу')
          return
        }
        setCompetition(found)
      } catch {
        setError('Loading error')
      }
    })()
  }, [id, router])

  if (error) {
    return (
      <div className="min-h-[100dvh] bg-zinc-950 px-4 py-12 text-center text-zinc-400">
        <p>{error}</p>
        <button
          type="button"
          className="mt-4 text-violet-300 underline"
          onClick={() => router.push('/admin/bug-bounty/design')}
        >
          Back
        </button>
      </div>
    )
  }

  if (!competition) {
    return (
      <div className="min-h-[100dvh] bg-zinc-950 flex items-center justify-center text-zinc-500 text-sm">
        Loading…
      </div>
    )
  }

  return (
    <div className="min-h-[100dvh] bg-zinc-950 px-4 py-6 text-zinc-100 md:px-8">
      <DesignerCompetitionWorkspace competition={competition} />
    </div>
  )
}
