export type PartnershipApplicationInput = {
  fullName: string
  email: string
  phone: string
  company: string
  description?: string
  source?: string
}

export async function submitPartnershipApplication(
  input: PartnershipApplicationInput,
): Promise<void> {
  const res = await fetch('/api/partnership-applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  const data = (await res.json().catch(() => ({}))) as { error?: string }
  if (!res.ok) {
    throw new Error(data.error ?? 'Не удалось отправить заявку')
  }
}
