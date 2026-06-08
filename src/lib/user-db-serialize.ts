/** Serialize Prisma DateTime for JSON APIs — tolerate invalid/legacy DB values. */
export function serializeUserDateTime(value: Date | null | undefined): string {
  if (!value || Number.isNaN(value.getTime())) {
    return new Date().toISOString()
  }
  return value.toISOString()
}

export function parseUserJsonField<T>(raw: string | null | undefined): T | null {
  if (raw == null || raw === '') return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}
