import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import {
  loadCompetitions,
  loadParticipants,
  normalizeCompetitionUserKey,
  participantEmailsInclude,
} from '@/shared/lib/competition-storage'
import { resolveCompetitionStorageId } from '@/entities/competition/lib/competition-slug'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await getSession()
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Необходима авторизация' }, { status: 401 })
  }

  const userEmail = normalizeCompetitionUserKey(session.user.email)
  const competitions = loadCompetitions()
  const competitionId = resolveCompetitionStorageId(competitions, params.id) || params.id

  const credential = await prisma.competitionCredential.findFirst({
    where: { competitionId, assignedTo: userEmail },
    select: {
      apiKey: true,
      login: true,
      password: true,
      assignedAt: true,
    },
  })

  if (!credential) {
    const participants = loadParticipants()
    const competitionParticipants = participants[competitionId] || []
    const isParticipating = participantEmailsInclude(competitionParticipants, userEmail)

    if (isParticipating) {
      const freeCredential = await prisma.competitionCredential.findFirst({
        where: { competitionId, assignedTo: null },
        orderBy: { createdAt: 'asc' },
      })

      if (freeCredential) {
        const assigned = await prisma.competitionCredential.update({
          where: { id: freeCredential.id },
          data: { assignedTo: userEmail, assignedAt: new Date() },
          select: {
            apiKey: true,
            login: true,
            password: true,
            assignedAt: true,
          },
        })

        return NextResponse.json({
          credential: assigned,
          status: 'assigned',
        })
      }
    }

    const competition = competitions.find((c) => c.id === competitionId)
    const shouldQueueWhenNoCredentials = Boolean(competition?.competitionType)

    if (isParticipating && shouldQueueWhenNoCredentials) {
      await prisma.competitionCredentialWaitlist.upsert({
        where: { competitionId_userEmail: { competitionId, userEmail } },
        create: { competitionId, userEmail },
        update: {},
      })

      return NextResponse.json({
        credential: null,
        status: 'pending',
      })
    }

    const onWaitlist = await prisma.competitionCredentialWaitlist.findFirst({
      where: { competitionId, userEmail },
    })

    return NextResponse.json({
      credential: null,
      status: onWaitlist ? 'pending' : 'none',
    })
  }

  return NextResponse.json({
    credential,
    status: 'assigned',
  })
}
