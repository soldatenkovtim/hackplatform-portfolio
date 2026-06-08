'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  COOKIE_PREFERENCES_STORAGE_KEY,
  DEFAULT_COOKIE_PREFERENCES,
  markCookieConsentAccepted,
} from './cookie-consent-storage'

export interface CookiePreferences {
  analytical: boolean
  marketing: boolean
  functional: boolean
}

function loadPreferences(): CookiePreferences {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_COOKIE_PREFERENCES }
  }
  try {
    const saved = localStorage.getItem(COOKIE_PREFERENCES_STORAGE_KEY)
    if (saved) {
      return JSON.parse(saved) as CookiePreferences
    }
  } catch {
    /* ignore */
  }
  return { ...DEFAULT_COOKIE_PREFERENCES }
}

export function useCookiePreferences() {
  const [preferences, setPreferences] = useState<CookiePreferences>({ ...DEFAULT_COOKIE_PREFERENCES })
  const [initialPreferences, setInitialPreferences] = useState<CookiePreferences>({
    ...DEFAULT_COOKIE_PREFERENCES,
  })
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const loaded = loadPreferences()
    setPreferences(loaded)
    setInitialPreferences(loaded)
    setReady(true)
  }, [])

  const hasChanges =
    ready &&
    (preferences.analytical !== initialPreferences.analytical ||
      preferences.marketing !== initialPreferences.marketing ||
      preferences.functional !== initialPreferences.functional)

  const toggle = useCallback((key: keyof CookiePreferences) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }))
  }, [])

  const resetToInitial = useCallback(() => {
    setPreferences(initialPreferences)
  }, [initialPreferences])

  const save = useCallback(() => {
    if (typeof window === 'undefined') return
    localStorage.setItem(COOKIE_PREFERENCES_STORAGE_KEY, JSON.stringify(preferences))
    markCookieConsentAccepted()
    setInitialPreferences(preferences)
  }, [preferences])

  return {
    ready,
    preferences,
    hasChanges,
    toggle,
    resetToInitial,
    save,
  }
}
