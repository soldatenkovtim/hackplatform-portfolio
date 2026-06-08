'use client'

import { useState } from 'react'
import { ChevronUp, ChevronDown } from 'lucide-react'
import { usePostInteractions } from '../hooks/use-post-interactions'

interface PostVotesProps {
  postId: string
  initialUpvotes?: number
  initialDownvotes?: number
  onVoteChange?: (vote: 'up' | 'down' | null) => void
  compact?: boolean
  horizontal?: boolean // Горизонтальное отображение в некомпактном режиме
}

export function PostVotes({
  postId,
  initialUpvotes = 0,
  initialDownvotes = 0,
  onVoteChange,
  compact = false,
  horizontal = false,
}: PostVotesProps) {
  const { userVote, setVote, isLoaded } = usePostInteractions(postId)
  const [upvotes, setUpvotes] = useState(initialUpvotes)
  const [downvotes, setDownvotes] = useState(initialDownvotes)

  const handleVote = (e: React.MouseEvent, vote: 'up' | 'down') => {
    e.preventDefault()
    e.stopPropagation()
    if (!isLoaded) return

    const newVote = userVote === vote ? null : vote

    // Обновляем счетчики
    if (userVote === 'up') {
      setUpvotes((prev) => Math.max(0, prev - 1))
    } else if (userVote === 'down') {
      setDownvotes((prev) => Math.max(0, prev - 1))
    }

    if (newVote === 'up') {
      setUpvotes((prev) => prev + 1)
    } else if (newVote === 'down') {
      setDownvotes((prev) => prev + 1)
    }

    setVote(newVote)
    onVoteChange?.(newVote)
  }

  const score = upvotes - downvotes

  if (compact) {
    return (
      <div className="flex items-center gap-1">
        <button
          onClick={(e) => handleVote(e, 'up')}
          disabled={!isLoaded}
          className={`p-1.5 rounded transition-colors ${
            userVote === 'up'
              ? 'bg-primary/10 text-primary'
              : 'text-gray-500 hover:bg-gray-100'
          } disabled:opacity-50`}
          title="Полезно"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
        <span className="text-sm font-medium text-gray-700 min-w-[2ch] text-center">
          {score > 0 ? '+' : ''}
          {score}
        </span>
        <button
          onClick={(e) => handleVote(e, 'down')}
          disabled={!isLoaded}
          className={`p-1.5 rounded transition-colors ${
            userVote === 'down'
              ? 'bg-red-100 text-red-600'
              : 'text-gray-500 hover:bg-gray-100'
          } disabled:opacity-50`}
          title="Не полезно"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>
    )
  }

  // Горизонтальное отображение в некомпактном режиме
  if (horizontal) {
    return (
      <div className="flex items-center gap-3">
        {/* 1. Стрелка апвоута */}
        <button
          onClick={(e) => handleVote(e, 'up')}
          disabled={!isLoaded}
          className={`p-2 rounded-lg transition-colors ${
            userVote === 'up'
              ? 'bg-primary/10 text-primary'
              : 'text-gray-500 hover:bg-gray-100'
          } disabled:opacity-50`}
          title="Полезно"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
        {/* 2. Число (score) */}
        <span className="text-lg font-semibold text-gray-900">{score > 0 ? '+' : ''}{score}</span>
        {/* 3. Стрелка даунвоута */}
        <button
          onClick={(e) => handleVote(e, 'down')}
          disabled={!isLoaded}
          className={`p-2 rounded-lg transition-colors ${
            userVote === 'down'
              ? 'bg-red-100 text-red-600'
              : 'text-gray-500 hover:bg-gray-100'
          } disabled:opacity-50`}
          title="Не полезно"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
        {/* 4. Статистика */}
        <div className="text-xs text-gray-500 flex gap-2">
          <span>↑ {upvotes}</span>
          <span>↓ {downvotes}</span>
        </div>
      </div>
    )
  }

  // Вертикальное отображение (по умолчанию)
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={(e) => handleVote(e, 'up')}
        disabled={!isLoaded}
        className={`p-2 rounded-lg transition-colors ${
          userVote === 'up'
            ? 'bg-primary/10 text-primary'
            : 'text-gray-500 hover:bg-gray-100'
        } disabled:opacity-50`}
        title="Полезно"
      >
        <ChevronUp className="w-5 h-5" />
      </button>
      <span className="text-lg font-semibold text-gray-900">{score}</span>
      <button
        onClick={(e) => handleVote(e, 'down')}
        disabled={!isLoaded}
        className={`p-2 rounded-lg transition-colors ${
          userVote === 'down'
            ? 'bg-red-100 text-red-600'
            : 'text-gray-500 hover:bg-gray-100'
        } disabled:opacity-50`}
        title="Не полезно"
      >
        <ChevronDown className="w-5 h-5" />
      </button>
      <div className="text-xs text-gray-500 mt-1">
        <div>↑ {upvotes}</div>
        <div>↓ {downvotes}</div>
      </div>
    </div>
  )
}
