'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Inter_Tight, Inter } from '@/shared/lib/app-fonts'
import { Check } from 'lucide-react'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })
const inter = Inter({ subsets: ['latin', 'cyrillic'] })

interface InterestOption {
  id: string
  label: string
}

const interestOptions: InterestOption[] = [
  { id: 'all', label: 'All competitions' },
  { id: 'trading', label: 'Trading' },
  { id: 'it', label: 'IT' },
  { id: 'algo', label: 'Algo' },
  { id: 'design', label: 'Design' },
  { id: 'ml', label: 'ML Competition' },
]

function OnboardingContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams?.get('email') || ''
  const token = searchParams?.get('token') || ''
  
  const [selectedInterests, setSelectedInterests] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const allOptionIds = interestOptions.map(o => o.id)
  const specificOptions = interestOptions.filter(o => o.id !== 'all').map(o => o.id)
  
  const toggleInterest = (id: string) => {
    if (id === 'all') {
      if (selectedInterests.length === allOptionIds.length) {
        setSelectedInterests([])
      } else {
        setSelectedInterests(allOptionIds)
      }
    } else {
      setSelectedInterests(prev => {
        let newSelection: string[]
        if (prev.includes(id)) {
          newSelection = prev.filter(i => i !== id && i !== 'all')
        } else {
          newSelection = [...prev.filter(i => i !== 'all'), id]
          if (specificOptions.every(opt => newSelection.includes(opt))) {
            newSelection = allOptionIds
          }
        }
        return newSelection
      })
    }
  }

  const autoLogin = async () => {
    if (!token) {
      router.push('/auth?verified=true')
      return
    }

    try {
      const result = await signIn('verified-user', {
        email,
        token,
        redirect: false,
      })

      if (result?.ok) {
        router.push('/')
      } else {
        router.push('/auth?verified=true')
      }
    } catch (err) {
      router.push('/auth?verified=true')
    }
  }

  const handleSubmit = async () => {
    setLoading(true)

    try {
      await fetch('/api/auth/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          preferences: {
            interests: selectedInterests.length > 0 ? selectedInterests : ['all'],
          },
        }),
      })

      await autoLogin()
    } catch (err) {
      await autoLogin()
    }
  }

  const handleSkip = async () => {
    setLoading(true)
    await autoLogin()
  }

  return (
    <div className={`min-h-screen flex ${interTight.className}`} style={{ backgroundColor: '#000' }}>
      {/* Left side - Form */}
      <div className="w-full lg:w-1/2 flex flex-col items-start justify-start px-[134px] pt-[30px]" style={{ minHeight: '744px' }}>
        {/* Title */}
        <h1 
          className="text-[36px] text-white text-center w-full mb-2"
          style={{ letterSpacing: '-0.72px', lineHeight: '56px' }}
        >
          Sign up
        </h1>
        
        {/* Question */}
        <p 
          className={`text-[20px] text-white text-center w-full mb-8 ${inter.className}`}
          style={{ letterSpacing: '-0.4px', lineHeight: '34px' }}
        >
          What types of competitions are you most
          <br />
          interested in?
        </p>

        {/* Checkbox list */}
        <div 
          className="w-[504px] rounded-lg overflow-hidden"
          style={{ 
            backgroundColor: '#151519',
            boxShadow: '0px 0px 1px 0px rgba(0,0,0,0.24), 0px 5px 10px 0px rgba(0,0,0,0.32), 0px 15px 30px 0px rgba(0,0,0,0.32)',
            padding: '8px 4px',
          }}
        >
          {interestOptions.map((option, index) => (
            <div key={option.id}>
              <button
                onClick={() => toggleInterest(option.id)}
                className="w-full flex items-center gap-2 px-2 py-2 rounded-lg transition-colors hover:bg-white/5"
                style={{ height: '40px' }}
              >
                {/* Checkbox */}
                <div 
                  className="w-5 h-5 rounded flex items-center justify-center transition-all duration-200 flex-shrink-0"
                  style={{
                    backgroundColor: selectedInterests.includes(option.id) ? '#F9A605' : 'transparent',
                    border: selectedInterests.includes(option.id) ? 'none' : '2px solid #4F4F59',
                  }}
                >
                  {selectedInterests.includes(option.id) && (
                    <Check className="w-3 h-3 text-black" strokeWidth={3} />
                  )}
                </div>
                
                {/* Label */}
                <span 
                  className={`text-[14px] ${inter.className}`}
                  style={{ color: '#EBEBF2', letterSpacing: '-0.056px', lineHeight: '20px' }}
                >
                  {option.label}
                </span>
              </button>
              
              {/* Divider */}
              {index < interestOptions.length - 1 && (
                <div 
                  className="mx-[10px] h-px"
                  style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                />
              )}
            </div>
          ))}
        </div>

        {/* Buttons */}
        <div className="flex gap-4 mt-auto mb-[100px]" style={{ marginTop: '98px' }}>
          {/* Submit button */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="h-14 px-6 rounded-lg font-semibold text-[17px] text-white transition-all duration-200 disabled:opacity-50"
            style={{
              background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
              letterSpacing: '-0.204px',
              lineHeight: '24px',
            }}
            onMouseEnter={(e) => {
              if (!loading) e.currentTarget.style.opacity = '0.9'
            }}
            onMouseLeave={(e) => {
              if (!loading) e.currentTarget.style.opacity = '1'
            }}
          >
            {loading ? 'Submitting...' : 'Submit'}
          </button>

          {/* Skip button */}
          <button
            onClick={handleSkip}
            disabled={loading}
            className="h-14 px-6 rounded-lg font-semibold text-[17px] text-white transition-all duration-200 disabled:opacity-50"
            style={{
              backgroundColor: '#242127',
              letterSpacing: '-0.204px',
              lineHeight: '24px',
            }}
            onMouseEnter={(e) => {
              if (!loading) e.currentTarget.style.backgroundColor = '#2e2b32'
            }}
            onMouseLeave={(e) => {
              if (!loading) e.currentTarget.style.backgroundColor = '#242127'
            }}
          >
            Skip
          </button>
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

export default function OnboardingPage() {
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
      <OnboardingContent />
    </Suspense>
  )
}
