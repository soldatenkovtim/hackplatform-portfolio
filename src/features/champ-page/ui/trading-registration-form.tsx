'use client'

import { useState } from 'react'
import type { CompetitionRegistrationCriterion } from '@/entities/competition/types'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import type { RegistrationSelections } from '@/entities/competition/lib/registration-criteria'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const GRADIENT_BTN =
  'linear-gradient(-27.78deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)'

export function emptyRegistrationSelections(
  criteria: CompetitionRegistrationCriterion[],
): RegistrationSelections {
  return Object.fromEntries(criteria.map((g) => [g.id, []]))
}

interface TradingRegistrationFormProps {
  criteria: CompetitionRegistrationCriterion[]
  selections: RegistrationSelections
  immutableSelections?: RegistrationSelections
  showCategoryLabels?: boolean
  onSelectionsChange: (selections: RegistrationSelections) => void
  errorMessage?: string
}

function toggleOption(
  prev: RegistrationSelections,
  groupId: string,
  optionId: string,
  immutableSelections: RegistrationSelections = {},
): RegistrationSelections {
  const immutableIds = immutableSelections[groupId] ?? []
  if (immutableIds.includes(optionId)) {
    return prev
  }
  const current = prev[groupId] ?? []
  const next = current.includes(optionId)
    ? current.filter((id) => id !== optionId)
    : [...current, optionId]
  return { ...prev, [groupId]: next }
}

function getTriggerLabel(
  group: CompetitionRegistrationCriterion,
  selectedIds: string[],
): string {
  if (selectedIds.length === 0) return group.label
  return group.options
    .filter((o) => selectedIds.includes(o.id))
    .map((o) => o.label)
    .join(', ')
}

interface CriterionAccordionProps {
  group: CompetitionRegistrationCriterion
  selectedIds: string[]
  immutableIds: string[]
  showCategoryLabel: boolean
  isOpen: boolean
  onToggleOpen: () => void
  onToggleOption: (optionId: string) => void
}

