import type { Vacancy } from '@/entities/partner/types'
import type { CategoryVariant } from '@/entities/vacancy/lib/category-badge'
import type { PartnerVacancy as PartnerVacancyRow } from '@prisma/client'

const EMPLOYMENT_TYPES = new Set([
  'full-time',
  'part-time',
  'contract',
  'remote',
])

const CATEGORY_VARIANTS = new Set<string>(['purple', 'blue', 'yellow', 'green'])

function parseStringArray(raw: string | null | undefined): string[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.map((item) => String(item).trim()).filter(Boolean)
  } catch {
    return raw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  }
}

export function stringifyStringArray(items: string[]): string {
  return JSON.stringify(items.filter((s) => s.trim()))
}

export function partnerVacancyRowToVacancy(row: PartnerVacancyRow): Vacancy {
  const variant = row.categoryVariant
  const categoryVariant =
    variant && CATEGORY_VARIANTS.has(variant)
      ? (variant as CategoryVariant)
      : undefined

  const employmentType = row.employmentType
  const typedEmployment =
    employmentType && EMPLOYMENT_TYPES.has(employmentType)
      ? (employmentType as Vacancy['employmentType'])
      : undefined

  return {
    id: row.slug,
    category: row.category ?? undefined,
    categoryVariant,
    title: row.title,
    description: row.description,
    location: row.location ?? undefined,
    employmentType: typedEmployment,
    requirements: parseStringArray(row.requirements),
    responsibilities: parseStringArray(row.responsibilities),
    conditions: parseStringArray(row.conditions),
    tags: parseStringArray(row.tags),
  }
}

export type PartnerVacancyAdminDto = {
  id: string
  partnerId: string
  slug: string
  published: boolean
  sortOrder: number
  category: string | null
  categoryVariant: string | null
  title: string
  description: string
  location: string | null
  employmentType: string | null
  requirements: string[]
  responsibilities: string[]
  conditions: string[]
  tags: string[]
  createdAt: string
  updatedAt: string
}

export function partnerVacancyRowToAdminDto(
  row: PartnerVacancyRow,
): PartnerVacancyAdminDto {
  return {
    id: row.id,
    partnerId: row.partnerId,
    slug: row.slug,
    published: row.published,
    sortOrder: row.sortOrder,
    category: row.category,
    categoryVariant: row.categoryVariant,
    title: row.title,
    description: row.description,
    location: row.location,
    employmentType: row.employmentType,
    requirements: parseStringArray(row.requirements),
    responsibilities: parseStringArray(row.responsibilities),
    conditions: parseStringArray(row.conditions),
    tags: parseStringArray(row.tags),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export type PartnerVacancyWriteInput = {
  partnerId: string
  slug: string
  published?: boolean
  sortOrder?: number
  category?: string | null
  categoryVariant?: string | null
  title: string
  description: string
  location?: string | null
  employmentType?: string | null
  requirements?: string[]
  responsibilities?: string[]
  conditions?: string[]
  tags?: string[]
}

export function validatePartnerVacancyInput(
  body: PartnerVacancyWriteInput,
): string | null {
  if (!body.partnerId?.trim()) return 'Укажите партнёра'
  if (!body.slug?.trim()) return 'Укажите slug вакансии'
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(body.slug.trim())) {
    return 'Slug: только латиница, цифры и дефис (например nordic-markets-cpp-developer)'
  }
  if (!body.title?.trim()) return 'Укажите название'
  if (!body.description?.trim()) return 'Укажите описание'
  if (
    body.categoryVariant &&
    !CATEGORY_VARIANTS.has(body.categoryVariant)
  ) {
    return 'Некорректный цвет бейджа'
  }
  if (body.employmentType && !EMPLOYMENT_TYPES.has(body.employmentType)) {
    return 'Некорректный тип занятости'
  }
  return null
}

export function partnerVacancyToPrismaData(body: PartnerVacancyWriteInput) {
  return {
    partnerId: body.partnerId.trim(),
    slug: body.slug.trim(),
    published: Boolean(body.published),
    sortOrder: Number.isFinite(body.sortOrder) ? Number(body.sortOrder) : 0,
    category: body.category?.trim() || null,
    categoryVariant: body.categoryVariant?.trim() || null,
    title: body.title.trim(),
    description: body.description.trim(),
    location: body.location?.trim() || null,
    employmentType: body.employmentType?.trim() || null,
    requirements: stringifyStringArray(body.requirements ?? []),
    responsibilities:
      body.responsibilities && body.responsibilities.length > 0
        ? stringifyStringArray(body.responsibilities)
        : null,
    conditions:
      body.conditions && body.conditions.length > 0
        ? stringifyStringArray(body.conditions)
        : null,
    tags:
      body.tags && body.tags.length > 0
        ? stringifyStringArray(body.tags)
        : null,
  }
}
