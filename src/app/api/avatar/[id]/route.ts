import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const user = await prisma.user.findUnique({
      where: { id },
      select: { avatarData: true, avatarMime: true },
    })

    if (!user?.avatarData) {
      return new NextResponse(null, { status: 404 })
    }

    return new NextResponse(Buffer.from(user.avatarData), {
      headers: {
        'Content-Type': user.avatarMime || 'image/jpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch {
    return new NextResponse(null, { status: 500 })
  }
}
