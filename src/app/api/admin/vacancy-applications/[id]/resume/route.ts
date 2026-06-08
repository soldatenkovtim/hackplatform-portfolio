import { NextRequest, NextResponse } from 'next/server'
import { requireRootAdmin } from '@/lib/require-root-admin'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const denied = await requireRootAdmin(request)
  if (denied) return denied

  try {
    const row = await prisma.vacancyApplication.findUnique({
      where: { id: params.id },
      select: {
        resumeFileName: true,
        resumeMime: true,
        resumeContent: true,
      },
    })

    if (!row?.resumeContent || !row.resumeFileName) {
      return NextResponse.json({ error: 'Файл не найден' }, { status: 404 })
    }

    const mime = row.resumeMime || 'application/octet-stream'
    const body = new Uint8Array(row.resumeContent)
    return new NextResponse(body, {
      headers: {
        'Content-Type': mime,
        'Content-Disposition': `attachment; filename="${encodeURIComponent(row.resumeFileName)}"`,
        'Cache-Control': 'private, no-store',
      },
    })
  } catch (error) {
    console.error('vacancy resume GET:', error)
    return NextResponse.json(
      { error: 'Не удалось скачать файл' },
      { status: 500 },
    )
  }
}
