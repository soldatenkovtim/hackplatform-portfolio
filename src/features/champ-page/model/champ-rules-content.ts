import { Competition, CompetitionRuleSection } from '@/entities/competition'

export type ChampRulesInline =
  | { type: 'text'; value: string }
  | { type: 'link'; label: string; href: string }

export type ChampRulesSection = {
  title: string
  parts: ChampRulesInline[]
}

function toChampParts(section: CompetitionRuleSection): ChampRulesInline[] {
  const parts: ChampRulesInline[] = []
  if (section.body.trim()) {
    parts.push({ type: 'text', value: section.body.trim() })
  }
  if (section.linkLabel?.trim() && section.linkHref?.trim()) {
    const last = parts[parts.length - 1]
    if (last?.type === 'text' && !last.value.endsWith(' ')) {
      parts[parts.length - 1] = { type: 'text', value: `${last.value} ` }
    }
    parts.push({ type: 'link', label: section.linkLabel.trim(), href: section.linkHref.trim() })
  }
  return parts.length > 0 ? parts : [{ type: 'text', value: '' }]
}

export function getChampRulesSections(competition: Competition): ChampRulesSection[] {
  if (competition.rulesSections && competition.rulesSections.length > 0) {
    return competition.rulesSections.map((section) => ({
      title: section.title,
      parts: toChampParts(section),
    }))
  }

  const rulesText = competition.rules?.trim()
  if (rulesText) {
    return [
      {
        title: 'Competition rules',
        parts: [{ type: 'text', value: rulesText }],
      },
    ]
  }

  const descriptionRules = competition.description
    ?.split('##')
    .map((part) => part.trim())
    .find((part) => /^rules/i.test(part))

  if (descriptionRules) {
    const body = descriptionRules.replace(/^rules\s*/i, '').trim()
    if (body) {
      return [
        {
          title: 'Competition rules',
          parts: [{ type: 'text', value: body }],
        },
      ]
    }
  }

  return []
}
