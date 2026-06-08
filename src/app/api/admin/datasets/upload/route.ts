import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import fs from 'fs'
import path from 'path'

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'datasets')
const ALLOWED_EXT = new Set(['.csv', '.json', '.parquet', '.xlsx', '.xls', '.sql', '.txt', '.zip', '.gz'])

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100)
}

export async function POST(request: NextRequest) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: 'Файл не выбран' }, { status: 400 })
    }

    const rawName = file.name || 'file'
    const ext = path.extname(rawName).toLowerCase()
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        { error: `Формат не поддерживается. Разрешены: ${[...ALLOWED_EXT].join(', ')}` },
        { status: 400 }
      )
    }

    if (file.size > 100 * 1024 * 1024) {
      return NextResponse.json({ error: 'Размер файла не более 100 МБ' }, { status: 400 })
    }

    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true })
    }

    const baseName = sanitizeFileName(path.basename(rawName, ext))
    const fileName = `upload-${Date.now()}-${baseName}${ext}`
    const filePath = path.join(UPLOAD_DIR, fileName)

    const buf = Buffer.from(await file.arrayBuffer())
    fs.writeFileSync(filePath, buf)

    const url = `/datasets/${fileName}`
    return NextResponse.json({ url })
  } catch (error) {
    console.error('Error uploading dataset file:', error)
    return NextResponse.json(
      { error: 'Error при загрузке файла' },
      { status: 500 }
    )
  }
}
