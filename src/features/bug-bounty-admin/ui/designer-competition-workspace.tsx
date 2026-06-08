'use client'

import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ExternalLink, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/shared/ui/button'
import type { Competition } from '@/entities/competition/types'
import type { CompetitionImageSlot } from '@/entities/competition/lib/competition-image-specs'
import {
  buildCompetitionPlacementsPreviewUrl,
  buildCompetitionPreviewUrl,
} from '@/shared/lib/competition-preview'
import { CompetitionForm } from '@/widgets/admin/competition-form'

type Props = {
  competition: Competition
}

/**
 * Полноэкранная рабочая область дизайнера.
 */
export function DesignerCompetitionWorkspace({ competition: initial }: Props) {
  const router = useRouter()
  const [live, setLive] = useState<Competition>(initial)
  const [previewUrls, setPreviewUrls] = useState<{
    placements: string
    page: string
  } | null>(null)

  const onLiveChange = useCallback((next: Competition) => {
    setLive(next)
  }, [])

  const scrollToSlot = useCallback((slot: CompetitionImageSlot) => {
    requestAnimationFrame(() => {
      document.getElementById(`placement-mockup-${slot}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      })
    })
  }, [])

  return (
    <div className="mx-auto max-w-[1600px] space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mb-2 text-zinc-400 -ml-2"
            onClick={() => router.push('/admin/bug-bounty/design')}
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to list
          </Button>
          <h1 className="text-xl font-semibold text-zinc-100">{live.title || 'Mockups'}</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Each image block includes an embedded preview of how it looks on the site.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {previewUrls ? (
            <>
              <Button type="button" size="sm" variant="outline" className="border-zinc-600" asChild>
                <a href={previewUrls.placements} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-1 h-3.5 w-3.5" />
                  All mockups
                </a>
              </Button>
              <Button type="button" size="sm" variant="outline" className="border-zinc-600" asChild>
                <a href={previewUrls.page} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-1 h-3.5 w-3.5" />
                  Competition page
                </a>
              </Button>
            </>
          ) : (
            <p className="text-xs text-zinc-500 max-w-[220px]">
              After &quot;Preview&quot;, links to the full page will open in a new tab.
            </p>
          )}
        </div>
      </div>

      <div className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 md:p-6">
        <CompetitionForm
          key={initial.id}
          competition={initial}
          variant="dark"
          apiMode="bug-bounty"
          formVariant="designer"
          onDesignerLiveChange={onLiveChange}
          onDesignerCropSlotFocus={scrollToSlot}
          onDesignerPreviewSaved={(saved) => {
            setLive(saved)
            if (saved.previewToken) {
              setPreviewUrls({
                placements: buildCompetitionPlacementsPreviewUrl(saved),
                page: buildCompetitionPreviewUrl(saved),
              })
            }
          }}
          onSuccess={() => {
            toast.success('Submitted to admin')
            router.push('/admin/bug-bounty/design')
          }}
        />
      </div>
    </div>
  )
}
