'use client'

import { CompetitionRuleSection } from '@/entities/competition/types'
import { Button, Input } from '@/shared/ui'
import { Plus, X } from 'lucide-react'

const DARK_SECONDARY = {
  backgroundColor: 'rgba(255, 255, 255, 0.1)',
  color: '#FFF',
  border: '1px solid rgba(255, 255, 255, 0.2)',
}
const DARK_DANGER = {
  backgroundColor: 'rgba(239, 68, 68, 0.15)',
  color: '#FCA5A5',
  border: '1px solid rgba(239, 68, 68, 0.3)',
}

interface CompetitionRulesEditorProps {
  sections: CompetitionRuleSection[]
  onChange: (sections: CompetitionRuleSection[]) => void
  dark?: boolean
}

function newSection(): CompetitionRuleSection {
  return {
    title: 'Новый раздел',
    body: '',
  }
}

export function CompetitionRulesEditor({
  sections,
  onChange,
  dark = false,
}: CompetitionRulesEditorProps) {
  const update = (index: number, patch: Partial<CompetitionRuleSection>) => {
    onChange(sections.map((s, i) => (i === index ? { ...s, ...patch } : s)))
  }

  const remove = (index: number) => {
    onChange(sections.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-4">
      {sections.length === 0 ? (
        <p className="text-sm" style={dark ? { color: 'rgba(255,255,255,0.5)' } : { color: '#6b7280' }}>
          Добавьте разделы правил — они появятся на вкладке «Правила» у competitions.
        </p>
      ) : (
        sections.map((section, index) => (
          <div
            key={index}
            className="rounded-lg p-4 space-y-3"
            style={
              dark
                ? { backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }
                : { border: '1px solid #e5e7eb' }
            }
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium" style={dark ? { color: '#fff' } : undefined}>
                Раздел {index + 1}
              </span>
              <button
                type="button"
                onClick={() => remove(index)}
                className="p-2 rounded-lg"
                style={dark ? DARK_DANGER : { color: '#dc2626' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <Input
              label="Заголовок"
              value={section.title}
              onChange={(e) => update(index, { title: e.target.value })}
              placeholder="Participantи"
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Текст</label>
              <textarea
                value={section.body}
                onChange={(e) => update(index, { body: e.target.value })}
                rows={4}
                className="input w-full"
                placeholder="Description пункта правил…"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input
                label="Текст ссылки в правилах (градиент, необязательно)"
                value={section.linkLabel || ''}
                onChange={(e) => update(index, { linkLabel: e.target.value })}
                placeholder="Например: beta.comon.ru"
              />
              <Input
                label="Куда is taught by ссылка (URL)"
                value={section.linkHref || ''}
                onChange={(e) => update(index, { linkHref: e.target.value })}
                placeholder="https://…"
              />
            </div>
          </div>
        ))
      )}
      <Button
        type="button"
        variant="secondary"
        onClick={() => onChange([...sections, newSection()])}
        className="w-full"
        style={dark ? DARK_SECONDARY : undefined}
      >
        <Plus className="w-4 h-4 mr-2" />
        Add раздел правил
      </Button>
    </div>
  )
}
