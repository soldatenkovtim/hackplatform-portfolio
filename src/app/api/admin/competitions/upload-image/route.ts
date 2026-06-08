import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { saveCompetitionUploadFile } from '@/shared/lib/competition-upload-storage'

export const dynamic = 'force-dynamic'

const ALLOWED_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'])

export async function POST(request: NextRequest) {
  const adminCheck = await requireAdmin(request)
  if (adminCheck) return adminCheck

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: 'Файл не выбран' }, { status: 400 })
    }

    const rawName = file.name || 'image'
    const ext = rawName.includes('.') ? rawName.slice(rawName.lastIndexOf('.')).toLowerCase() : ''
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        { error: `Формат не поддерживается. Разрешены: ${[...ALLOWED_EXT].join(', ')}` },
        { status: 400 },
      )
    }

    const { url } = await saveCompetitionUploadFile(file, rawName)
    return NextResponse.json({ url })
  } catch (error) {
    console.error('Error uploading competition image:', error)
    return NextResponse.json({ error: 'Error при загрузке изображения' }, { status: 500 })
  }
}
