import { NextRequest, NextResponse } from 'next/server'
import { verifyCompetitionDesignerOrRoot } from '@/shared/lib/bug-bounty/competition-admin-auth'
import { saveCompetitionUploadFile } from '@/shared/lib/competition-upload-storage'

const ALLOWED_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'])

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  const auth = await verifyCompetitionDesignerOrRoot(request)
  if (!auth.ok) {
    return NextResponse.json(auth.body, { status: auth.status })
  }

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
    console.error('[competitions/upload-image]', error)
    const message = error instanceof Error ? error.message : 'Error при загрузке изображения'
    if (message.includes('too large')) {
      return NextResponse.json({ error: 'Размер файла не более 15 МБ' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Error при загрузке изображения' }, { status: 500 })
  }
}
