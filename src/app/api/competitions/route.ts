import { NextRequest, NextResponse } from 'next/server'
import { Competition } from '@/entities/competition/types'
import { isCompetitionVisible } from '@/entities/competition/lib/competition-dates'
import { findCompetitionBySlugOrId } from '@/entities/competition/lib/competition-slug'
import { manualAlgoTradingSeed } from '@/entities/competition/model/manual-algo-trading'
import { createLegacyAlgoChallenge } from '@/entities/competition/model/algo-trading-challenge'
import {
  canAccessCompetitionPreview,
  isPublicCompetitionListing,
} from '@/shared/lib/competition-preview'
import { ensureManualAlgoInStorage } from '@/shared/lib/competition-storage'
import { dataPath } from '@/shared/lib/runtime-data-dir'
import fs from 'fs'
import path from 'path'

const DATA_FILE = dataPath('competitions.json')
const PREVIEW_COMPETITION_ID_COOKIE = 'competition_preview_id'
const PREVIEW_COMPETITION_TOKEN_COOKIE = 'competition_preview_token'

// Check fs availability
const isFsAvailable = typeof fs !== 'undefined' && typeof fs.existsSync === 'function'

// Seed data when competitions.json is missing
const initialCompetitions: Competition[] = [
  manualAlgoTradingSeed,
  createLegacyAlgoChallenge('1'),
  createLegacyAlgoChallenge('1-algo'),
]

// Create data directory when missing
if (isFsAvailable) {
  const dataDir = path.dirname(DATA_FILE)
  if (!fs.existsSync(dataDir)) {
    try {
      fs.mkdirSync(dataDir, { recursive: true })
    } catch (error) {
      console.warn('Could not create data directory:', error)
    }
  }
}

// In-memory fallback
let inMemoryCompetitions: Competition[] | null = null

// Initialize seed file when competitions.json is missing
function initializeCompetitionsFile(): void {
  if (!isFsAvailable) return

  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(initialCompetitions, null, 2), 'utf-8')
      console.log('Initialized competitions.json with seed data')
    }
  } catch (error) {
    console.error('Error initializing competitions file:', error)
  }
}

function loadCompetitions(): Competition[] {
  if (!isFsAvailable) {
    if (!inMemoryCompetitions) {
      inMemoryCompetitions = initialCompetitions
    }
    return inMemoryCompetitions
  }

  // Ensure seed file exists
  initializeCompetitionsFile()

  try {
    if (fs.existsSync(DATA_FILE)) {
      const fileContent = fs.readFileSync(DATA_FILE, 'utf-8')
      const competitions = JSON.parse(fileContent)
      // Use persisted data when the file exists and is non-empty
      if (Array.isArray(competitions) && competitions.length > 0) {
        return competitions
      }
    }
  } catch (error) {
    console.error('Error loading competitions:', error)
  }
  
  // Fall back to seed data when the file is missing or empty
  return initialCompetitions
}

// GET — list public competitions
export async function GET(request: NextRequest) {
  try {
    const allCompetitions = ensureManualAlgoInStorage()
    const competitions = allCompetitions.filter(
      (c) => isPublicCompetitionListing(c) && isCompetitionVisible(c),
    )

    const previewCompetitionId = request.cookies.get(PREVIEW_COMPETITION_ID_COOKIE)?.value ?? null
    const previewToken = request.cookies.get(PREVIEW_COMPETITION_TOKEN_COOKIE)?.value ?? null
    const previewCandidate =
      previewCompetitionId && previewToken
        ? findCompetitionBySlugOrId(allCompetitions, previewCompetitionId)
        : null

    if (
      previewCandidate &&
      previewCandidate.status === 'preview' &&
      canAccessCompetitionPreview(previewCandidate, previewToken)
    ) {
      competitions.unshift({
        ...previewCandidate,
        // Show preview entries as they will appear after publish
        status: 'open',
        isPreview: true,
      } as Competition)
    }

    return NextResponse.json(competitions)
  } catch (error) {
    console.error('Error fetching competitions:', error)
    return NextResponse.json(
      { error: 'Failed to load competitions' },
      { status: 500 }
    )
  }
}
