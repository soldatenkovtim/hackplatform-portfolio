import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { Dataset } from '@/entities/dataset/types'
import { getAllDatasets } from '@/entities/dataset/data'
import fs from 'fs'
import path from 'path'
import { dataPath } from '@/shared/lib/runtime-data-dir'

const DATA_FILE = dataPath('datasets.json')

const isFsAvailable = typeof fs !== 'undefined' && typeof fs.existsSync === 'function'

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
    fs.writeFileSync(DATA_FILE, JSON.stringify(datasets, null, 2), 'utf-8')
  } catch (error) {
    console.error('Error saving datasets:', error)
    inMemoryDatasets = datasets
  }
}

// GET - получить все датасеты (включая Acme Exchange и пользовательские)
export async function GET(request: NextRequest) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck
  // Получаем все датасеты (Acme Exchange + пользовательские из файла)
  const allDatasets = getAllDatasets()
  const userDatasets = loadDatasets()
  
  // Объединяем все датасеты (Acme Exchange + пользовательские из файла)
  // Пользовательские датасеты из файла имеют приоритет, если есть дубликаты по ID
  const datasetsMap = new Map<string, Dataset>()
  
  // Сначала добавляем все датасеты из getAllDatasets (Acme Exchange + mock)
  allDatasets.forEach(dataset => {
    datasetsMap.set(dataset.id, dataset)
  })
  
  // Затем добавляем пользовательские датасеты из файла (перезаписывают если есть дубликаты)
  userDatasets.forEach(dataset => {
    datasetsMap.set(dataset.id, dataset)
  })
  
  return NextResponse.json(Array.from(datasetsMap.values()))
}

// POST - создать новый датасет
export async function POST(request: NextRequest) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck

  try {
    const body = await request.json()
    const datasets = loadDatasets()

    const newId = `dataset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const newDataset: Dataset = {
      id: newId,
      datasetTag: body.datasetTag ?? newId,
      title: body.title,
      description: body.description || '',
      shortDescription: body.shortDescription || body.description?.substring(0, 150) || '',
      category: body.category || 'Other',
      format: body.format || ['CSV'],
      size: body.size || 'medium',
      rows: body.rows,
      columns: body.columns,
      fileSize: body.fileSize,
      downloadCount: 0,
      rating: body.rating,
      tags: body.tags || [],
      uploadDate: new Date().toISOString().split('T')[0],
      author: body.author || '',
      downloadUrl: body.downloadUrl,
      previewUrl: body.previewUrl,
      license: body.license,
      source: body.source || 'user',
      apiEndpoint: body.apiEndpoint,
      apiKeyRequired: body.apiKeyRequired,
      sampleData: body.sampleData,
      timeframe: body.timeframe,
      instruments: body.instruments,
      historyFrom: body.historyFrom,
      updateFrequency: body.updateFrequency,
    }

    datasets.push(newDataset)
    saveDatasets(datasets)

    return NextResponse.json(newDataset, { status: 201 })
  } catch (error) {
    console.error('Error creating dataset:', error)
    return NextResponse.json(
      { error: 'Error при создании датасета' },
      { status: 500 }
    )
  }
}
