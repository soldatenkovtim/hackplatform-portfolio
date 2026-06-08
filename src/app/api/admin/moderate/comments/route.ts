import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { Comment } from '@/entities/blog/types'
import fs from 'fs'
import path from 'path'
import { dataPath } from '@/shared/lib/runtime-data-dir'

const DATA_FILE = dataPath('comments.json')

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

let inMemoryComments: Comment[] | null = null

function loadComments(): Comment[] {
  if (!isFsAvailable) {
    if (!inMemoryComments) {
      inMemoryComments = []
    }
    return inMemoryComments
  }

  try {
    if (fs.existsSync(DATA_FILE)) {
      const fileContent = fs.readFileSync(DATA_FILE, 'utf-8')
      return JSON.parse(fileContent)
    }
  } catch (error) {
    console.error('Error loading comments:', error)
  }
  
  return []
}

function saveComments(comments: Comment[]) {
  if (!isFsAvailable) {
    inMemoryComments = comments
    return
  }

  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(comments, null, 2), 'utf-8')
  } catch (error) {
    console.error('Error saving comments:', error)
    inMemoryComments = comments
  }
}

// GET - получить все комментарии (для модерации)
export async function GET(request: NextRequest) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck

  const { searchParams } = new URL(request.url)
  const postId = searchParams.get('postId')

  const comments = loadComments()
  const filtered = postId ? comments.filter(c => c.postId === postId) : comments

  return NextResponse.json(filtered)
}

// DELETE - удалить комментарий (модерация)
export async function DELETE(request: NextRequest) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck

  try {
    const { searchParams } = new URL(request.url)
    const commentId = searchParams.get('id')

    if (!commentId) {
      return NextResponse.json(
        { error: 'ID комментария не указан' },
        { status: 400 }
      )
    }

    const comments = loadComments()
    const filtered = comments.filter(c => c.id !== commentId)

    if (filtered.length === comments.length) {
      return NextResponse.json(
        { error: 'Комментарий не найден' },
        { status: 404 }
      )
    }

    saveComments(filtered)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting comment:', error)
    return NextResponse.json(
      { error: 'Error при удалении комментария' },
      { status: 500 }
    )
  }
}
