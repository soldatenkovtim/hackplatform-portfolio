'use client'

import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, Button, Input, Badge } from '@/shared/ui'
import { Inter_Tight } from '@/shared/lib/app-fonts'
import {
  Mail,
  Phone,
  Shield,
  Check,
  X,
  Loader2,
  AlertCircle,
  Edit,
  Trash2,
  ArrowLeft,
} from 'lucide-react'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

interface UserSettings {
  email: string
  phone?: string
  phoneVerified?: boolean
  identityVerified?: boolean
}

export default function SettingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [settings, setSettings] = useState<UserSettings | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  // Email section
  const [isEditingEmail, setIsEditingEmail] = useState(false)
  const [newEmail, setNewEmail] = useState('')
  const [isChangingEmail, setIsChangingEmail] = useState(false)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [emailSuccess, setEmailSuccess] = useState(false)
  
  // Phone section
  const [phone, setPhone] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [isSendingCode, setIsSendingCode] = useState(false)
  const [isVerifyingPhone, setIsVerifyingPhone] = useState(false)
  const [phoneError, setPhoneError] = useState<string | null>(null)
  const [phoneSuccess, setPhoneSuccess] = useState(false)
  const [codeSent, setCodeSent] = useState(false)
  const [devCode, setDevCode] = useState<string | null>(null)
  
  // Identity section
  const [isVerifyingIdentity, setIsVerifyingIdentity] = useState(false)
  const [identityError, setIdentityError] = useState<string | null>(null)
  const [identitySuccess, setIdentitySuccess] = useState(false)
  
  // Account deletion section
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteCode, setDeleteCode] = useState('')
  const [isSendingDeleteCode, setIsSendingDeleteCode] = useState(false)
  const [isDeletingAccount, setIsDeletingAccount] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleteCodeSent, setDeleteCodeSent] = useState(false)
  const [deleteDevCode, setDeleteDevCode] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'loading') return
    
    if (status === 'unauthenticated') {
      router.push('/auth')
      return
    }

    const loadSettings = async () => {
      try {
        const response = await fetch('/api/settings')
        if (response.ok) {
          const data = await response.json()
          setSettings(data)
          setPhone(data.phone || '')
        }
      } catch (error) {
        console.error('Error loading settings:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadSettings()
  }, [status, router])

  const handleChangeEmail = async () => {
    setEmailError(null)
    setEmailSuccess(false)
    
    if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      setEmailError('Введите корректный email адрес')
      return
    }

    if (newEmail === settings?.email) {
      setEmailError('Этот email уже используется')
      return
    }

    setIsChangingEmail(true)
    try {
      const response = await fetch('/api/settings/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: newEmail }),
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Error при изменении email')
      }

      setSettings({ ...settings!, email: newEmail })
      setEmailSuccess(true)
      setIsEditingEmail(false)
      setNewEmail('')
      setTimeout(() => setEmailSuccess(false), 3000)
    } catch (error: any) {
      setEmailError(error.message || 'Error при изменении email')
    } finally {
      setIsChangingEmail(false)
    }
  }

  const handleCancelEmailEdit = () => {
    setIsEditingEmail(false)
    setNewEmail('')
    setEmailError(null)
    setEmailSuccess(false)
  }

  const handleSendPhoneCode = async () => {
    setPhoneError(null)
    setPhoneSuccess(false)
    
    if (!phone || !/^\+?[1-9]\d{1,14}$/.test(phone.replace(/\s/g, ''))) {
      setPhoneError('Введите корректный номер телефона')
      return
    }

    setIsSendingCode(true)
    try {
      const response = await fetch('/api/settings/phone/send-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone }),
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Error при отправке кода')
      }

      setCodeSent(true)
      setPhoneError(null)
      // В режиме разработки показываем код
      if (data.devCode) {
        setDevCode(data.devCode)
      }
    } catch (error: any) {
      setPhoneError(error.message || 'Error при отправке кода')
    } finally {
      setIsSendingCode(false)
    }
  }

  const handleVerifyPhone = async () => {
    setPhoneError(null)
    setPhoneSuccess(false)
    
    if (!verificationCode || verificationCode.length !== 6) {
      setPhoneError('Введите 6-значный код')
      return
    }

    setIsVerifyingPhone(true)
    try {
      const response = await fetch('/api/settings/phone/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone, code: verificationCode }),
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Error при верификации')
      }

      setSettings({ ...settings!, phone, phoneVerified: true })
      setPhoneSuccess(true)
      setCodeSent(false)
      setVerificationCode('')
      setDevCode(null)
      setTimeout(() => setPhoneSuccess(false), 3000)
    } catch (error: any) {
      setPhoneError(error.message || 'Error при верификации')
    } finally {
      setIsVerifyingPhone(false)
    }
  }

  const handleVerifyIdentity = async () => {
    setIdentityError(null)
    setIdentitySuccess(false)
    
    setIsVerifyingIdentity(true)
    try {
      const response = await fetch('/api/settings/identity', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Error при верификации личности')
      }

      setSettings({ ...settings!, identityVerified: true })
      setIdentitySuccess(true)
      setTimeout(() => setIdentitySuccess(false), 3000)
    } catch (error: any) {
      setIdentityError(error.message || 'Error при верификации личности')
    } finally {
      setIsVerifyingIdentity(false)
    }
  }

  const handleSendDeleteCode = async () => {
    setDeleteError(null)
    setIsSendingDeleteCode(true)
    
    try {
      const response = await fetch('/api/settings/account/delete/send-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Error при отправке кода')
      }

      setDeleteCodeSent(true)
      if (data.devCode) {
        setDeleteDevCode(data.devCode)
      }
    } catch (error: any) {
      setDeleteError(error.message || 'Error при отправке кода')
    } finally {
      setIsSendingDeleteCode(false)
    }
  }

  const handleConfirmDelete = async () => {
    setDeleteError(null)
    
    if (!deleteCode || deleteCode.length !== 6) {
      setDeleteError('Введите 6-значный код')
      return
    }

    setIsDeletingAccount(true)
    try {
      const response = await fetch('/api/settings/account/delete/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: deleteCode }),
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Error при удалении аккаунта')
      }

      // Разлогиниваем пользователя и перенаправляем на страницу авторизации
      await signOut({ callbackUrl: '/', redirect: true })
    } catch (error: any) {
      setDeleteError(error.message || 'Error при удалении аккаунта')
      setIsDeletingAccount(false)
    }
  }

  if (isLoading || !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0D0512' }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#8B5CF6' }} />
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D0512' }}>
      <section 
        className="py-20 pt-24 md:pt-28"
        style={{
          backgroundColor: '#0D0512',
        }}
      >
        <div 
          className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-[155px]"
        >
          {/* Кнопка возврата в профиль */}
          <div className="mb-6">
            <Button
              variant="ghost"
              onClick={() => router.push('/profile')}
              className="flex items-center gap-2"
              style={{ color: '#FFF', backgroundColor: 'transparent' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent'
              }}
            >
              <ArrowLeft className="w-4 h-4" style={{ color: '#FFF' }} />
              Вернуться в профиль
            </Button>
          </div>

          {/* Заголовок */}
          <div className="mb-8">
            <h1 
              className={`${interTight.className} text-3xl font-normal`}
              style={{
                color: '#FFF',
                fontFamily: 'Inter Tight, sans-serif',
                marginBottom: '0.5rem',
              }}
            >
              Настройки
            </h1>
            <p 
              className="text-lg"
              style={{
                color: 'rgba(255, 255, 255, 0.72)',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              Управление настройками аккаунта и верификацией
            </p>
          </div>

          <div className="space-y-6">
            {/* Email секция */}
            <div
              className="p-6 rounded-xl"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex items-center gap-3 mb-6">
                <Mail className="w-6 h-6" style={{ color: '#FFF' }} />
                <h2 
                  className="text-xl font-semibold"
                  style={{ color: '#FFF', fontFamily: 'Inter, sans-serif' }}
                >
                  Email адрес
                </h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label 
                    className="block text-sm font-medium mb-2"
                    style={{ color: 'rgba(255, 255, 255, 0.72)', fontFamily: 'Inter, sans-serif' }}
                  >
                    Email адрес
                  </label>
                  <input
                    value={settings.email}
                    disabled
                    className="w-full px-4 py-3 rounded-lg border bg-transparent text-white"
                    style={{
                      borderColor: 'rgba(255, 255, 255, 0.1)',
                      color: 'rgba(255, 255, 255, 0.5)',
                      fontFamily: 'Inter, sans-serif',
                    }}
                  />
                </div>

                {isEditingEmail && (
                  <>
                    <div>
                      <label 
                        className="block text-sm font-medium mb-2"
                        style={{ color: 'rgba(255, 255, 255, 0.72)', fontFamily: 'Inter, sans-serif' }}
                      >
                        Новый email
                      </label>
                      <input
                        type="email"
                        value={newEmail}
                        onChange={(e) => {
                          setNewEmail(e.target.value)
                          setEmailError(null)
                          setEmailSuccess(false)
                        }}
                        placeholder="example@mail.com"
                        disabled={isChangingEmail}
                        className="w-full px-4 py-3 rounded-lg border bg-transparent text-white"
                        style={{
                          borderColor: 'rgba(255, 255, 255, 0.1)',
                          fontFamily: 'Inter, sans-serif',
                        }}
                      />
                    </div>

                    {emailError && (
                      <div className="flex items-center gap-2 text-sm" style={{ color: '#EF5541' }}>
                        <AlertCircle className="w-4 h-4" />
                        <span>{emailError}</span>
                      </div>
                    )}

                    {emailSuccess && (
                      <div className="flex items-center gap-2 text-sm" style={{ color: '#34D399' }}>
                        <Check className="w-4 h-4" />
                        <span>Email успешно изменен</span>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        variant="primary"
                        onClick={handleChangeEmail}
                        disabled={isChangingEmail || !newEmail || newEmail === settings.email}
                        style={{
                          backgroundColor: '#8B5CF6',
                          color: '#FFF',
                          border: 'none',
                        }}
                        onMouseEnter={(e) => {
                          if (!isChangingEmail && newEmail && newEmail !== settings.email) {
                            e.currentTarget.style.backgroundColor = '#7C3AED'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isChangingEmail && newEmail && newEmail !== settings.email) {
                            e.currentTarget.style.backgroundColor = '#8B5CF6'
                          }
                        }}
                      >
                        {isChangingEmail ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Сохранение...
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4 mr-2" />
                            Save
                          </>
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={handleCancelEmailEdit}
                        disabled={isChangingEmail}
                        style={{
                          color: '#FFF',
                          backgroundColor: 'transparent',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                        }}
                        onMouseEnter={(e) => {
                          if (!isChangingEmail) {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isChangingEmail) {
                            e.currentTarget.style.backgroundColor = 'transparent'
                          }
                        }}
                      >
                        <X className="w-4 h-4 mr-2" />
                        Cancel
                      </Button>
                    </div>
                  </>
                )}

                {!isEditingEmail && (
                  <Button
                    variant="primary"
                    onClick={() => {
                      setIsEditingEmail(true)
                      setNewEmail('')
                      setEmailError(null)
                      setEmailSuccess(false)
                    }}
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFF',
                      border: 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1'
                    }}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Изменить email
                  </Button>
                )}
              </div>
            </div>

            {/* Телефон секция */}
            <div
              className="p-6 rounded-xl"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Phone className="w-6 h-6" style={{ color: '#FFF' }} />
                  <h2 
                    className="text-xl font-semibold"
                    style={{ color: '#FFF', fontFamily: 'Inter, sans-serif' }}
                  >
                    Верификация телефона
                  </h2>
                </div>
                {settings.phoneVerified && (
                  <div
                    className="flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium"
                    style={{
                      backgroundColor: 'rgba(52, 211, 153, 0.1)',
                      color: '#34D399',
                    }}
                  >
                    <Check className="w-3 h-3" />
                    Верифицирован
                  </div>
                )}
              </div>
              
              <div className="space-y-4">
                {settings.phone ? (
                  <div>
                    <label 
                      className="block text-sm font-medium mb-2"
                      style={{ color: 'rgba(255, 255, 255, 0.72)', fontFamily: 'Inter, sans-serif' }}
                    >
                      Номер телефона
                    </label>
                    <input
                      value={settings.phone}
                      disabled
                      className="w-full px-4 py-3 rounded-lg border bg-transparent text-white"
                      style={{
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        color: 'rgba(255, 255, 255, 0.5)',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    />
                  </div>
                ) : (
                  <div>
                    <label 
                      className="block text-sm font-medium mb-2"
                      style={{ color: 'rgba(255, 255, 255, 0.72)', fontFamily: 'Inter, sans-serif' }}
                    >
                      Номер телефона
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value)
                        setPhoneError(null)
                        setPhoneSuccess(false)
                      }}
                      placeholder="+7 (999) 123-45-67"
                      disabled={isSendingCode || isVerifyingPhone || codeSent}
                      className="w-full px-4 py-3 rounded-lg border bg-transparent text-white"
                      style={{
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    />
                  </div>
                )}

                {codeSent && !settings.phoneVerified && (
                  <div>
                    <label 
                      className="block text-sm font-medium mb-2"
                      style={{ color: 'rgba(255, 255, 255, 0.72)', fontFamily: 'Inter, sans-serif' }}
                    >
                      Код подтверждения
                    </label>
                    <input
                      value={verificationCode}
                      onChange={(e) => {
                        setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                        setPhoneError(null)
                      }}
                      placeholder="000000"
                      maxLength={6}
                      disabled={isVerifyingPhone}
                      className="w-full px-4 py-3 rounded-lg border bg-transparent text-white"
                      style={{
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    />
                    <p 
                      className="text-sm mt-1"
                      style={{
                        color: 'rgba(255, 255, 255, 0.5)',
                        fontFamily: 'Inter, sans-serif',
                      }}
                    >
                      Введите 6-значный код, отправленный на ваш номер
                    </p>
                    {devCode && (
                      <div 
                        className="mt-2 p-3 rounded-lg border"
                        style={{
                          backgroundColor: 'rgba(251, 191, 36, 0.1)',
                          borderColor: 'rgba(251, 191, 36, 0.2)',
                        }}
                      >
                        <p 
                          className="text-sm font-medium mb-1"
                          style={{ color: '#FBBF24', fontFamily: 'Inter, sans-serif' }}
                        >
                          Режим разработки
                        </p>
                        <p 
                          className="text-sm"
                          style={{ color: '#FCD34D', fontFamily: 'Inter, sans-serif' }}
                        >
                          Код верификации: <span className="font-mono font-bold">{devCode}</span>
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {phoneError && (
                  <div className="flex items-center gap-2 text-sm" style={{ color: '#EF5541' }}>
                    <AlertCircle className="w-4 h-4" />
                    <span>{phoneError}</span>
                  </div>
                )}

                {phoneSuccess && (
                  <div className="flex items-center gap-2 text-sm" style={{ color: '#34D399' }}>
                    <Check className="w-4 h-4" />
                    <span>Телефон успешно верифицирован</span>
                  </div>
                )}

                <div className="flex gap-2">
                  {!codeSent && !settings.phoneVerified && (
                    <Button
                      variant="primary"
                      onClick={handleSendPhoneCode}
                      disabled={isSendingCode || !phone}
                      style={{
                        background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                        color: '#FFF',
                        border: 'none',
                      }}
                      onMouseEnter={(e) => {
                        if (!isSendingCode && phone) {
                          e.currentTarget.style.opacity = '0.9'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isSendingCode && phone) {
                          e.currentTarget.style.opacity = '1'
                        }
                      }}
                    >
                      {isSendingCode ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Отправка...
                        </>
                      ) : (
                        'Submit код'
                      )}
                    </Button>
                  )}
                  
                  {codeSent && !settings.phoneVerified && (
                    <Button
                      variant="primary"
                      onClick={handleVerifyPhone}
                      disabled={isVerifyingPhone || verificationCode.length !== 6}
                      style={{
                        backgroundColor: '#8B5CF6',
                        color: '#FFF',
                        border: 'none',
                      }}
                      onMouseEnter={(e) => {
                        if (!isVerifyingPhone && verificationCode.length === 6) {
                          e.currentTarget.style.backgroundColor = '#7C3AED'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isVerifyingPhone && verificationCode.length === 6) {
                          e.currentTarget.style.backgroundColor = '#8B5CF6'
                        }
                      }}
                    >
                      {isVerifyingPhone ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Проверка...
                        </>
                      ) : (
                        'Подтвердить'
                      )}
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Верификация личности секция */}
            <div
              className="p-6 rounded-xl"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Shield className="w-6 h-6" style={{ color: '#FFF' }} />
                  <h2 
                    className="text-xl font-semibold"
                    style={{ color: '#FFF', fontFamily: 'Inter, sans-serif' }}
                  >
                    Верификация личности
                  </h2>
                </div>
                {settings.identityVerified && (
                  <div
                    className="flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium"
                    style={{
                      backgroundColor: 'rgba(52, 211, 153, 0.1)',
                      color: '#34D399',
                    }}
                  >
                    <Check className="w-3 h-3" />
                    Верифицирован
                  </div>
                )}
              </div>
              
              <div className="space-y-4">
                <p 
                  className="text-sm"
                  style={{
                    color: 'rgba(255, 255, 255, 0.72)',
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  Верификация личности необходима для участия в некоторых соревнованиях и получения призов.
                  Для прохождения верификации вам потребуется предоставить документ, удостоверяющий личность.
                </p>

                {identityError && (
                  <div className="flex items-center gap-2 text-sm" style={{ color: '#EF5541' }}>
                    <AlertCircle className="w-4 h-4" />
                    <span>{identityError}</span>
                  </div>
                )}

                {identitySuccess && (
                  <div className="flex items-center gap-2 text-sm" style={{ color: '#34D399' }}>
                    <Check className="w-4 h-4" />
                    <span>Заявка на верификацию отправлена. Ожидайте проверки.</span>
                  </div>
                )}

                {!settings.identityVerified && (
                  <Button
                    variant="primary"
                    onClick={handleVerifyIdentity}
                    disabled={isVerifyingIdentity}
                    style={{
                      background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                      color: '#FFF',
                      border: 'none',
                    }}
                    onMouseEnter={(e) => {
                      if (!isVerifyingIdentity) {
                        e.currentTarget.style.opacity = '0.9'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isVerifyingIdentity) {
                        e.currentTarget.style.opacity = '1'
                      }
                    }}
                  >
                    {isVerifyingIdentity ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Отправка заявки...
                      </>
                    ) : (
                      'Подать заявку на верификацию'
                    )}
                  </Button>
                )}
              </div>
            </div>

            {/* Удаление аккаунта секция */}
            <div
              className="p-6 rounded-xl"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(239, 85, 65, 0.3)',
              }}
            >
              <div className="flex items-center gap-3 mb-6">
                <Trash2 className="w-6 h-6" style={{ color: '#EF5541' }} />
                <h2 
                  className="text-xl font-semibold"
                  style={{ color: '#EF5541', fontFamily: 'Inter, sans-serif' }}
                >
                  Удаление аккаунта
                </h2>
              </div>
              
              <div className="space-y-4">
                <p 
                  className="text-sm"
                  style={{
                    color: 'rgba(255, 255, 255, 0.72)',
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  Аккаунт будет деактивирован: войти снова по этому логину и паролю нельзя. Email и телефон останутся в базе для рассылок, на которые вы соглашались.
                </p>

                {!showDeleteConfirm && !deleteCodeSent && (
                  <Button
                    variant="primary"
                    onClick={() => {
                      setShowDeleteConfirm(true)
                      setDeleteError(null)
                    }}
                    style={{
                      backgroundColor: '#EF5541',
                      color: '#FFF',
                      border: 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#DC2626'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#EF5541'
                    }}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete аккаунт
                  </Button>
                )}

                {showDeleteConfirm && !deleteCodeSent && (
                  <div className="space-y-4">
                    <div 
                      className="p-4 rounded-lg border"
                      style={{
                        backgroundColor: 'rgba(239, 85, 65, 0.1)',
                        borderColor: 'rgba(239, 85, 65, 0.2)',
                      }}
                    >
                      <p 
                        className="font-medium mb-2"
                        style={{ color: '#EF5541', fontFamily: 'Inter, sans-serif' }}
                      >
                        Вы уверены, что хотите удалить аккаунт?
                      </p>
                      <p 
                        className="text-sm"
                        style={{ color: '#F87171', fontFamily: 'Inter, sans-serif' }}
                      >
                        Это действие нельзя отменить. Все ваши данные будут удалены навсегда.
                      </p>
                    </div>

                    {deleteError && (
                      <div className="flex items-center gap-2 text-sm" style={{ color: '#EF5541' }}>
                        <AlertCircle className="w-4 h-4" />
                        <span>{deleteError}</span>
                      </div>
                    )}

                    {!settings.phoneVerified && (
                      <div 
                        className="p-4 rounded-lg border"
                        style={{
                          backgroundColor: 'rgba(251, 191, 36, 0.1)',
                          borderColor: 'rgba(251, 191, 36, 0.2)',
                        }}
                      >
                        <p 
                          className="text-sm"
                          style={{ color: '#FBBF24', fontFamily: 'Inter, sans-serif' }}
                        >
                          Для удаления аккаунта необходимо верифицировать номер телефона.
                        </p>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        variant="primary"
                        onClick={handleSendDeleteCode}
                        disabled={isSendingDeleteCode || !settings.phoneVerified}
                        style={{
                          backgroundColor: '#EF5541',
                          color: '#FFF',
                          border: 'none',
                        }}
                        onMouseEnter={(e) => {
                          if (!isSendingDeleteCode && settings.phoneVerified) {
                            e.currentTarget.style.backgroundColor = '#DC2626'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSendingDeleteCode && settings.phoneVerified) {
                            e.currentTarget.style.backgroundColor = '#EF5541'
                          }
                        }}
                      >
                        {isSendingDeleteCode ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Отправка кода...
                          </>
                        ) : (
                          'Submit код подтверждения'
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setShowDeleteConfirm(false)
                          setDeleteError(null)
                        }}
                        disabled={isSendingDeleteCode}
                        style={{
                          color: '#FFF',
                          backgroundColor: 'transparent',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                        }}
                        onMouseEnter={(e) => {
                          if (!isSendingDeleteCode) {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSendingDeleteCode) {
                            e.currentTarget.style.backgroundColor = 'transparent'
                          }
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {deleteCodeSent && (
                  <div className="space-y-4">
                    <div 
                      className="p-4 rounded-lg border"
                      style={{
                        backgroundColor: 'rgba(139, 92, 246, 0.1)',
                        borderColor: 'rgba(139, 92, 246, 0.2)',
                      }}
                    >
                      <p 
                        className="font-medium mb-1"
                        style={{ color: '#A78BFA', fontFamily: 'Inter, sans-serif' }}
                      >
                        Код подтверждения отправлен
                      </p>
                      <p 
                        className="text-sm"
                        style={{ color: '#C4B5FD', fontFamily: 'Inter, sans-serif' }}
                      >
                        Мы отправили код подтверждения на ваш номер телефона {settings.phone}. 
                        Введите код для подтверждения удаления аккаунта.
                      </p>
                    </div>

                    <div>
                      <label 
                        className="block text-sm font-medium mb-2"
                        style={{ color: 'rgba(255, 255, 255, 0.72)', fontFamily: 'Inter, sans-serif' }}
                      >
                        Код подтверждения
                      </label>
                      <input
                        value={deleteCode}
                        onChange={(e) => {
                          setDeleteCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                          setDeleteError(null)
                        }}
                        placeholder="000000"
                        maxLength={6}
                        disabled={isDeletingAccount}
                        className="w-full px-4 py-3 rounded-lg border bg-transparent text-white"
                        style={{
                          borderColor: 'rgba(255, 255, 255, 0.1)',
                          fontFamily: 'Inter, sans-serif',
                        }}
                      />
                      {deleteDevCode && (
                        <div 
                          className="mt-2 p-3 rounded-lg border"
                          style={{
                            backgroundColor: 'rgba(251, 191, 36, 0.1)',
                            borderColor: 'rgba(251, 191, 36, 0.2)',
                          }}
                        >
                          <p 
                            className="text-sm font-medium mb-1"
                            style={{ color: '#FBBF24', fontFamily: 'Inter, sans-serif' }}
                          >
                            Режим разработки
                          </p>
                          <p 
                            className="text-sm"
                            style={{ color: '#FCD34D', fontFamily: 'Inter, sans-serif' }}
                          >
                            Код подтверждения: <span className="font-mono font-bold">{deleteDevCode}</span>
                          </p>
                        </div>
                      )}
                    </div>

                    {deleteError && (
                      <div className="flex items-center gap-2 text-sm" style={{ color: '#EF5541' }}>
                        <AlertCircle className="w-4 h-4" />
                        <span>{deleteError}</span>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        variant="primary"
                        onClick={handleConfirmDelete}
                        disabled={isDeletingAccount || deleteCode.length !== 6}
                        style={{
                          backgroundColor: '#EF5541',
                          color: '#FFF',
                          border: 'none',
                        }}
                        onMouseEnter={(e) => {
                          if (!isDeletingAccount && deleteCode.length === 6) {
                            e.currentTarget.style.backgroundColor = '#DC2626'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isDeletingAccount && deleteCode.length === 6) {
                            e.currentTarget.style.backgroundColor = '#EF5541'
                          }
                        }}
                      >
                        {isDeletingAccount ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Удаление...
                          </>
                        ) : (
                          <>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Подтвердить удаление
                          </>
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setShowDeleteConfirm(false)
                          setDeleteCodeSent(false)
                          setDeleteCode('')
                          setDeleteError(null)
                          setDeleteDevCode(null)
                        }}
                        disabled={isDeletingAccount}
                        style={{
                          color: '#FFF',
                          backgroundColor: 'transparent',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                        }}
                        onMouseEnter={(e) => {
                          if (!isDeletingAccount) {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isDeletingAccount) {
                            e.currentTarget.style.backgroundColor = 'transparent'
                          }
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
