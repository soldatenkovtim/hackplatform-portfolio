import { Vacancy } from '@/entities/competition/types'
import { mockCompetitions } from '@/entities/competition/data'
import { getAllPartners } from '@/entities/partner/data'

export interface VacancyWithSource {
  vacancy: Vacancy
  source: 'competition' | 'partner'
  sourceId: string
  sourceName: string
  sourceImageUrl?: string
}

// Load competitions on server and client
function loadCompetitions() {
  // Check whether we are on the server
  const isServer = typeof window === 'undefined'
  
  // On the client, always use mock data
  if (!isServer) {
    return mockCompetitions
  }

  // On the server, try loading from file
  let fs: any
  let path: any
  
  try {
    // Use dynamic require only on the server
    fs = require('fs')
    path = require('path')
  } catch (error) {
    // If require fails, fall back to mock data
    return mockCompetitions
  }

  try {
    // Production data lives on persistent storage next to the SQLite database;
    // otherwise competitions are lost on every Coolify redeploy. Mirrors
    // src/shared/lib/runtime-data-dir.ts (inlined because this module loads on the client too).
    const resolveDataDir = (): string => {
      const explicit = process.env.APP_DATA_DIR?.trim()
      if (explicit) return path.isAbsolute(explicit) ? explicit : path.join(process.cwd(), explicit)
      const dbUrl = process.env.DATABASE_URL?.trim()
      if (dbUrl && dbUrl.startsWith('file:')) {
        const filePart = dbUrl.slice('file:'.length)
        if (filePart && path.isAbsolute(filePart)) return path.join(path.dirname(filePart), 'app-data')
      }
      return path.join(process.cwd(), '.data')
    }
    const DATA_FILE = path.join(resolveDataDir(), 'competitions.json')
    
    if (fs && fs.existsSync && fs.existsSync(DATA_FILE)) {
      const fileContent = fs.readFileSync(DATA_FILE, 'utf-8')
      const competitions = JSON.parse(fileContent)
      if (Array.isArray(competitions) && competitions.length > 0) {
        return competitions
      }
    }
  } catch (error) {
    // Ignore errors and use mock data
    console.error('Error loading competitions from file:', error)
  }

  // Fallback to mock data
  return mockCompetitions
}

/**
 * Get a vacancy by ID from competitions or partners.
 * Works on the server (in API routes).
 */
export function getVacancyById(id: string): VacancyWithSource | undefined {
  // Search competitions
  const competitions = loadCompetitions()

  for (const competition of competitions) {
    if (competition?.vacancies) {
      const vacancy = competition.vacancies.find((v: Vacancy) => v.id === id)
      if (vacancy) {
        return {
          vacancy,
          source: 'competition',
          sourceId: competition.id,
          sourceName: competition.organizer,
          sourceImageUrl: competition.imageUrl,
        }
      }
    }
  }

  // Search partners
  const partners = getAllPartners()

  for (const partner of partners) {
    if (partner?.vacancies) {
      const vacancy = partner.vacancies.find((v: Vacancy) => v.id === id)
      if (vacancy) {
        return {
          vacancy,
          source: 'partner',
          sourceId: partner.id,
          sourceName: partner.name,
          sourceImageUrl: partner.logo,
        }
      }
    }
  }

  return undefined
}

/**
 * Get all vacancies from competitions and partners.
 * Works on the server (in API routes).
 */
export function getAllVacancies(): VacancyWithSource[] {
  const result: VacancyWithSource[] = []

  // Collect from competitions
  const competitions = loadCompetitions()

  for (const competition of competitions) {
    if (competition?.vacancies) {
      for (const vacancy of competition.vacancies) {
        result.push({
          vacancy,
          source: 'competition',
          sourceId: competition.id,
          sourceName: competition.organizer,
          sourceImageUrl: competition.imageUrl,
        })
      }
    }
  }

  // Collect from partners
  const partners = getAllPartners()

  for (const partner of partners) {
    if (partner?.vacancies) {
      for (const vacancy of partner.vacancies) {
        result.push({
          vacancy,
          source: 'partner',
          sourceId: partner.id,
          sourceName: partner.name,
          sourceImageUrl: partner.logo,
        })
      }
    }
  }

  return result
}

/**
 * Get the partner or competition a vacancy belongs to.
 * Convenience helper for the client side.
 */
export function getVacancySource(vacancyId: string): { type: 'partner' | 'competition', id: string, name: string } | null {
  const vacancyWithSource = getVacancyById(vacancyId)
  if (!vacancyWithSource) {
    return null
  }
  
  return {
    type: vacancyWithSource.source,
    id: vacancyWithSource.sourceId,
    name: vacancyWithSource.sourceName
  }
}
