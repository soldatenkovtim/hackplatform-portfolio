'use client'

import { useState, useCallback, useEffect, useMemo } from 'react'
import { X } from 'lucide-react'
import { Competition } from '../types'
import type { CompetitionRatingCriterion } from '../types'
import {
  getCompetitionRatingCriteria,
  scoreToDisplayValue,
  displayValueToScore,
} from '../lib/rating-criteria'
import { useIsMobileViewport, useRatingStarScale } from '../lib/use-rating-star-scale'

export interface RatingFormData {
  scores: Record<string, number>
  comment: string
}

interface CompetitionRatingModalProps {
  competition: Competition
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: RatingFormData) => Promise<void>
  initialData?: Partial<RatingFormData>
  isSubmitting?: boolean
  mode?: 'competition' | 'tool'
}

interface StarRatingProps {
  label: string
  value: number
  onChange: (value: number) => void
  leftLabel: string
  rightLabel: string
  maxStars: 5 | 10
  variant?: 'desktop' | 'mobile'
}

function StarIcon({ filled, hovered, size = 25 }: { filled: boolean; hovered: boolean; size?: number }) {
  if (filled || hovered) {
    return (
      <svg width={size} height={size} viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M12.5 2L15.09 9.26L22.5 9.74L17.07 14.32L18.68 22L12.5 18.27L6.32 22L7.93 14.32L2.5 9.74L9.91 9.26L12.5 2Z"
          fill={hovered ? '#FFD700' : '#FEDA3B'}
          stroke={hovered ? '#FFD700' : '#FEDA3B'}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  return (
    <svg width={size - 4} height={size - 5} viewBox="0 0 21 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M10.5 1L13.09 7.26L19.5 7.74L14.57 11.82L16.18 18.5L10.5 15.27L4.82 18.5L6.43 11.82L1.5 7.74L7.91 7.26L10.5 1Z"
        stroke="rgba(255, 255, 255, 0.28)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  )
}

function StarRating({
  label,
  value,
  onChange,
  leftLabel,
  rightLabel,
  maxStars,
  variant = 'desktop',
}: StarRatingProps) {
  const [hoveredStar, setHoveredStar] = useState<number | null>(null)
  const isMobile = variant === 'mobile'

  const displayScore = scoreToDisplayValue(value, maxStars)
  const filledStars = Math.round(displayScore)

  const handleStarClick = (starIndex: number) => {
    onChange(displayValueToScore(starIndex + 1, maxStars))
  }

  if (isMobile) {
    return (
      <div className="champ-rating-mobile-block">
        <div className="champ-rating-mobile-block-head">
          <span className="champ-rating-mobile-label">{label}</span>
        </div>

        <div
          className="champ-rating-mobile-stars"
          onMouseLeave={() => setHoveredStar(null)}
        >
          {Array.from({ length: maxStars }, (_, i) => {
            const isFilled = i < filledStars
            const isHovered = hoveredStar !== null && i <= hoveredStar

            return (
              <button
                key={i}
                type="button"
                onClick={() => handleStarClick(i)}
                onMouseEnter={() => setHoveredStar(i)}
                className="champ-rating-mobile-star-btn"
                aria-label={`${i + 1} из ${maxStars}`}
              >
                <StarIcon filled={isFilled} hovered={isHovered && !isFilled} size={28} />
              </button>
            )
          })}
        </div>

        <div className="champ-rating-mobile-edge-labels">
          <span>{leftLabel.toLowerCase()}</span>
          <span>{rightLabel.toLowerCase()}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex items-center justify-between w-full">
        <span
          className="font-medium text-sm leading-5 tracking-[-0.15px]"
          style={{ color: '#FFFFFF' }}
        >
          {label}
        </span>
        <span
          className="font-normal text-xs leading-4 tabular-nums"
          style={{ color: 'rgba(255, 255, 255, 0.72)' }}
        >
          {displayScore}/{maxStars}
        </span>
      </div>

      <div
        className="flex items-center justify-between w-full"
        onMouseLeave={() => setHoveredStar(null)}
      >
        {Array.from({ length: maxStars }, (_, i) => {
          const isFilled = i < filledStars
          const isHovered = hoveredStar !== null && i <= hoveredStar

          return (
            <button
              key={i}
              type="button"
              onClick={() => handleStarClick(i)}
              onMouseEnter={() => setHoveredStar(i)}
              className="p-0 transition-transform hover:scale-110 cursor-pointer"
              style={{ background: 'none', border: 'none' }}
            >
              <StarIcon filled={isFilled} hovered={isHovered && !isFilled} />
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between w-full">
        <span
          className="font-medium text-[10px] leading-[15px] tracking-[0.62px] uppercase"
          style={{ color: '#71717a' }}
        >
          {leftLabel}
        </span>
        <span
          className="font-medium text-[10px] leading-[15px] tracking-[0.62px] uppercase"
          style={{ color: '#71717a' }}
        >
          {rightLabel}
        </span>
      </div>
    </div>
  )
}

function buildDefaultScores(
  criteria: CompetitionRatingCriterion[],
  initial?: Partial<RatingFormData>,
): Record<string, number> {
  const scores: Record<string, number> = {}
  for (const c of criteria) {
    scores[c.id] = initial?.scores?.[c.id] ?? 0
  }
  return scores
}

function isRatingFormComplete(
  criteria: CompetitionRatingCriterion[],
  scores: Record<string, number>,
): boolean {
  return criteria.every((c) => (scores[c.id] ?? 0) > 0)
}

interface RatingFormBodyProps {
  criteria: CompetitionRatingCriterion[]
  formData: RatingFormData
  setFormData: React.Dispatch<React.SetStateAction<RatingFormData>>
  maxStars: 5 | 10
  variant: 'desktop' | 'mobile'
}

function RatingFormBody({ criteria, formData, setFormData, maxStars, variant }: RatingFormBodyProps) {
  return (
    <>
      {criteria.map((criterion) => (
        <StarRating
          key={criterion.id}
          label={criterion.label}
          value={formData.scores[criterion.id] ?? 0}
          onChange={(value) =>
            setFormData((prev) => ({
              ...prev,
              scores: { ...prev.scores, [criterion.id]: value },
            }))
          }
          leftLabel={criterion.leftLabel ?? 'Плохо'}
          rightLabel={criterion.rightLabel ?? 'Отлично'}
          maxStars={maxStars}
          variant={variant}
        />
      ))}

      {variant === 'mobile' ? (
        <div className="champ-rating-mobile-comment">
          <span className="champ-rating-mobile-label">Свой комментарий</span>
          <textarea
            value={formData.comment}
            onChange={(e) => setFormData((prev) => ({ ...prev, comment: e.target.value }))}
            placeholder="Напишите ваш отзыв..."
            rows={4}
            className="champ-rating-mobile-textarea"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-3 w-full">
          <span
            className="font-medium text-sm leading-5 tracking-[-0.15px]"
            style={{ color: '#FFFFFF' }}
          >
            Свой комментарий
          </span>
          <input
            type="text"
            value={formData.comment}
            onChange={(e) => setFormData((prev) => ({ ...prev, comment: e.target.value }))}
            placeholder="Напишите ваш отзыв..."
            className="w-full px-4 py-4 rounded-lg text-base leading-6 tracking-[-0.13px] outline-none transition-all focus:ring-1 focus:ring-white/20"
            style={{
              backgroundColor: 'rgba(79, 79, 89, 0.26)',
              color: '#FFFFFF',
            }}
          />
        </div>
      )}
    </>
  )
}

function MobileCompetitionRatingModal({
  title,
  isSubmitting,
  canSubmit,
  onClose,
  onSubmit,
  criteria,
  formData,
  setFormData,
  maxStars,
}: {
  title: string
  isSubmitting: boolean
  canSubmit: boolean
  onClose: () => void
  onSubmit: () => Promise<void>
  criteria: CompetitionRatingCriterion[]
  formData: RatingFormData
  setFormData: React.Dispatch<React.SetStateAction<RatingFormData>>
  maxStars: 5 | 10
}) {
  return (
    <div className="champ-rating-mobile-backdrop" role="dialog" aria-modal="true">
      <div className="champ-rating-mobile-sheet">
        <header className="champ-rating-mobile-header">
          <h2 className="champ-rating-mobile-title">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="champ-rating-mobile-close"
            aria-label="Close"
          >
            <X className="w-5 h-5" strokeWidth={2} />
          </button>
        </header>

        <div className="champ-rating-mobile-scroll">
          <div className="champ-rating-mobile-form">
            <RatingFormBody
              criteria={criteria}
              formData={formData}
              setFormData={setFormData}
              maxStars={maxStars}
              variant="mobile"
            />
          </div>
        </div>

        <footer className="champ-rating-mobile-footer">
          <button type="button" className="champ-rating-mobile-btn-back" onClick={onClose}>
            Back
          </button>
          <button
            type="button"
            className="champ-rating-mobile-btn-submit"
            disabled={isSubmitting || !canSubmit}
            onClick={() => void onSubmit()}
          >
            {isSubmitting ? 'Отправка…' : 'Submit'}
          </button>
        </footer>
      </div>

      <style jsx global>{`
        .champ-rating-mobile-backdrop {
          position: fixed;
          inset: 0;
          z-index: 60;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          background: rgba(0, 0, 0, 0.75);
        }

        .champ-rating-mobile-sheet {
          display: flex;
          flex-direction: column;
          max-height: 100dvh;
          height: 100%;
          background: #151519;
          border-radius: 16px 16px 0 0;
          overflow: hidden;
        }

        .champ-rating-mobile-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
          padding: 16px 20px;
          background: rgba(255, 255, 255, 0.04);
        }

        .champ-rating-mobile-title {
          margin: 0;
          color: #ffffff;
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 500;
          line-height: 24px;
          letter-spacing: -0.068px;
        }

        .champ-rating-mobile-close {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 10px;
          background: transparent;
          color: rgba(255, 255, 255, 0.72);
          cursor: pointer;
        }

        .champ-rating-mobile-scroll {
          flex: 1;
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
          background: #151519;
        }

        .champ-rating-mobile-form {
          display: flex;
          flex-direction: column;
          gap: 28px;
          padding: 24px 20px 16px;
        }

        .champ-rating-mobile-block {
          display: flex;
          flex-direction: column;
        }

        .champ-rating-mobile-block-head {
          display: flex;
          align-items: center;
          margin-bottom: 20px;
        }

        .champ-rating-mobile-label {
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: -0.15px;
        }

        .champ-rating-mobile-stars {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          margin-bottom: 12px;
        }

        .champ-rating-mobile-star-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2px;
          border: none;
          background: none;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }

        .champ-rating-mobile-edge-labels {
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: #71717a;
          font-family: 'Inter', sans-serif;
          font-size: 10px;
          font-weight: 500;
          line-height: 15px;
          letter-spacing: 0.62px;
          text-transform: lowercase;
        }

        .champ-rating-mobile-comment {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .champ-rating-mobile-textarea {
          width: 100%;
          min-height: 120px;
          resize: none;
          overflow: auto;
          border: none;
          border-radius: 12px;
          padding: 16px;
          background: rgba(79, 79, 89, 0.26);
          color: #fff;
          font-family: 'Inter', sans-serif;
          font-size: 16px;
          font-weight: 400;
          line-height: 24px;
          letter-spacing: -0.13px;
          outline: none;
          -webkit-appearance: none;
          appearance: none;
        }

        .champ-rating-mobile-textarea::placeholder {
          color: rgba(255, 255, 255, 0.35);
        }

        .champ-rating-mobile-textarea:focus {
          box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.12);
        }

        .champ-rating-mobile-footer {
          display: flex;
          flex-shrink: 0;
          gap: 12px;
          padding: 12px 20px calc(12px + env(safe-area-inset-bottom, 0px));
          background: #151519;
        }

        .champ-rating-mobile-btn-back,
        .champ-rating-mobile-btn-submit {
          flex: 1;
          min-height: 48px;
          border: none;
          border-radius: 10px;
          font-family: 'Inter', sans-serif;
          font-size: 15px;
          font-weight: 500;
          line-height: 20px;
          letter-spacing: -0.06px;
          cursor: pointer;
        }

        .champ-rating-mobile-btn-back {
          background: #ffffff;
          color: #000000;
        }

        .champ-rating-mobile-btn-submit {
          background: linear-gradient(
            -29deg,
            #feda3b 2.67%,
            #ef5541 38.9%,
            #801fdb 77.17%,
            #7e2a89 98.46%
          );
          color: #fff;
        }

        .champ-rating-mobile-btn-submit:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  )
}

function DesktopCompetitionRatingModal({
  title,
  isSubmitting,
  canSubmit,
  onClose,
  onSubmit,
  criteria,
  formData,
  setFormData,
  maxStars,
  handleBackdropClick,
}: {
  title: string
  isSubmitting: boolean
  canSubmit: boolean
  onClose: () => void
  onSubmit: () => Promise<void>
  criteria: CompetitionRatingCriterion[]
  formData: RatingFormData
  setFormData: React.Dispatch<React.SetStateAction<RatingFormData>>
  maxStars: 5 | 10
  handleBackdropClick: (e: React.MouseEvent<HTMLDivElement>) => void
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(6px)',
      }}
      onClick={handleBackdropClick}
    >
      <div
        className="w-full max-w-[512px] rounded-2xl overflow-hidden max-h-[calc(100vh-32px)] flex flex-col"
        style={{
          backgroundColor: '#151519',
          boxShadow: '0px 25px 50px -12px rgba(0, 0, 0, 0.25)',
        }}
      >
        <div
          className="flex items-center justify-between px-6 h-[69px] shrink-0"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.04)' }}
        >
          <h2
            className="font-medium text-lg leading-7 tracking-[-0.44px]"
            style={{ color: '#FFFFFF' }}
          >
            {title}
          </h2>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-[10px] flex items-center justify-center transition-colors hover:bg-white/10"
            aria-label="Close"
          >
            <X className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
          </button>
        </div>

        <div className="flex flex-col gap-[26px] overflow-y-auto min-h-0">
          <div className="flex flex-col gap-6 pt-6 px-6">
            <RatingFormBody
              criteria={criteria}
              formData={formData}
              setFormData={setFormData}
              maxStars={maxStars}
              variant="desktop"
            />
          </div>

          <div
            className="flex items-center justify-end gap-3 px-6 py-4 h-[88px] shrink-0"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.04)' }}
          >
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg font-medium text-sm leading-5 tracking-[-0.06px] transition-colors hover:opacity-80"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                color: '#FFFFFF',
              }}
            >
              Close
            </button>
            <button
              onClick={() => void onSubmit()}
              disabled={isSubmitting || !canSubmit}
              className="px-4 py-2.5 rounded-lg font-medium text-sm leading-5 tracking-[-0.06px] transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background:
                  'linear-gradient(-29deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                color: '#FFFFFF',
              }}
            >
              {isSubmitting ? 'Сохранение...' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function CompetitionRatingModal({
  competition,
  isOpen,
  onClose,
  onSubmit,
  initialData,
  isSubmitting = false,
  mode = 'tool',
}: CompetitionRatingModalProps) {
  const criteria = useMemo(() => getCompetitionRatingCriteria(competition), [competition])
  const maxStars = useRatingStarScale()
  const isMobile = useIsMobileViewport()

  const [formData, setFormData] = useState<RatingFormData>(() => ({
    scores: buildDefaultScores(criteria, initialData),
    comment: initialData?.comment ?? '',
  }))

  useEffect(() => {
    if (!isOpen) return
    setFormData({
      scores: buildDefaultScores(criteria, initialData),
      comment: initialData?.comment ?? '',
    })
  }, [isOpen, criteria, initialData])

  const canSubmit = isRatingFormComplete(criteria, formData.scores)

  const handleSubmit = useCallback(async () => {
    if (!isRatingFormComplete(criteria, formData.scores)) return
    await onSubmit(formData)
  }, [criteria, formData, onSubmit])

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) {
        onClose()
      }
    },
    [onClose],
  )

  if (!isOpen) return null

  const title = mode === 'competition' ? 'Оценка соревнования' : 'Оценка инструмента'

  if (isMobile) {
    return (
      <MobileCompetitionRatingModal
        title={title}
        isSubmitting={isSubmitting}
        canSubmit={canSubmit}
        onClose={onClose}
        onSubmit={handleSubmit}
        criteria={criteria}
        formData={formData}
        setFormData={setFormData}
        maxStars={maxStars}
      />
    )
  }

  return (
    <DesktopCompetitionRatingModal
      title={title}
      isSubmitting={isSubmitting}
      canSubmit={canSubmit}
      onClose={onClose}
      onSubmit={handleSubmit}
      criteria={criteria}
      formData={formData}
      setFormData={setFormData}
      maxStars={maxStars}
      handleBackdropClick={handleBackdropClick}
    />
  )
}
