'use client'

import { createContext, useContext, useState, ReactNode } from 'react'

interface CookieSettingsContextType {
  isOpen: boolean
  openModal: () => void
  closeModal: () => void
}

const CookieSettingsContext = createContext<CookieSettingsContextType | undefined>(undefined)

export function CookieSettingsProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  const openModal = () => setIsOpen(true)
  const closeModal = () => setIsOpen(false)

  return (
    <CookieSettingsContext.Provider value={{ isOpen, openModal, closeModal }}>
      {children}
    </CookieSettingsContext.Provider>
  )
}

export function useCookieSettings() {
  const context = useContext(CookieSettingsContext)
  if (context === undefined) {
    throw new Error('useCookieSettings must be used within a CookieSettingsProvider')
  }
  return context
}
