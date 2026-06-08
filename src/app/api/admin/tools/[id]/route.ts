import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { Dataset } from '@/entities/dataset/types'
import { getAllDatasets } from '@/entities/dataset/data'
import fs from 'fs'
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
    fs.writeFileSync(DATA_FILE, JSON.stringify(datasets, null, 2), 'utf-8')
  } catch (error) {
    console.error('Error saving datasets:', error)
    inMemoryDatasets = datasets
  }
}

// PUT - обновить датасет
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck

  try {
    const body = await request.json()
    
    // Получаем все датасеты (Acme Exchange + пользовательские)
    const allDatasets = getAllDatasets()
    const baseDataset = allDatasets.find(d => d.id === params.id)
    
    if (!baseDataset) {
      return NextResponse.json(
        { error: 'Инструмент не найден' },
        { status: 404 }
      )
    }

    // Загружаем пользовательские датасеты из файла
    const userDatasets = loadDatasets()
    const index = userDatasets.findIndex(d => d.id === params.id)

    // Обновляем или создаем запись в файле
    const updatedDataset: Dataset = {
      ...baseDataset,
      ...(index >= 0 ? userDatasets[index] : {}),
      ...body,
      id: params.id,
    }

    if (index >= 0) {
      userDatasets[index] = updatedDataset
    } else {
      userDatasets.push(updatedDataset)
    }

    saveDatasets(userDatasets)

    return NextResponse.json(updatedDataset)
  } catch (error) {
    console.error('Error updating dataset:', error)
    return NextResponse.json(
      { error: 'Error при обновлении инструмента' },
      { status: 500 }
    )
  }
}

// DELETE - удалить датасет
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck

  try {
    const datasets = loadDatasets()
    const index = datasets.findIndex(d => d.id === params.id)

    if (index === -1) {
      return NextResponse.json(
        { error: 'Инструмент не найден' },
        { status: 404 }
      )
    }

    datasets.splice(index, 1)
    saveDatasets(datasets)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting dataset:', error)
    return NextResponse.json(
      { error: 'Error при удалении инструмента' },
      { status: 500 }
    )
  }
}
