import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { validatePhone } from '@/shared/lib/validation'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const fullName = String(body.fullName ?? '').trim()
    const email = String(body.email ?? '').trim().toLowerCase()
    const phone = String(body.phone ?? '').trim()
    const company = String(body.company ?? '').trim()
    const description = body.description ? String(body.description).trim() : null
    const source = body.source ? String(body.source).trim() : null

    if (!fullName || !email || !phone || !company) {
      return NextResponse.json(
        { error: 'Заполните все обязательные поля' },
        { status: 400 },
      )
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Некорректный email' }, { status: 400 })
    }
    const phoneResult = validatePhone(phone)
    if (!phoneResult.isValid) {
      return NextResponse.json(
        { error: phoneResult.error ?? 'Некорректный телефон' },
        { status: 400 },
      )
    }

    const row = await prisma.partnershipApplication.create({
      data: {
        fullName,
        email,
        phone: phoneResult.formatted ?? phone,
        company,
        description: description || null,
        source: source || null,
      },
    })

    return NextResponse.json({ id: row.id, ok: true }, { status: 201 })
  } catch (error) {
    console.error('partnership-applications POST:', error)
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code: string }).code)
        : ''
    if (code === 'P2021') {
      return NextResponse.json(
        {
          error:
            'База данных не обновлена. На сервере выполните: npx prisma migrate deploy',
        },
        { status: 503 },
      )
    }
    return NextResponse.json(
      { error: 'Не удалось сохранить заявку' },
      { status: 500 },
    )
  }
}
