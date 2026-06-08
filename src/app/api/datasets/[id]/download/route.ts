import { NextRequest, NextResponse } from 'next/server'
import { Dataset } from '@/entities/dataset/types'
import { getAllDatasets } from '@/entities/dataset/data'
import fs from 'fs'
import path from 'path'
import { dataPath } from '@/shared/lib/runtime-data-dir'

const DATA_FILE = dataPath('datasets.json')

const isFsAvailable = typeof fs !== 'undefined' && typeof fs.existsSync === 'function'

let inMemoryDatasets: Dataset[] | null = null

function loadDatasets(): Dataset[] {
  if (!isFsAvailable) {
    if (!inMemoryDatasets) {
      inMemoryDatasets = []
    }
    return inMemoryDatasets
  }

  try {
    if (fs.existsSync(DATA_FILE)) {
      const fileContent = fs.readFileSync(DATA_FILE, 'utf-8')
      return JSON.parse(fileContent)
    }
  } catch (error) {
    console.error('Error loading datasets:', error)
  }
  
  return []
}

function saveDatasets(datasets: Dataset[]) {
  if (!isFsAvailable) {
    inMemoryDatasets = datasets
    return
  }

  try {
    const dataDir = path.dirname(DATA_FILE)
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(datasets, null, 2), 'utf-8')
  } catch (error) {
    console.error('Error saving datasets:', error)
    inMemoryDatasets = datasets
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const allBaseDatasets = getAllDatasets()
    const baseDataset = allBaseDatasets.find(d => d.id === id)
    const userDatasets = loadDatasets()
    const userDatasetIndex = userDatasets.findIndex(d => d.id === id)

    if (!baseDataset && userDatasetIndex === -1) {
      return NextResponse.json(
        { error: 'Датасет не найден' },
        { status: 404 }
      )
    }

    let updatedDataset: Dataset

    if (userDatasetIndex >= 0) {
      userDatasets[userDatasetIndex].downloadCount = (userDatasets[userDatasetIndex].downloadCount || 0) + 1
      updatedDataset = userDatasets[userDatasetIndex]
    } else if (baseDataset) {
      updatedDataset = {
        ...baseDataset,
        downloadCount: (baseDataset.downloadCount || 0) + 1,
      }
      userDatasets.push(updatedDataset)
    } else {
      return NextResponse.json(
        { error: 'Датасет не найден' },
        { status: 404 }
      )
    }

    saveDatasets(userDatasets)

    return NextResponse.json({ 
      success: true, 
      downloadCount: updatedDataset.downloadCount 
    })
  } catch (error) {
    console.error('Error incrementing download count:', error)
    return NextResponse.json(
      { error: 'Error при обновлении счётчика скачиваний' },
      { status: 500 }
    )
  }
}
