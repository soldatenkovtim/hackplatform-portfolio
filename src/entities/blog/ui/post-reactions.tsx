'use client'

import { useState } from 'react'
import { ThumbsUp, Heart, Lightbulb, HelpCircle, PartyPopper } from 'lucide-react'
import { ReactionType, BlogPostReactions } from '../types'
import { usePostInteractions } from '../hooks/use-post-interactions'

interface PostReactionsProps {
  postId: string
  initialReactions?: BlogPostReactions
  onReactionChange?: (reaction: ReactionType, isActive: boolean) => void
  compact?: boolean
}

const reactionConfig: Record<
  ReactionType,
  { icon: React.ComponentType<{ className?: string }>; label: string; color: string }
> = {
  like: { icon: ThumbsUp, label: 'Нравится', color: 'text-purple-600' },
  love: { icon: Heart, label: 'Люблю', color: 'text-red-500' },
  insightful: { icon: Lightbulb, label: 'Полезно', color: 'text-yellow-500' },
  helpful: { icon: HelpCircle, label: 'Помогло', color: 'text-green-600' },
  celebrate: { icon: PartyPopper, label: 'Празднуем', color: 'text-purple-500' },
}

export function PostReactions({
  postId,
  initialReactions = {
    like: 0,
    love: 0,
    insightful: 0,
    helpful: 0,
    celebrate: 0,
  },
  onReactionChange,
  compact = false,
}: PostReactionsProps) {
  const { userReactions, toggleReaction, isLoaded } = usePostInteractions(postId)
  const [reactions, setReactions] = useState<BlogPostReactions>(initialReactions)
  const [showPicker, setShowPicker] = useState(false)

  const handleReactionClick = (e: React.MouseEvent, reactionType: ReactionType) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isLoaded) return

    const isActive = userReactions.has(reactionType)
    toggleReaction(reactionType)

    setReactions((prev) => {
      const newReactions = { ...prev }
      if (isActive) {
        newReactions[reactionType] = Math.max(0, newReactions[reactionType] - 1)
      } else {
        newReactions[reactionType] = (newReactions[reactionType] || 0) + 1
      }
      return newReactions
    })

    onReactionChange?.(reactionType, !isActive)
    setShowPicker(false)
  }

  if (compact) {
    const totalReactions = Object.values(reactions).reduce((sum, count) => sum + count, 0)
    const activeReactions = Array.from(userReactions) as ReactionType[]

    return (
      <div className="flex items-center gap-2">
        <button
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            setShowPicker(!showPicker)
          }}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors text-sm"
        >
          {activeReactions.length > 0 ? (
            <>
              {activeReactions.map((reaction) => {
                const Icon = reactionConfig[reaction].icon
                return (
                  <Icon
                    key={reaction}
                    className={`w-4 h-4 ${reactionConfig[reaction].color}`}
                  />
                )
              })}
              <span className="text-gray-600">{totalReactions}</span>
            </>
          ) : (
            <>
              <PartyPopper className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">{totalReactions || 'Реакция'}</span>
            </>
          )}
        </button>

        {showPicker && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setShowPicker(false)}
            />
            <div className="relative z-20 bg-white rounded-lg shadow-lg p-2 flex gap-1 border border-gray-200">
              {Object.entries(reactionConfig).map(([type, config]) => {
                const Icon = config.icon
                const isActive = userReactions.has(type as ReactionType)
                return (
                  <button
                    key={type}
                    onClick={(e) => handleReactionClick(e, type as ReactionType)}
                    className={`p-2 rounded-lg hover:bg-gray-100 transition-colors ${
                      isActive ? 'bg-gray-100' : ''
                    }`}
                    title={config.label}
                  >
                    <Icon
                      className={`w-5 h-5 ${
                        isActive ? config.color : 'text-gray-500'
                      }`}
                    />
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {Object.entries(reactionConfig).map(([type, config]) => {
        const Icon = config.icon
        const count = reactions[type as ReactionType] || 0
        const isActive = userReactions.has(type as ReactionType)

        return (
          <button
            key={type}
            onClick={(e) => handleReactionClick(e, type as ReactionType)}
            disabled={!isLoaded}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
              isActive
                ? 'bg-gray-100 ' + config.color
                : 'bg-gray-50 hover:bg-gray-100 text-gray-600'
            } disabled:opacity-50`}
            title={config.label}
          >
            <Icon className={`w-4 h-4 ${isActive ? config.color : ''}`} />
            {count > 0 && (
              <span className="text-sm font-medium">{count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
