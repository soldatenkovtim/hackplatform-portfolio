import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import {
  isValidCompetitionUploadFileName,
  mimeTypeForCompetitionUpload,
  resolveCompetitionUploadFilePath,
} from '@/shared/lib/competition-upload-storage'

export const dynamic = 'force-dynamic'

/** Раздача загруженных макетов соревнований (`.data` + legacy public). */
export async function GET(
  _request: NextRequest,
  { params }: { params: { filename: string } },
) {
  const fileName = params.filename
  if (!isValidCompetitionUploadFileName(fileName)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const filePath = resolveCompetitionUploadFilePath(fileName)
  if (!filePath) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  try {
    const buf = fs.readFileSync(filePath)
    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': mimeTypeForCompetitionUpload(fileName),
        'Cache-Control': 'public, max-age=86400',
      },
    })
  } catch (error) {
    console.error('[competitions/uploads GET]', error)
    return NextResponse.json({ error: 'Read error' }, { status: 500 })
  }
}
