import { NextRequest, NextResponse } from 'next/server'
import { requireRootAdmin } from '@/lib/require-root-admin'
import { prisma } from '@/lib/prisma'
import { parseUserJsonField } from '@/lib/user-db-serialize'

export const dynamic = 'force-dynamic'

type CollaborationAlgo = {
  tradingExperience?: string
  algoExperience?: string
  fileName?: string
  link?: string
  markets?: string
  strategy?: string
  automationMode?: string
  holdingPeriod?: string
  edge?: string
  riskLevel?: string
  maxDrawdown?: string
  riskManagement?: string
  researchProcess?: string
  apiExperience?: string
  submittedAt?: string
}

type CollaborationManual = {
  tradingExperience?: string
  competitionsExperience?: string
  fileName?: string
  link?: string
  markets?: string
  strategy?: string
  holdingPeriod?: string
  edge?: string
  riskLevel?: string
  maxDrawdown?: string
  riskManagement?: string
  dataSources?: string
  infoSystems?: string
  submittedAt?: string
}

type CollaborationStartup = {
  projectName?: string
  idea?: string
  problemSolution?: string
  projectStage?: string
  hasDemand?: string
  teamSize?: string
  synergy?: string
  fileName?: string
  link?: string
  submittedAt?: string
}

type CollaborationExpert = {
  about?: string
  expertiseAreas?: string
  experienceYears?: string
  directions?: string
  formats?: string[]
  competencies?: string
  resources?: string
  profileLink?: string
  fileName?: string
  attachmentLink?: string
  submittedAt?: string
}

type CollaborationPartner = {
  orgName?: string
  orgType?: string
  hasFintechProducts?: string
  fintechProjects?: string
  cases?: string
  partnershipFormat?: string
  teamContact?: string
  resources?: string
  fileName?: string
  attachmentLink?: string
  submittedAt?: string
}

type CollaborationScout = {
  workFormat?: string
  collaborations?: string
  successCases?: string
  audience?: string
  interestFormat?: string
  submittedAt?: string
}

type CollaborationProfile = {
  descriptor?: string
  algo?: CollaborationAlgo
  manual?: CollaborationManual
  startup?: CollaborationStartup
  expert?: CollaborationExpert
  partner?: CollaborationPartner
  scout?: CollaborationScout
}

export async function GET(request: NextRequest) {
  const denied = await requireRootAdmin(request)
  if (denied) return denied

  try {
    const { searchParams } = new URL(request.url)
    const limit = Math.min(
      Math.max(parseInt(searchParams.get('limit') ?? '2000', 10) || 2000, 1),
      5000,
    )

    const users = await prisma.user.findMany({
      where: { collaborationProfile: { not: null } },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        createdAt: true,
        collaborationProfile: true,
      },
      take: limit,
    })

    const applications = users
      .map((u) => {
        const profile = parseUserJsonField<CollaborationProfile>(u.collaborationProfile)
        const algo = profile?.algo
        const manual = profile?.manual
        const startup = profile?.startup
        const expert = profile?.expert
        const partner = profile?.partner
        const scout = profile?.scout
        return {
          id: u.id,
          name: u.name,
          username: u.username,
          email: u.email,
          phone: u.phone,
          createdAt: u.createdAt.toISOString(),
          descriptor: profile?.descriptor ?? null,
          submittedAt:
            algo?.submittedAt ??
            manual?.submittedAt ??
            startup?.submittedAt ??
            expert?.submittedAt ??
            partner?.submittedAt ??
            scout?.submittedAt ??
            null,
          algo: algo ?? null,
          manual: manual ?? null,
          startup: startup ?? null,
          expert: expert ?? null,
          partner: partner ?? null,
          scout: scout ?? null,
        }
      })
      // В админке показываем только отправленные анкеты (есть submittedAt).
      .filter((a) => Boolean(a.submittedAt))
      .sort((a, b) => (b.submittedAt ?? '').localeCompare(a.submittedAt ?? ''))

    return NextResponse.json({ applications })
  } catch (error) {
    console.error('admin collaboration-applications GET:', error)
    return NextResponse.json(
      { error: 'Не удалось загрузить анкеты' },
      { status: 500 },
    )
  }
}
