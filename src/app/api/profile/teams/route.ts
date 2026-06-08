import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { Competition } from '@/entities/competition/types'
import fs from 'fs'
import path from 'path'
import { dataPath } from '@/shared/lib/runtime-data-dir'

const COMPETITIONS_FILE = dataPath('competitions.json')
const PARTICIPANTS_FILE = dataPath('competition-participants.json')
const TEAMS_FILE = dataPath('competition-teams.json')
const PROFILES_FILE = dataPath('profiles.json')

const isFsAvailable = typeof fs !== 'undefined' && typeof fs.existsSync === 'function'

export type TeamRole = 'leader' | 'editor' | 'developer' | 'mentor'
export type TeamMemberStatus = 'online' | 'meeting' | 'offline'

export interface TeamMember {
  id: string
  name: string
  email: string
  avatar?: string | null
  role: TeamRole
  status: TeamMemberStatus
  lastActivity: string
  joinedAt: string
}

export interface CompetitionTeam {
  competitionId: string
  competitionTitle: string
  members: TeamMember[]
  invitations: TeamInvitation[]
}

export interface TeamInvitation {
  id: string
  email: string
  role: TeamRole
  invitedAt: string
  status: 'pending' | 'accepted' | 'declined'
}

interface TeamsData {
  teams: Record<string, CompetitionTeam>
}

let inMemoryTeams: TeamsData | null = null

function loadTeams(): TeamsData {
  if (!isFsAvailable) {
    if (!inMemoryTeams) {
      inMemoryTeams = { teams: {} }
    }
    return inMemoryTeams
  }

  try {
    if (fs.existsSync(TEAMS_FILE)) {
      const fileContent = fs.readFileSync(TEAMS_FILE, 'utf-8')
      return JSON.parse(fileContent)
    }
  } catch (error) {
    console.error('Error loading teams:', error)
  }
  
  return { teams: {} }
}

function saveTeams(data: TeamsData) {
  if (!isFsAvailable) {
    inMemoryTeams = data
    return
  }

  try {
    const dir = path.dirname(TEAMS_FILE)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(TEAMS_FILE, JSON.stringify(data, null, 2))
  } catch (error) {
    console.error('Error saving teams:', error)
  }
}

function loadCompetitions(): Competition[] {
  if (!isFsAvailable) return []

  try {
    if (fs.existsSync(COMPETITIONS_FILE)) {
      const fileContent = fs.readFileSync(COMPETITIONS_FILE, 'utf-8')
      return JSON.parse(fileContent)
    }
  } catch (error) {
    console.error('Error loading competitions:', error)
  }
  
  return []
}

function loadParticipants(): Record<string, string[]> {
  if (!isFsAvailable) return {}

  try {
    if (fs.existsSync(PARTICIPANTS_FILE)) {
      const fileContent = fs.readFileSync(PARTICIPANTS_FILE, 'utf-8')
      return JSON.parse(fileContent)
    }
  } catch (error) {
    console.error('Error loading participants:', error)
  }
  
  return {}
}

function loadProfiles(): Record<string, any> {
  if (!isFsAvailable) return {}

  try {
    if (fs.existsSync(PROFILES_FILE)) {
      const fileContent = fs.readFileSync(PROFILES_FILE, 'utf-8')
      const data = JSON.parse(fileContent)
      return data.users || {}
    }
  } catch (error) {
    console.error('Error loading profiles:', error)
  }
  
  return {}
}

function getUserStatus(lastSeenAt?: string): TeamMemberStatus {
  if (!lastSeenAt) return 'offline'
  
  const lastSeen = new Date(lastSeenAt)
  const now = new Date()
  const diffMinutes = (now.getTime() - lastSeen.getTime()) / (1000 * 60)
  
  if (diffMinutes < 5) return 'online'
  if (diffMinutes < 30) return 'meeting'
  return 'offline'
}

