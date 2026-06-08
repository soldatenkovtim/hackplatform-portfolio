'use client'

import { useState, useEffect } from 'react'

interface StoredVotes {
  [topicId: string]: {
    vote: 'up' | 'down' | null
  }
}

const STORAGE_KEY = 'community-topic-votes'

export function useTopicInteractions(topicId: string) {
  const [userVote, setUserVote] = useState<'up' | 'down' | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Загружаем сохраненные голоса из localStorage
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const data: StoredVotes = JSON.parse(stored)
        const topicData = data[topicId]
        if (topicData) {
          setUserVote(topicData.vote || null)
        }
      }
    } catch (error) {
      console.error('Error loading topic votes:', error)
    }
    setIsLoaded(true)
  }, [topicId])

  const saveToStorage = (vote: 'up' | 'down' | null) => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      const data: StoredVotes = stored ? JSON.parse(stored) : {}
      data[topicId] = {
        vote,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch (error) {
      console.error('Error saving topic votes:', error)
    }
  }

  const setVote = (vote: 'up' | 'down' | null) => {
    setUserVote((prev) => {
      const newVote = prev === vote ? null : vote
      saveToStorage(newVote)
      return newVote
    })
  }

  return {
    userVote,
    setVote,
    isLoaded,
  }
}