function CriterionAccordion({
  group,
  selectedIds,
  immutableIds,
  showCategoryLabel,
  isOpen,
  onToggleOpen,
  onToggleOption,
}: CriterionAccordionProps) {
  const hasSelection = selectedIds.length > 0
  const selectedSummary = getTriggerLabel(group, selectedIds)

  return (
    <div className={`champ-reg-accordion ${isOpen ? 'champ-reg-accordion--open' : ''}`}>
      <button
        type="button"
        className={`champ-reg-accordion-trigger ${showCategoryLabel ? 'champ-reg-accordion-trigger--with-category' : ''}`}
        aria-expanded={isOpen}
        onClick={onToggleOpen}
      >
        <span
          className={`champ-reg-accordion-trigger-label ${hasSelection ? 'champ-reg-accordion-trigger-label--filled' : ''}`}
        >
          {showCategoryLabel ? group.label : selectedSummary}
        </span>
        {showCategoryLabel && hasSelection ? (
          <span className="champ-reg-accordion-trigger-value">{selectedSummary}</span>
        ) : null}
        <span
          className={`champ-reg-accordion-chevron ${isOpen ? 'champ-reg-accordion-chevron--open' : ''}`}
          aria-hidden
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M4 6L8 10L12 6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>

      {isOpen ? (
        <div className="champ-reg-accordion-panel" role="listbox" aria-multiselectable>
          {group.options.map((option, index) => {
            const checked = selectedIds.includes(option.id)
            const immutable = immutableIds.includes(option.id)
            const isLast = index === group.options.length - 1
            return (
              <div key={option.id}>
                <label
                  className={`champ-reg-accordion-option ${immutable ? 'champ-reg-accordion-option--immutable' : ''}`}
                >
                  <input
                    type="checkbox"
                    className="champ-reg-accordion-checkbox"
                    checked={checked}
                    disabled={immutable}
                    onChange={() => onToggleOption(option.id)}
                  />
                  <span className="champ-reg-accordion-option-box" aria-hidden>
                    <svg viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M1 4L3.66667 6.66667L9 1.33333"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className="champ-reg-accordion-option-label">{option.label}</span>
                </label>
                {!isLast ? <div className="champ-reg-accordion-divider" aria-hidden /> : null}
              </div>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

export function TradingRegistrationForm({
  criteria,
  selections,
  immutableSelections,
  showCategoryLabels = false,
  onSelectionsChange,
  errorMessage,
}: TradingRegistrationFormProps) {
  const [openGroupId, setOpenGroupId] = useState<string | null>(null)

  return (
    <div className="champ-reg-form" data-node-id="2219:10227">
      <div className="champ-reg-form-head">
        <h1 className={`champ-reg-form-title ${interTight.className}`} data-node-id="2219:10228">
          Customize{'\n'}the competition{'\n'}for yourself
        </h1>
        <p className="champ-reg-form-subtitle" data-node-id="2219:10231">
          Choose your preferred profile{'\n'}or customize all settings
        </p>
      </div>

      <div className="champ-reg-form-groups">
        {criteria.map((group) => (
          <CriterionAccordion
            key={group.id}
            group={group}
            selectedIds={selections[group.id] ?? []}
            immutableIds={immutableSelections?.[group.id] ?? []}
            showCategoryLabel={showCategoryLabels}
            isOpen={openGroupId === group.id}
            onToggleOpen={() =>
              setOpenGroupId((prev) => (prev === group.id ? null : group.id))
            }
            onToggleOption={(optionId) =>
              onSelectionsChange(
                toggleOption(selections, group.id, optionId, immutableSelections),
              )
            }
          />
        ))}
      </div>

      {errorMessage ? <p className="champ-reg-form-error">{errorMessage}</p> : null}

      <style jsx global>{`
        .champ-reg-form {
          width: 100%;
          max-width: 720px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .champ-reg-form-head {
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .champ-reg-form-title {
          margin: 0;
          padding: 0;
          color: #fff;
          font-size: 36px;
          font-style: normal;
          font-weight: 400;
          line-height: 56px;
          letter-spacing: -0.72px;
          white-space: nowrap;
        }

        .champ-reg-form-subtitle {
          margin: 0;
          padding: 0;
          color: rgba(255, 255, 255, 0.56);
          text-align: left;
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-style: normal;
          font-weight: 400;
          line-height: 34px;
          letter-spacing: -0.4px;
          white-space: nowrap;
        }

        .champ-reg-form-groups {
          display: flex;
          flex-direction: column;
          gap: 20px;
          width: 100%;
          max-width: 560px;
          margin-top: 50px;
        }

        .champ-reg-accordion {
          width: 100%;
          max-width: 560px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .champ-reg-accordion-trigger {
          display: flex;
          width: 100%;
          max-width: 560px;
          height: 56px;
          padding: 8px 12px 8px 16px;
          align-items: center;
          gap: 8px;
          border: none;
          border-radius: 8px;
          background: rgba(79, 79, 89, 0.26);
          cursor: pointer;
          text-align: left;
          box-sizing: border-box;
          transition: background 0.15s ease;
          position: relative;
        }

        .champ-reg-accordion-trigger:hover {
          background: rgba(79, 79, 89, 0.34);
        }

        .champ-reg-accordion-trigger--with-category {
          align-items: flex-start;
          padding-top: 10px;
          padding-bottom: 8px;
          min-height: 56px;
          height: auto;
        }

        .champ-reg-accordion-trigger-label {
          flex: 1;
          min-width: 0;
          color: #a4a4b2;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-style: normal;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.128px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .champ-reg-accordion-trigger-label--filled {
          color: #ebebf2;
        }

        .champ-reg-accordion-trigger-value {
          position: absolute;
          left: 16px;
          right: 36px;
          bottom: 8px;
          color: rgba(255, 255, 255, 0.56);
          font-family: 'Inter', sans-serif;
          font-size: 13px;
          line-height: 16px;
          letter-spacing: -0.08px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          pointer-events: none;
        }

        .champ-reg-accordion-chevron {
          display: flex;
          flex-shrink: 0;
          align-self: center;
          align-items: center;
          justify-content: center;
          width: 16px;
          height: 16px;
          color: #a4a4b2;
          transition: transform 0.2s ease;
        }

        .champ-reg-accordion-chevron--open {
          transform: rotate(180deg);
        }

        .champ-reg-accordion-chevron svg {
          display: block;
          width: 16px;
          height: 16px;
        }

        .champ-reg-accordion-panel {
          width: 100%;
          max-width: 560px;
          background: rgba(79, 79, 89, 0.26);
          border-radius: 8px;
          overflow: hidden;
          box-sizing: border-box;
        }

        .champ-reg-accordion-option {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 14px 16px;
          box-sizing: border-box;
          cursor: pointer;
        }

        .champ-reg-accordion-option--immutable {
          cursor: default;
        }

        .champ-reg-accordion-checkbox {
          position: absolute;
          opacity: 0;
          width: 0;
          height: 0;
        }

        .champ-reg-accordion-option-box {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          width: 18px;
          height: 18px;
          flex-shrink: 0;
          padding: 4px;
          box-sizing: border-box;
          border-radius: 4px;
          border: 1.5px solid rgba(255, 255, 255, 0.35);
          background: transparent;
          color: #fff;
          transition: all 0.15s ease;
        }

        .champ-reg-accordion-option-box svg {
          display: block;
          width: 100%;
          height: 100%;
          opacity: 0;
          transition: opacity 0.15s ease;
        }

        .champ-reg-accordion-option:has(.champ-reg-accordion-checkbox:checked)
          .champ-reg-accordion-option-box {
          border-color: transparent;
          background: #6553c9;
        }

        .champ-reg-accordion-option:has(.champ-reg-accordion-checkbox:checked)
          .champ-reg-accordion-option-box svg {
          opacity: 1;
        }

        .champ-reg-accordion-option-label {
          color: #ebebf2;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.128px;
        }

        .champ-reg-accordion-option--immutable .champ-reg-accordion-option-label {
          color: rgba(235, 235, 242, 0.72);
        }

        .champ-reg-accordion-divider {
          width: 476px;
          max-width: calc(100% - 84px);
          height: 1px;
          margin: 0 auto;
          background: rgba(255, 255, 255, 0.08);
        }

        .champ-reg-form-error {
          margin: 16px 0 0;
          color: #fca5a5;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
        }

        @media (max-width: 767px) {
          .champ-reg-form-title {
            font-size: 40px;
            line-height: 1.1;
            letter-spacing: -0.8px;
            white-space: pre-line;
          }

          .champ-reg-form-subtitle {
            margin-top: 20px;
            font-size: 16px;
            line-height: 24px;
            letter-spacing: -0.128px;
            color: rgba(255, 255, 255, 0.72);
            white-space: pre-line;
          }

          .champ-reg-form-groups {
            margin-top: 30px;
          }

          .champ-reg-accordion-divider {
            width: 100%;
            max-width: 100%;
            margin: 0;
          }
        }
      `}</style>
    </div>
  )
}