function formatLastActivity(lastSeenAt?: string): string {
  if (!lastSeenAt) return 'Неизвестно'
  
  const lastSeen = new Date(lastSeenAt)
  const now = new Date()
  const diffMinutes = Math.floor((now.getTime() - lastSeen.getTime()) / (1000 * 60))
  
  if (diffMinutes < 1) return 'Сейчас'
  if (diffMinutes < 60) return `${diffMinutes}м назад`
  
  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return `${diffHours}ч назад`
  
  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays}д назад`
}

export async function GET(request: Request) {
  try {
    const session = await getSession()
    const { searchParams } = new URL(request.url)
    const targetUserId = searchParams.get('userId')
    
    // Если запрашиваем данные другого пользователя - не требуем авторизации
    if (!targetUserId && !session?.user) {
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 }
      )
    }

    const userId = targetUserId || (session?.user as any)?.id || session?.user?.email || ''
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Не удалось определить пользователя' },
        { status: 400 }
      )
    }

    const competitions = loadCompetitions()
    const participants = loadParticipants()
    const profiles = loadProfiles()
    const teamsData = loadTeams()

    const userCompetitionIds: string[] = []
    for (const [competitionId, participantList] of Object.entries(participants)) {
      if (participantList.includes(userId)) {
        userCompetitionIds.push(competitionId)
      }
    }

    const userTeams: CompetitionTeam[] = []

    for (const competitionId of userCompetitionIds) {
      const competition = competitions.find(c => c.id === competitionId)
      if (!competition) continue

      const competitionParticipants = participants[competitionId] || []
      
      let existingTeam = teamsData.teams[competitionId]
      
      if (!existingTeam) {
        existingTeam = {
          competitionId,
          competitionTitle: competition.title,
          members: [],
          invitations: [],
        }
      }

      const members: TeamMember[] = []
      
      for (const participantId of competitionParticipants) {
        const profile = profiles[participantId]
        
        const existingMember = existingTeam.members.find(m => m.id === participantId)
        const role: TeamRole = existingMember?.role || (participantId === competitionParticipants[0] ? 'leader' : 'developer')
        
        members.push({
          id: participantId,
          name: profile?.name || 'Участник',
          email: profile?.email || `${participantId}@example.com`,
          avatar: profile?.avatar || null,
          role,
          status: getUserStatus(profile?.lastSeenAt),
          lastActivity: formatLastActivity(profile?.lastSeenAt),
          joinedAt: existingMember?.joinedAt || new Date().toISOString(),
        })
      }

      userTeams.push({
        competitionId,
        competitionTitle: competition.title,
        members,
        invitations: existingTeam.invitations || [],
      })
    }

    return NextResponse.json(userTeams)
  } catch (error) {
    console.error('Error fetching user teams:', error)
    return NextResponse.json(
      { error: 'Error при загрузке команд' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { competitionId, email, role } = body

    if (!competitionId || !email || !role) {
      return NextResponse.json(
        { error: 'Не указаны обязательные поля' },
        { status: 400 }
      )
    }

    const teamsData = loadTeams()
    
    if (!teamsData.teams[competitionId]) {
      const competitions = loadCompetitions()
      const competition = competitions.find(c => c.id === competitionId)
      
      teamsData.teams[competitionId] = {
        competitionId,
        competitionTitle: competition?.title || 'Соревнование',
        members: [],
        invitations: [],
      }
    }

    const invitation: TeamInvitation = {
      id: `inv-${Date.now()}`,
      email,
      role,
      invitedAt: new Date().toISOString(),
      status: 'pending',
    }

    teamsData.teams[competitionId].invitations.push(invitation)
    saveTeams(teamsData)

    return NextResponse.json({ success: true, invitation })
  } catch (error) {
    console.error('Error creating invitation:', error)
    return NextResponse.json(
      { error: 'Error при создании приглашения' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { competitionId, memberId, role } = body

    if (!competitionId || !memberId || !role) {
      return NextResponse.json(
        { error: 'Не указаны обязательные поля' },
        { status: 400 }
      )
    }

    const teamsData = loadTeams()
    
    if (!teamsData.teams[competitionId]) {
      return NextResponse.json(
        { error: 'Команда не найдена' },
        { status: 404 }
      )
    }

    const memberIndex = teamsData.teams[competitionId].members.findIndex(m => m.id === memberId)
    if (memberIndex !== -1) {
      teamsData.teams[competitionId].members[memberIndex].role = role
    } else {
      teamsData.teams[competitionId].members.push({
        id: memberId,
        name: '',
        email: '',
        role,
        status: 'offline',
        lastActivity: 'Неизвестно',
        joinedAt: new Date().toISOString(),
      })
    }

    saveTeams(teamsData)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating team member:', error)
    return NextResponse.json(
      { error: 'Error при обновлении участника' },
      { status: 500 }
    )
  }
}
