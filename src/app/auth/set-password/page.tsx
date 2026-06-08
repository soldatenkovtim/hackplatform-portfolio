'use client'

import { useState, Suspense } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Inter_Tight, Inter } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })
const inter = Inter({ subsets: ['latin', 'cyrillic'] })

function SetPasswordContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams?.get('email') || ''
  const token = searchParams?.get('token') || ''
  
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const isFormValid = password.length >= 6 && password === confirmPassword

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    
    setLoading(true)
    setError('')
    
    try {
      const response = await fetch('/api/auth/set-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, token }),
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        setError(data.error || 'Error setting password')
        setLoading(false)
        return
      }
      
      const { saveStoredSecuritySettingsForEmail, clearLegacySecuritySettingsStorage } =
        await import('@/shared/lib/security-settings-storage')
      clearLegacySecuritySettingsStorage()
      saveStoredSecuritySettingsForEmail(email, {
        passwordEnabled: true,
        passwordLastChanged: new Date().toISOString(),
      })

      if (token) {
        router.push(`/auth/onboarding?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`)
        return
      }

      const signInResult = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (signInResult?.error) {
        setError(signInResult.error || 'Password saved, but sign-in failed. Please sign in manually.')
        setLoading(false)
        return
      }

      router.push('/profile')
    } catch (err) {
      setError('Error setting password')
      setLoading(false)
    }
  }

  if (!email) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${interTight.className}`} style={{ backgroundColor: '#000' }}>
        <div className="text-center">
          <p className="text-white/60 mb-4">Email not specified</p>
          <Link 
            href="/auth?mode=register"
            className="text-[#F5A623] hover:text-[#FFB84D] transition-colors"
          >
            Back to registration
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen flex ${interTight.className}`} style={{ backgroundColor: '#000' }}>
      {/* Left side - Form */}
      <div className="w-full lg:w-1/2 relative" style={{ minHeight: '744px' }}>
        {/* Back button */}
        <Link 
          href="/auth?mode=register"
          className="absolute left-10 top-20 flex items-center justify-center px-6 py-4 rounded-lg transition-colors"
          style={{ backgroundColor: '#242127' }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2e2b32'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#242127'}
        >
          <span 
            className={`text-[17px] font-semibold text-white ${inter.className}`}
            style={{ letterSpacing: '-0.204px', lineHeight: '24px' }}
          >
            Back
          </span>
        </Link>

        {/* Content */}
        <div className="flex flex-col items-center justify-center h-full px-8 pt-32">
          {/* Title */}
          <h1 
            className="text-[36px] text-white text-center mb-2"
            style={{ letterSpacing: '-0.72px', lineHeight: '56px' }}
          >
            Create a password
          </h1>
          
          {/* Subtitle */}
          <p 
            className={`text-[20px] text-white text-center mb-10 ${inter.className}`}
            style={{ letterSpacing: '-0.4px', lineHeight: '34px', color: 'rgba(255, 255, 255, 0.56)' }}
          >
            At least 6 characters
          </p>

          {/* Error message */}
          {error && (
            <div 
              className="mb-6 px-4 py-3 rounded-lg text-sm text-center w-full max-w-[400px]"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                color: '#FCA5A5',
              }}
            >
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="w-full max-w-[400px] space-y-5">
            {/* Password field */}
            <div>
              <label 
                className="block text-[13px] font-medium mb-2"
                style={{ color: 'rgba(255, 255, 255, 0.5)' }}
              >
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError('') }}
                placeholder="Enter password"
                required
                minLength={6}
                className="w-full h-14 px-4 rounded-lg text-[15px] transition-all duration-200 outline-none"
                style={{
                  backgroundColor: '#0D0D0D',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: '#FFFFFF',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.border = '1px solid transparent'
                  e.currentTarget.style.background = 'linear-gradient(#0D0D0D, #0D0D0D) padding-box, linear-gradient(90deg, #FDB938 6.62%, #DE6D4B 53.31%, #A55AFF 100%) border-box'
                  const label = e.currentTarget.previousElementSibling as HTMLElement
                  if (label) label.style.color = '#FDB938'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.border = '1px solid rgba(255, 255, 255, 0.2)'
                  e.currentTarget.style.background = '#0D0D0D'
                  const label = e.currentTarget.previousElementSibling as HTMLElement
                  if (label) label.style.color = 'rgba(255, 255, 255, 0.5)'
                }}
              />
            </div>

            {/* Confirm Password field */}
            <div>
              <label 
                className="block text-[13px] font-medium mb-2"
                style={{ color: 'rgba(255, 255, 255, 0.5)' }}
              >
                Confirm password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setError('') }}
                placeholder="Repeat password"
                required
                minLength={6}
                className="w-full h-14 px-4 rounded-lg text-[15px] transition-all duration-200 outline-none"
                style={{
                  backgroundColor: '#0D0D0D',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: '#FFFFFF',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.border = '1px solid transparent'
                  e.currentTarget.style.background = 'linear-gradient(#0D0D0D, #0D0D0D) padding-box, linear-gradient(90deg, #FDB938 6.62%, #DE6D4B 53.31%, #A55AFF 100%) border-box'
                  const label = e.currentTarget.previousElementSibling as HTMLElement
                  if (label) label.style.color = '#FDB938'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.border = '1px solid rgba(255, 255, 255, 0.2)'
                  e.currentTarget.style.background = '#0D0D0D'
                  const label = e.currentTarget.previousElementSibling as HTMLElement
                  if (label) label.style.color = 'rgba(255, 255, 255, 0.5)'
                }}
              />
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading || !isFormValid}
              className="w-full h-14 rounded-lg font-medium text-[15px] transition-all duration-200 disabled:opacity-50 mt-8"
              style={{
                background: isFormValid 
                  ? 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)'
                  : 'rgba(255, 255, 255, 0.1)',
                border: isFormValid ? 'none' : '1px solid rgba(255, 255, 255, 0.2)',
                color: '#FFFFFF',
              }}
              onMouseEnter={(e) => { 
                if (!loading && isFormValid) {
                  e.currentTarget.style.opacity = '0.9'
                }
              }}
              onMouseLeave={(e) => { 
                if (!loading && isFormValid) {
                  e.currentTarget.style.opacity = '1'
                }
              }}
            >
              {loading ? 'Saving...' : 'Continue'}
            </button>
          </form>
        </div>
      </div>

      {/* Right side - Hero image */}
      <div 
        className="hidden lg:block w-1/2 relative overflow-hidden"
        style={{ backgroundColor: '#000' }}
      >
        <div
          style={{
            position: 'absolute',
            width: '150%',
            height: '100%',
            left: 'calc(-25% + 200px)',
            top: 0,
            transform: 'scaleY(-1) rotate(180deg)',
          }}
        >
          <img 
            src="/competitions/hero-sphere.webp"
            alt=""
            style={{
              position: 'absolute',
              width: '126.36%',
              height: '107.7%',
              left: '-26.36%',
              top: '-3.85%',
              maxWidth: 'none',
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default function SetPasswordPage() {
  return (
    <Suspense fallback={
      <div 
        className="min-h-screen flex items-center justify-center" 
        style={{ backgroundColor: '#000' }}
      >
        <div className="text-white text-[15px]" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
          Loading...
        </div>
      </div>
    }>
      <SetPasswordContent />
    </Suspense>
  )
}
