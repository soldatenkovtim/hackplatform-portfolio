import type { VacancyApplyPayload } from '@/entities/vacancy/ui/vacancy-apply-section'

export type VacancyApplicationContext = {
  vacancyId: string
  vacancyTitle: string
  sourceType?: 'partner' | 'competition' | 'standalone'
  sourceId?: string
  sourceName?: string
}

export async function submitVacancyApplication(
  payload: VacancyApplyPayload,
  ctx: VacancyApplicationContext,
): Promise<void> {
  const fd = new FormData()
  fd.append('fullName', payload.fullName)
  fd.append('email', payload.email)
  fd.append('phone', payload.phone)
  fd.append('vacancyId', ctx.vacancyId)
  fd.append('vacancyTitle', ctx.vacancyTitle)
  if (ctx.sourceType) fd.append('sourceType', ctx.sourceType)
  if (ctx.sourceId) fd.append('sourceId', ctx.sourceId)
  if (ctx.sourceName) fd.append('sourceName', ctx.sourceName)
  fd.append('software', JSON.stringify(payload.software))
  fd.append('experience', payload.experience)
  if (payload.tenure) fd.append('tenure', payload.tenure)
  if (payload.education) fd.append('education', payload.education)
  if (payload.portfolioLink) fd.append('portfolioLink', payload.portfolioLink)
  if (payload.resumeFile) fd.append('resume', payload.resumeFile)

  const res = await fetch('/api/vacancy-applications', { method: 'POST', body: fd })
  const data = (await res.json().catch(() => ({}))) as { error?: string }
  if (!res.ok) {
    throw new Error(data.error ?? 'Не удалось отправить отклик')
  }
}

export type VacancyApplicationSimpleInput = {
  fullName: string
  email: string
  phone?: string
  programs?: string
  experience?: string
  tenure?: string
  education?: string
  coverLetter?: string
  resumeFile: File
}

export async function submitVacancyApplicationSimple(
  input: VacancyApplicationSimpleInput,
  ctx: VacancyApplicationContext,
): Promise<void> {
  const fd = new FormData()
  fd.append('fullName', input.fullName)
  fd.append('email', input.email)
  if (input.phone) fd.append('phone', input.phone)
  fd.append('vacancyId', ctx.vacancyId)
  fd.append('vacancyTitle', ctx.vacancyTitle)
  if (ctx.sourceType) fd.append('sourceType', ctx.sourceType)
  if (ctx.sourceId) fd.append('sourceId', ctx.sourceId)
  if (ctx.sourceName) fd.append('sourceName', ctx.sourceName)
  if (input.programs) fd.append('programs', input.programs)
  if (input.experience) fd.append('experience', input.experience)
  if (input.tenure) fd.append('tenure', input.tenure)
  if (input.education) fd.append('education', input.education)
  if (input.coverLetter) fd.append('coverLetter', input.coverLetter)
  fd.append('resume', input.resumeFile)

  const res = await fetch('/api/vacancy-applications', { method: 'POST', body: fd })
  const data = (await res.json().catch(() => ({}))) as { error?: string }
  if (!res.ok) {
    throw new Error(data.error ?? 'Не удалось отправить отклик')
  }
}
