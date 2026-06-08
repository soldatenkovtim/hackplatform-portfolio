import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_RESUME_BYTES = 10 * 1024 * 1024
const ALLOWED_RESUME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()

    const fullName = String(formData.get('fullName') ?? '').trim()
    const email = String(formData.get('email') ?? '').trim().toLowerCase()
    const phone = String(formData.get('phone') ?? '').trim()
    const vacancyId = String(formData.get('vacancyId') ?? '').trim()
    const vacancyTitle = String(formData.get('vacancyTitle') ?? '').trim()
    const sourceType = formData.get('sourceType')
      ? String(formData.get('sourceType')).trim()
      : null
    const sourceId = formData.get('sourceId')
      ? String(formData.get('sourceId')).trim()
      : null
    const sourceName = formData.get('sourceName')
      ? String(formData.get('sourceName')).trim()
      : null

    const softwareRaw = formData.get('software')
    let software: string | null = null
    if (softwareRaw) {
      const s = String(softwareRaw)
      try {
        JSON.parse(s)
        software = s
      } catch {
        software = JSON.stringify([s])
      }
    }

    const programs = formData.get('programs')
      ? String(formData.get('programs')).trim()
      : null
    const experience = formData.get('experience')
      ? String(formData.get('experience')).trim()
      : null
    const tenure = formData.get('tenure')
      ? String(formData.get('tenure')).trim()
      : null
    const education = formData.get('education')
      ? String(formData.get('education')).trim()
      : null
    const portfolioLink = formData.get('portfolioLink')
      ? String(formData.get('portfolioLink')).trim()
      : null
    const coverLetter = formData.get('coverLetter')
      ? String(formData.get('coverLetter')).trim()
      : null

    const resume = formData.get('resume')
    const resumeFile = resume instanceof File && resume.size > 0 ? resume : null

    if (!fullName || !email || !vacancyId || !vacancyTitle) {
      return NextResponse.json(
        { error: 'Заполните обязательные поля' },
        { status: 400 },
      )
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Некорректный email' }, { status: 400 })
    }
    if (!resumeFile) {
      return NextResponse.json(
        { error: 'Загрузите резюме (PDF или DOC/DOCX)' },
        { status: 400 },
      )
    }
    if (resumeFile.size > MAX_RESUME_BYTES) {
      return NextResponse.json(
        { error: 'Файл не должен превышать 10 МБ' },
        { status: 400 },
      )
    }
    if (!ALLOWED_RESUME_TYPES.has(resumeFile.type)) {
      return NextResponse.json(
        { error: 'Допустимы только PDF или DOC/DOCX' },
        { status: 400 },
      )
    }

    const buffer = Buffer.from(await resumeFile.arrayBuffer())

    const row = await prisma.vacancyApplication.create({
      data: {
        fullName,
        email,
        phone: phone || '—',
        vacancyId,
        vacancyTitle,
        sourceType,
        sourceId,
        sourceName,
        software,
        programs,
        experience,
        tenure,
        education,
        portfolioLink,
        coverLetter,
        resumeFileName: resumeFile.name,
        resumeMime: resumeFile.type,
        resumeContent: buffer,
      },
    })

    return NextResponse.json({ id: row.id, ok: true }, { status: 201 })
  } catch (error) {
    console.error('vacancy-applications POST:', error)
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
      { error: 'Не удалось сохранить отклик' },
      { status: 500 },
    )
  }
}
