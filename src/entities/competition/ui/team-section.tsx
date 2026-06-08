'use client'

import { useState, useEffect } from 'react'
import { Users, UserPlus, Mail, Check, X, Search } from 'lucide-react'

interface TeamMember {
  id: string
  name: string
  email?: string
  username?: string
  avatar?: string
  role: 'leader' | 'member'
  status: 'active' | 'pending'
}

interface Friend {
  id: string
  name: string
  username: string
  avatar?: string
}

interface TeamSectionProps {
  competitionId: string
  competitionTitle: string
}

export function TeamSection({ competitionId, competitionTitle }: TeamSectionProps) {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    {
      id: '1',
      name: 'Иван Петров',
      email: 'ivan@example.com',
      username: 'ivan_petrov',
      role: 'leader',
      status: 'active',
    },
  ])
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
  const [inviteMode, setInviteMode] = useState<'search' | 'friends'>('search')
  const [searchQuery, setSearchQuery] = useState('')
  const [friends, setFriends] = useState<Friend[]>([])
  const [isLoadingFriends, setIsLoadingFriends] = useState(false)
  const [pendingInvites, setPendingInvites] = useState<Array<{ id: string; email?: string; username?: string; name: string; sentAt: string }>>([])

  // Загрузка списка друзей
  useEffect(() => {
    const loadFriends = async () => {
      setIsLoadingFriends(true)
      try {
        const response = await fetch('/api/profile/friends')
        if (response.ok) {
          const data = await response.json()
          setFriends(data.friends || [])
        }
      } catch (error) {
        console.error('Error loading friends:', error)
      } finally {
        setIsLoadingFriends(false)
      }
    }

    if (isInviteModalOpen && inviteMode === 'friends') {
      loadFriends()
    }
  }, [isInviteModalOpen, inviteMode])

  const handleInviteBySearch = () => {
    if (searchQuery.trim()) {
      // Определяем, это email или username
      const isEmail = searchQuery.includes('@')
      const invite = {
        id: Date.now().toString(),
        [isEmail ? 'email' : 'username']: searchQuery.trim(),
        name: searchQuery.trim(),
        sentAt: new Date().toISOString(),
      }
      
      setPendingInvites([...pendingInvites, invite])
      setSearchQuery('')
      setIsInviteModalOpen(false)
      // Здесь будет отправка уведомления на сервер
    }
  }

  const handleInviteFriend = (friend: Friend) => {
    const invite = {
      id: Date.now().toString(),
      username: friend.username,
      name: friend.name,
      sentAt: new Date().toISOString(),
    }
    
    setPendingInvites([...pendingInvites, invite])
    setIsInviteModalOpen(false)
    // Здесь будет отправка уведомления на сервер
  }

  // Filterация друзей по поисковому запросу
  const filteredFriends = friends.filter((friend) => {
    if (!searchQuery.trim()) return true
    const query = searchQuery.toLowerCase()
    return (
      friend.name.toLowerCase().includes(query) ||
      friend.username.toLowerCase().includes(query)
    )
  })

  const handleCancelInvite = (inviteId: string) => {
    setPendingInvites(pendingInvites.filter((inv) => inv.id !== inviteId))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold mb-1" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Команда</h3>
          <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
            Управляйте участниками вашей команды для этого соревнования
          </p>
        </div>
        <button
          className="px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center gap-2"
          style={{
            background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
            color: '#FFF',
            border: 'none',
          }}
          onClick={() => setIsInviteModalOpen(true)}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '0.9'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '1'
          }}
        >
          <UserPlus className="w-4 h-4" />
          Пригласить участника
        </button>
      </div>

      {/* Участники команды */}
      <div className="space-y-3">
        <h4 className="font-medium" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Участники команды</h4>
        {teamMembers.map((member) => (
          <div
            key={member.id}
            className="p-4 rounded-lg transition-colors"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold"
                  style={{
                    background: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)',
                  }}
                >
                  {member.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium" style={{ color: '#FFF' }}>{member.name}</p>
                    {member.role === 'leader' && (
                      <span
                        className="px-2 py-1 text-xs rounded-md font-medium"
                        style={{
                          backgroundColor: 'rgba(139, 92, 246, 0.2)',
                          color: '#A78BFA',
                        }}
                      >
                        Лидер
                      </span>
                    )}
                  </div>
                  <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                    {member.username ? `@${member.username}` : member.email}
                  </p>
                </div>
              </div>
              <span
                className="px-2 py-1 text-xs rounded-md font-medium"
                style={{
                  backgroundColor: member.status === 'active' 
                    ? 'rgba(34, 197, 94, 0.2)' 
                    : 'rgba(234, 179, 8, 0.2)',
                  color: member.status === 'active' 
                    ? '#4ADE80' 
                    : '#FBBF24',
                }}
              >
                {member.status === 'active' ? 'Активен' : 'Ожидает'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Ожидающие приглашения */}
      {pendingInvites.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Ожидающие приглашения</h4>
          {pendingInvites.map((invite) => (
            <div
              key={invite.id}
              className="p-4 rounded-lg transition-colors"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    <Mail className="w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.72)' }} />
                  </div>
                  <div>
                    <p className="font-medium" style={{ color: '#FFF' }}>{invite.name}</p>
                    <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                      {invite.username ? `@${invite.username}` : invite.email}
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
                      Приглашение отправлено {new Date(invite.sentAt).toLocaleDateString('ru-RU')}
                    </p>
                  </div>
                </div>
                <button
                  className="p-2 rounded-lg transition-colors"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    color: 'rgba(255, 255, 255, 0.72)',
                  }}
                  onClick={() => handleCancelInvite(invite.id)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                    e.currentTarget.style.color = '#FFF'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                    e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Модальное окно приглашения */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div
            className="max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto rounded-xl"
            style={{
              backgroundColor: '#0D0512',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Пригласить участника</h3>
                <button
                  onClick={() => {
                    setIsInviteModalOpen(false)
                    setSearchQuery('')
                    setInviteMode('search')
                  }}
                  className="p-2 rounded-lg transition-colors"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    color: 'rgba(255, 255, 255, 0.72)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                    e.currentTarget.style.color = '#FFF'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                    e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
                  }}
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Переключатель режимов */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setInviteMode('search')}
                  className="flex-1 px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  style={{
                    backgroundColor: inviteMode === 'search'
                      ? 'rgba(139, 92, 246, 0.2)'
                      : 'rgba(255, 255, 255, 0.05)',
                    color: inviteMode === 'search'
                      ? '#A78BFA'
                      : 'rgba(255, 255, 255, 0.72)',
                    border: inviteMode === 'search'
                      ? '1px solid rgba(139, 92, 246, 0.3)'
                      : '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <Search className="w-4 h-4" />
                  Search
                </button>
                <button
                  onClick={() => setInviteMode('friends')}
                  className="flex-1 px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  style={{
                    backgroundColor: inviteMode === 'friends'
                      ? 'rgba(139, 92, 246, 0.2)'
                      : 'rgba(255, 255, 255, 0.05)',
                    color: inviteMode === 'friends'
                      ? '#A78BFA'
                      : 'rgba(255, 255, 255, 0.72)',
                    border: inviteMode === 'friends'
                      ? '1px solid rgba(139, 92, 246, 0.3)'
                      : '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <Users className="w-4 h-4" />
                  Друзья
                </button>
              </div>

              {inviteMode === 'search' ? (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="invite-search" className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                      Email или никнейм участника
                    </label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.5)' }} />
                      <input
                        id="invite-search"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="example@email.com или @username"
                        className="w-full pl-10 pr-4 py-3 rounded-lg transition-all"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          color: '#FFF',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.5)'
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                        }}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleInviteBySearch()
                          }
                        }}
                      />
                    </div>
                    <p className="text-xs mt-1" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                      Введите email или никнейм пользователя. Участнику будет отправлено уведомление с приглашением присоединиться к команде.
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      className="flex-1 px-4 py-2 text-sm font-medium rounded-lg transition-all"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        color: 'rgba(255, 255, 255, 0.72)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                      }}
                      onClick={() => {
                        setIsInviteModalOpen(false)
                        setSearchQuery('')
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                        e.currentTarget.style.color = '#FFF'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                        e.currentTarget.style.color = 'rgba(255, 255, 255, 0.72)'
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      className="flex-1 px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2"
                      style={{
                        background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                        color: '#FFF',
                        border: 'none',
                        opacity: !searchQuery.trim() ? 0.5 : 1,
                      }}
                      onClick={handleInviteBySearch}
                      disabled={!searchQuery.trim()}
                      onMouseEnter={(e) => {
                        if (searchQuery.trim()) {
                          e.currentTarget.style.opacity = '0.9'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (searchQuery.trim()) {
                          e.currentTarget.style.opacity = '1'
                        }
                      }}
                    >
                      <Mail className="w-4 h-4" />
                      Submit приглашение
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {isLoadingFriends ? (
                    <div className="text-center py-8" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                      Загрузка друзей...
                    </div>
                  ) : friends.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="w-12 h-12 mx-auto mb-3" style={{ color: 'rgba(255, 255, 255, 0.5)' }} />
                      <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>У вас пока нет друзей</p>
                      <p className="text-xs mt-1" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>Используйте поиск для приглашения участников</p>
                    </div>
                  ) : (
                    <>
                      {searchQuery && (
                        <div className="relative mb-4">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: 'rgba(255, 255, 255, 0.5)' }} />
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search среди друзей..."
                            className="w-full pl-10 pr-4 py-2 rounded-lg transition-all"
                            style={{
                              backgroundColor: 'rgba(255, 255, 255, 0.05)',
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                              color: '#FFF',
                            }}
                            onFocus={(e) => {
                              e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.5)'
                              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                            }}
                            onBlur={(e) => {
                              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                            }}
                          />
                        </div>
                      )}
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {filteredFriends.length === 0 ? (
                          <div className="text-center py-4 text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
                            Друзья не найдены
                          </div>
                        ) : (
                          filteredFriends.map((friend) => {
                            const isAlreadyInvited = pendingInvites.some(
                              (inv) => inv.username === friend.username || inv.id === friend.id
                            )
                            const isInTeam = teamMembers.some((member) => member.id === friend.id)
                            
                            return (
                              <div
                                key={friend.id}
                                className="flex items-center justify-between p-3 rounded-lg transition-colors"
                                style={{
                                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                  border: '1px solid rgba(255, 255, 255, 0.1)',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                                }}
                              >
                                <div className="flex items-center gap-3">
                                  {friend.avatar ? (
                                    <img
                                      src={friend.avatar}
                                      alt={friend.name}
                                      className="w-10 h-10 rounded-full object-cover"
                                    />
                                  ) : (
                                    <div
                                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold"
                                      style={{
                                        background: 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)',
                                      }}
                                    >
                                      {friend.name.charAt(0)}
                                    </div>
                                  )}
                                  <div>
                                    <p className="font-medium" style={{ color: '#FFF' }}>{friend.name}</p>
                                    <p className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>@{friend.username}</p>
                                  </div>
                                </div>
                                <button
                                  className="px-3 py-1.5 text-sm font-medium rounded-lg transition-all flex items-center gap-1"
                                  style={{
                                    background: (isAlreadyInvited || isInTeam) 
                                      ? 'transparent'
                                      : 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                                    color: (isAlreadyInvited || isInTeam) 
                                      ? 'rgba(255, 255, 255, 0.5)'
                                      : '#FFF',
                                    border: (isAlreadyInvited || isInTeam)
                                      ? '1px solid rgba(255, 255, 255, 0.1)'
                                      : 'none',
                                    opacity: (isAlreadyInvited || isInTeam) ? 0.5 : 1,
                                    cursor: (isAlreadyInvited || isInTeam) ? 'not-allowed' : 'pointer',
                                  }}
                                  onClick={() => !isAlreadyInvited && !isInTeam && handleInviteFriend(friend)}
                                  disabled={isAlreadyInvited || isInTeam}
                                  onMouseEnter={(e) => {
                                    if (!isAlreadyInvited && !isInTeam) {
                                      e.currentTarget.style.opacity = '0.9'
                                    }
                                  }}
                                  onMouseLeave={(e) => {
                                    if (!isAlreadyInvited && !isInTeam) {
                                      e.currentTarget.style.opacity = '1'
                                    }
                                  }}
                                >
                                  {isAlreadyInvited ? (
                                    <>
                                      <Check className="w-4 h-4" />
                                      Приглашен
                                    </>
                                  ) : isInTeam ? (
                                    'В команде'
                                  ) : (
                                    <>
                                      <UserPlus className="w-4 h-4" />
                                      Пригласить
                                    </>
                                  )}
                                </button>
                              </div>
                            )
                          })
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
