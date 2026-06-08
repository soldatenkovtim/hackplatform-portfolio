import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { BlogPost } from '@/entities/blog/types'
import fs from 'fs'
import path from 'path'
import { dataPath } from '@/shared/lib/runtime-data-dir'

const DATA_FILE = dataPath('blog-posts.json')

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

let inMemoryPosts: BlogPost[] | null = null

function loadPosts(): BlogPost[] {
  if (!isFsAvailable) {
    if (!inMemoryPosts) {
      inMemoryPosts = []
    }
    return inMemoryPosts
  }

  try {
    if (fs.existsSync(DATA_FILE)) {
      const fileContent = fs.readFileSync(DATA_FILE, 'utf-8')
      return JSON.parse(fileContent)
    }
  } catch (error) {
    console.error('Error loading posts:', error)
  }
  
  return []
}

function savePosts(posts: BlogPost[]) {
  if (!isFsAvailable) {
    inMemoryPosts = posts
    return
  }

  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(posts, null, 2), 'utf-8')
  } catch (error) {
    console.error('Error saving posts:', error)
    inMemoryPosts = posts
  }
}

// GET - получить все посты (для модерации)
export async function GET(request: NextRequest) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck

  const posts = loadPosts()
  return NextResponse.json(posts)
}

// DELETE - удалить пост (модерация)
export async function DELETE(request: NextRequest) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck

  try {
    const { searchParams } = new URL(request.url)
    const postId = searchParams.get('id')

    if (!postId) {
      return NextResponse.json(
        { error: 'ID поста не указан' },
        { status: 400 }
      )
    }

    const posts = loadPosts()
    const filtered = posts.filter(p => p.id !== postId)

    if (filtered.length === posts.length) {
      return NextResponse.json(
        { error: 'Пост не найден' },
        { status: 404 }
      )
    }

    savePosts(filtered)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting post:', error)
    return NextResponse.json(
      { error: 'Error при удалении поста' },
      { status: 500 }
    )
  }
}
