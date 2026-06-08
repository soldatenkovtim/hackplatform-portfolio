'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import Image from 'next/image'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  MapPin, 
  Loader2,
  X,
} from 'lucide-react'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface UserProfile {
  id: string
  name: string
  username?: string
  email?: string
  phone?: string | null
  avatar?: string | null
  position?: string | null
  company?: string | null
  city?: string | null
  bio?: string | null
  career?: string | null
  createdAt: string
  lastSeenAt?: string
  karma?: number
  isVerified?: boolean
}

export default function CareerPage() {
  const params = useParams()
  const rawUsername = params?.username
  const username = (Array.isArray(rawUsername) ? rawUsername[0] : rawUsername) ?? ''
  const { data: session } = useSession()
  
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isOwnProfile, setIsOwnProfile] = useState(false)

  // Editing states
  const [isEditingBio, setIsEditingBio] = useState(false)
  const [editingBio, setEditingBio] = useState('')
  const [isSavingBio, setIsSavingBio] = useState(false)

  const [isEditingCareer, setIsEditingCareer] = useState(false)
  const [editingCareer, setEditingCareer] = useState('')
  const [isSavingCareer, setIsSavingCareer] = useState(false)

  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [editingName, setEditingName] = useState('')
  const [editingPosition, setEditingPosition] = useState('')
  const [editingCompany, setEditingCompany] = useState('')
  const [editingCity, setEditingCity] = useState('')
  const [isSavingProfile, setIsSavingProfile] = useState(false)

  const [isEditingContacts, setIsEditingContacts] = useState(false)
  const [editingPhone, setEditingPhone] = useState('')
  const [isSavingContacts, setIsSavingContacts] = useState(false)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true)
        const res = await fetch(`/api/profile?username=${encodeURIComponent(username)}`)
        
        if (!res.ok) {
          if (res.status === 404) {
            setError('Пользователь не найден')
          } else {
            setError('Error загрузки профиля')
          }
          return
        }
        
        const data = await res.json()
        setProfile(data)
        
        if (session?.user?.email === data.email || 
            (session?.user as any)?.id === data.id ||
            session?.user?.name === data.username) {
          setIsOwnProfile(true)
        }
      } catch (err) {
        setError('Error загрузки профиля')
      } finally {
        setIsLoading(false)
      }
    }

    if (username) {
      fetchProfile()
    }
  }, [username, session])

  const handleSaveBio = async () => {
    if (!profile) return
    setIsSavingBio(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio: editingBio.trim() || null }),
      })
      if (res.ok) {
        const updated = await res.json()
        setProfile(updated)
        setIsEditingBio(false)
      }
    } catch (error) {
      console.error('Error saving bio:', error)
    } finally {
      setIsSavingBio(false)
    }
  }

  const handleSaveCareer = async () => {
    if (!profile) return
    setIsSavingCareer(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ career: editingCareer.trim() || null }),
      })
      if (res.ok) {
        const updated = await res.json()
        setProfile(updated)
        setIsEditingCareer(false)
      }
    } catch (error) {
      console.error('Error saving career:', error)
    } finally {
      setIsSavingCareer(false)
    }
  }

  const handleSaveProfile = async () => {
    if (!profile) return
    setIsSavingProfile(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: editingName.trim() || profile.name,
          position: editingPosition.trim() || null,
          company: editingCompany.trim() || null,
          city: editingCity.trim() || null,
        }),
      })
      if (res.ok) {
        const updated = await res.json()
        setProfile(updated)
        setIsEditingProfile(false)
      }
    } catch (error) {
      console.error('Error saving profile:', error)
    } finally {
      setIsSavingProfile(false)
    }
  }

  const handleSaveContacts = async () => {
    if (!profile) return
    setIsSavingContacts(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: editingPhone.trim() || null }),
      })
      if (res.ok) {
        const updated = await res.json()
        setProfile(updated)
        setIsEditingContacts(false)
      }
    } catch (error) {
      console.error('Error saving contacts:', error)
    } finally {
      setIsSavingContacts(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <Loader2 className="w-8 h-8 animate-spin text-white/50" />
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-black gap-4">
        <p className="text-white/70 text-lg">{error || 'Profile не найден'}</p>
        <Link 
          href="/"
          className="text-[#CCFF00] hover:underline flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Вернуться на главную
        </Link>
      </div>
    )
  }

  const hasCareerInfo = profile.career
  const hasContactInfo = profile.phone || profile.email

  return (
    <div className="min-h-screen bg-black pb-16">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div 
            className="absolute w-[1059px] h-[435px] left-1/2 top-[300px] -translate-x-1/2"
            style={{
              background: 'radial-gradient(50% 50% at 50% 50%, rgba(120, 99, 246, 0.15) 0%, transparent 100%)',
            }}
          />
          <div 
            className="absolute w-[505px] h-[207px] left-[20%] top-[100px]"
            style={{
              background: 'radial-gradient(50% 50% at 50% 50%, rgba(204, 255, 0, 0.08) 0%, transparent 100%)',
            }}
          />
        </div>
        
        <div className="relative z-10 max-w-[1130px] mx-auto px-4 sm:px-6 pt-24 sm:pt-28 flex flex-col gap-8 sm:gap-12">
          <Link 
            href={isOwnProfile ? '/profile' : '/'}
            className="flex items-center gap-2 text-white/70 hover:text-white transition-colors w-fit"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>{isOwnProfile ? 'Вернуться в профиль' : 'На главную'}</span>
          </Link>

          {/* Profile Header Card */}
          <div 
            className="rounded-lg p-6 sm:p-10 flex flex-col gap-5"
            style={{ backgroundColor: '#151519' }}
          >
            <div className="flex flex-col sm:flex-row gap-6 sm:gap-9 items-start">
              <div className="w-[80px] h-[80px] sm:w-[95px] sm:h-[95px] rounded-lg overflow-hidden flex-shrink-0 bg-white/10">
                {profile.avatar ? (
                  <Image
                    src={profile.avatar}
                    alt={profile.name || ''}
                    width={95}
                    height={95}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/50 text-3xl font-medium">
                    {profile.name?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                )}
              </div>
              
              <div className="flex flex-col gap-1.5 flex-1 w-full">
                {isEditingProfile ? (
                  <div className="flex flex-col gap-4 w-full">
                    <div className="flex flex-col gap-2">
                      <label className="text-sm text-white/50">Имя</label>
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        placeholder="Ваше имя"
                        className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:border-white/30"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-sm text-white/50">Должность</label>
                      <input
                        type="text"
                        value={editingPosition}
                        onChange={(e) => setEditingPosition(e.target.value)}
                        placeholder="Например: UX/UI дизайнер"
                        className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:border-white/30"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-sm text-white/50">Компания</label>
                      <input
                        type="text"
                        value={editingCompany}
                        onChange={(e) => setEditingCompany(e.target.value)}
                        placeholder="Название компании"
                        className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:border-white/30"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-sm text-white/50">Город</label>
                      <input
                        type="text"
                        value={editingCity}
                        onChange={(e) => setEditingCity(e.target.value)}
                        placeholder="Ваш город"
                        className="w-full p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:border-white/30"
                      />
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                      <button
                        onClick={handleSaveProfile}
                        disabled={isSavingProfile}
                        className="px-4 py-2 rounded-lg font-medium text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                        style={{ background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)' }}
                      >
                        {isSavingProfile ? 'Сохранение...' : 'Save'}
                      </button>
                      <button
                        onClick={() => setIsEditingProfile(false)}
                        disabled={isSavingProfile}
                        className="px-4 py-2 rounded-lg font-medium text-sm text-white/70 hover:text-white transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between">
                      <h1 className={`${interTight.className} text-[24px] sm:text-[28px] font-medium leading-8 tracking-[-0.5px] text-white`}>
                        {profile.name || 'Без имени'}
                      </h1>
                      {isOwnProfile && (
                        <button 
                          onClick={() => {
                            setEditingName(profile.name || '')
                            setEditingPosition(profile.position || '')
                            setEditingCompany(profile.company || '')
                            setEditingCity(profile.city || '')
                            setIsEditingProfile(true)
                          }}
                          className="text-[17px] leading-6 tracking-[-0.17px] hover:text-white transition-colors"
                          style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                        >
                          Изменить
                        </button>
                      )}
                    </div>
                    
                    {profile.position ? (
                      <p className="text-[17px] leading-6 tracking-[-0.17px]" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                        {profile.position}
                        {profile.company && `, ${profile.company}`}
                      </p>
                    ) : isOwnProfile && (
                      <p className="text-[17px] leading-6 tracking-[-0.17px] italic" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>
                        Нажмите «Изменить», чтобы добавить должность
                      </p>
                    )}
                    
                    {profile.city && (
                      <div className="flex items-center gap-2 mt-1">
                        <MapPin className="w-4 h-4" style={{ color: 'rgba(255, 255, 255, 0.5)' }} />
                        <span className="text-[15px] leading-6" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                          {profile.city}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
            
            {/* О себе section */}
            <div className="flex flex-col gap-4 mt-3">
              <div className="flex items-center justify-between">
                <h2 className={`${interTight.className} text-[24px] sm:text-[28px] font-medium leading-8 tracking-[-0.5px] text-white`}>
                  О себе
                </h2>
                {isOwnProfile && !isEditingBio && (
                  <button 
                    onClick={() => {
                      setEditingBio(profile.bio || '')
                      setIsEditingBio(true)
                    }}
                    className="text-[17px] leading-6 tracking-[-0.17px] hover:text-white transition-colors"
                    style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                  >
                    Изменить
                  </button>
                )}
              </div>
              
              {isEditingBio ? (
                <div className="flex flex-col gap-3">
                  <textarea
                    value={editingBio}
                    onChange={(e) => setEditingBio(e.target.value)}
                    placeholder="Расскажите о себе..."
                    className="w-full min-h-[120px] p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:border-white/30 resize-none"
                  />
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleSaveBio}
                      disabled={isSavingBio}
                      className="px-4 py-2 rounded-lg font-medium text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                      style={{ background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)' }}
                    >
                      {isSavingBio ? 'Сохранение...' : 'Save'}
                    </button>
                    <button
                      onClick={() => setIsEditingBio(false)}
                      disabled={isSavingBio}
                      className="px-4 py-2 rounded-lg font-medium text-sm text-white/70 hover:text-white transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : profile.bio ? (
                <p className="text-[17px] leading-6 tracking-[-0.17px] text-white max-w-[872px]">
                  {profile.bio}
                </p>
              ) : (
                <p className="text-[17px] leading-6 tracking-[-0.17px] italic" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>
                  {isOwnProfile ? 'Нажмите "Изменить" чтобы рассказать о себе' : 'Информация не указана'}
                </p>
              )}
            </div>
          </div>

          {/* Опыт работы section */}
          {(hasCareerInfo || isOwnProfile) && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className={`${interTight.className} text-[36px] sm:text-[52px] font-normal leading-[1.08] tracking-[-1px] text-white`}>
                  Опыт работы
                </h2>
                {isOwnProfile && !isEditingCareer && (
                  <button 
                    onClick={() => {
                      setEditingCareer(profile.career || '')
                      setIsEditingCareer(true)
                    }}
                    className="text-[17px] leading-6 tracking-[-0.17px] hover:text-white transition-colors"
                    style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                  >
                    Изменить
                  </button>
                )}
              </div>
              
              <div 
                className="rounded-lg p-8 sm:p-10 flex flex-col gap-8"
                style={{ backgroundColor: '#151519' }}
              >
                {isEditingCareer ? (
                  <div className="flex flex-col gap-3">
                    <textarea
                      value={editingCareer}
                      onChange={(e) => setEditingCareer(e.target.value)}
                      placeholder="Расскажите о своем опыте работы, образовании, навыках..."
                      className="w-full min-h-[200px] p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:border-white/30 resize-none"
                    />
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleSaveCareer}
                        disabled={isSavingCareer}
                        className="px-4 py-2 rounded-lg font-medium text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                        style={{ background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)' }}
                      >
                        {isSavingCareer ? 'Сохранение...' : 'Save'}
                      </button>
                      <button
                        onClick={() => setIsEditingCareer(false)}
                        disabled={isSavingCareer}
                        className="px-4 py-2 rounded-lg font-medium text-sm text-white/70 hover:text-white transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : profile.career ? (
                  <p className="text-[17px] leading-6 tracking-[-0.17px] text-white whitespace-pre-wrap">
                    {profile.career}
                  </p>
                ) : (
                  <p className="text-[17px] leading-6" style={{ color: 'rgba(255, 255, 255, 0.56)' }}>
                    {isOwnProfile ? 'Нажмите "Изменить" чтобы рассказать о своем опыте работы' : 'Информация не указана'}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Контакты section */}
          {(hasContactInfo || isOwnProfile) && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className={`${interTight.className} text-[36px] sm:text-[52px] font-normal leading-[1.08] tracking-[-1px] text-white`}>
                  Контакты
                </h2>
                {isOwnProfile && !isEditingContacts && (
                  <button 
                    onClick={() => {
                      setEditingPhone(profile.phone || '')
                      setIsEditingContacts(true)
                    }}
                    className="text-[17px] leading-6 tracking-[-0.17px] hover:text-white transition-colors"
                    style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                  >
                    Изменить
                  </button>
                )}
              </div>
              
              <div 
                className="rounded-lg px-6 sm:px-8 py-8 sm:py-10 flex flex-col gap-6"
                style={{ backgroundColor: '#151519' }}
              >
                {isEditingContacts ? (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                      <label className="text-sm text-white/50">Телефон</label>
                      <input
                        type="tel"
                        value={editingPhone}
                        onChange={(e) => setEditingPhone(e.target.value)}
                        placeholder="+7 (999) 123-45-67"
                        className="w-full max-w-md p-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:border-white/30"
                      />
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                      <button
                        onClick={handleSaveContacts}
                        disabled={isSavingContacts}
                        className="px-4 py-2 rounded-lg font-medium text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                        style={{ background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)' }}
                      >
                        {isSavingContacts ? 'Сохранение...' : 'Save'}
                      </button>
                      <button
                        onClick={() => setIsEditingContacts(false)}
                        disabled={isSavingContacts}
                        className="px-4 py-2 rounded-lg font-medium text-sm text-white/70 hover:text-white transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {profile.phone && (
                      <div className="flex flex-col gap-3">
                        <h3 className={`${interTight.className} text-[20px] sm:text-[24px] font-medium leading-7 tracking-[-0.38px] text-white`}>
                          Телефон
                        </h3>
                        <a 
                          href={`tel:${profile.phone}`}
                          className="text-[17px] leading-6 tracking-[-0.17px] hover:underline flex items-center gap-2"
                          style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                        >
                          <Phone className="w-4 h-4" />
                          {profile.phone}
                        </a>
                      </div>
                    )}
                    
                    {profile.email && (
                      <div className="flex flex-col gap-3">
                        <h3 className={`${interTight.className} text-[20px] sm:text-[24px] font-medium leading-7 tracking-[-0.38px] text-white`}>
                          Почта
                        </h3>
                        <a 
                          href={`mailto:${profile.email}`}
                          className="text-[17px] leading-6 tracking-[-0.17px] hover:underline flex items-center gap-2"
                          style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                        >
                          <Mail className="w-4 h-4" />
                          {profile.email}
                        </a>
                      </div>
                    )}
                    
                    {!profile.phone && !profile.email && (
                      <p className="text-[17px] leading-6" style={{ color: 'rgba(255, 255, 255, 0.56)' }}>
                        {isOwnProfile ? 'Нажмите "Изменить" чтобы добавить контактные данные' : 'Контакты не указаны'}
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
