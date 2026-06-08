import { NextRequest, NextResponse } from 'next/server'
import { Tool } from '@/entities/tool/types'
import { getAllTools } from '@/entities/tool/data'
import fs from 'fs'
import path from 'path'
import { dataPath } from '@/shared/lib/runtime-data-dir'

const DATA_FILE = dataPath('tools.json')

const isFsAvailable = typeof fs !== 'undefined' && typeof fs.existsSync === 'function'

let inMemoryTools: Tool[] | null = null

function loadTools(): Tool[] {
  if (!isFsAvailable) {
    if (!inMemoryTools) {
      inMemoryTools = []
    }
    return inMemoryTools
  }

  try {
    if (fs.existsSync(DATA_FILE)) {
      const fileContent = fs.readFileSync(DATA_FILE, 'utf-8')
      return JSON.parse(fileContent)
    }
  } catch (error) {
    console.error('Error loading tools:', error)
  }
  
  return []
}

function saveTools(tools: Tool[]) {
  if (!isFsAvailable) {
    inMemoryTools = tools
    return
  }

  try {
    const dataDir = path.dirname(DATA_FILE)
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(tools, null, 2), 'utf-8')
  } catch (error) {
    console.error('Error saving tools:', error)
    inMemoryTools = tools
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const allBaseTools = getAllTools()
    const baseTool = allBaseTools.find(t => t.id === id)
    const userTools = loadTools()
    const userToolIndex = userTools.findIndex(t => t.id === id)

    if (!baseTool && userToolIndex === -1) {
      return NextResponse.json(
        { error: 'Инструмент не найден' },
        { status: 404 }
      )
    }

    let updatedTool: Tool

    if (userToolIndex >= 0) {
      userTools[userToolIndex].downloadCount = (userTools[userToolIndex].downloadCount || 0) + 1
      updatedTool = userTools[userToolIndex]
    } else if (baseTool) {
      updatedTool = {
        ...baseTool,
        downloadCount: (baseTool.downloadCount || 0) + 1,
      }
      userTools.push(updatedTool)
    } else {
      return NextResponse.json(
        { error: 'Инструмент не найден' },
        { status: 404 }
      )
    }

    saveTools(userTools)

    return NextResponse.json({ 
      success: true, 
      downloadCount: updatedTool.downloadCount 
    })
  } catch (error) {
    console.error('Error incrementing download count:', error)
    return NextResponse.json(
      { error: 'Error при обновлении счётчика скачиваний' },
      { status: 500 }
    )
  }
}
