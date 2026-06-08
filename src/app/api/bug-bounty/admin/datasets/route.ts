import { NextRequest, NextResponse } from 'next/server'
import type { Dataset } from '@/entities/dataset/types'
import { getAllDatasets } from '@/entities/dataset/data'
import { verifyBugBountyAdmin } from '@/shared/lib/bug-bounty/admin-auth'
import fs from 'fs'
import { dataPath } from '@/shared/lib/runtime-data-dir'

export const dynamic = 'force-dynamic'

const DATA_FILE = dataPath('datasets.json')
const isFsAvailable = typeof fs !== 'undefined' && typeof fs.existsSync === 'function'

function loadUserDatasets(): Dataset[] {
  if (!isFsAvailable) return []
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')) as Dataset[]
    }
  } catch (error) {
    console.error('[bug-bounty/admin/datasets] load:', error)
  }
  return []
}

/** Список датасетов для формы соревнований (только root BB). */
export async function GET(request: NextRequest) {
  const auth = await verifyBugBountyAdmin(request)
  if (!auth.ok) {
    return NextResponse.json(auth.body, { status: auth.status })
  }

  const allDatasets = getAllDatasets()
  const userDatasets = loadUserDatasets()
  const datasetsMap = new Map<string, Dataset>()
  allDatasets.forEach((dataset) => datasetsMap.set(dataset.id, dataset))
  userDatasets.forEach((dataset) => datasetsMap.set(dataset.id, dataset))

  return NextResponse.json(Array.from(datasetsMap.values()))
}
