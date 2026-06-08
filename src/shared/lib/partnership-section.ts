export const PARTNERSHIP_SECTION_ID = 'sotrudnichestvo'

export function scrollToPartnershipSection() {
  const section = document.getElementById(PARTNERSHIP_SECTION_ID)
  if (!section) return false
  section.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return true
}
