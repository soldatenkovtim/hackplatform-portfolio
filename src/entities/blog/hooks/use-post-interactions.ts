'use client'

import { useState, useEffect } from 'react'

interface StoredReactions {
  [postId: string]: {
    reactions: string[]
    vote: 'up' | 'down' | null
  }
}

const STORAGE_KEY = 'blog-post-interactions'

export function usePostInteractions(postId: string) {
  const [userReactions, setUserReactions] = useState<Set<string>>(new Set())
  const [userVote, setUserVote] = useState<'up' | 'down' | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Загружаем сохраненные реакции из localStorage
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const data: StoredReactions = JSON.parse(stored)
        const postData = data[postId]
        if (postData) {
          setUserReactions(new Set(postData.reactions || []))
          setUserVote(postData.vote || null)
        }
      }
    } catch (error) {
      console.error('Error loading interactions:', error)
    }
    setIsLoaded(true)
  }, [postId])

  const saveToStorage = (reactions: Set<string>, vote: 'up' | 'down' | null) => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      const data: StoredReactions = stored ? JSON.parse(stored) : {}
      data[postId] = {
        reactions: Array.from(reactions),
        vote,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch (error) {
      console.error('Error saving interactions:', error)
    }
  }

  const toggleReaction = (reactionType: string) => {
    setUserReactions((prev) => {
      const newReactions = new Set(prev)
      if (newReactions.has(reactionType)) {
        newReactions.delete(reactionType)
      } else {
        newReactions.add(reactionType)
      }
      saveToStorage(newReactions, userVote)
      return newReactions
    })
  }

  const setVote = (vote: 'up' | 'down' | null) => {
    setUserVote((prev) => {
      const newVote = prev === vote ? null : vote
      saveToStorage(userReactions, newVote)
      return newVote
    })
  }

  return {
    userReactions,
    userVote,
    toggleReaction,
    setVote,
    isLoaded,
  }
}
