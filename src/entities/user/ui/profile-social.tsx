'use client'

import { Card, Button, Badge } from '@/shared/ui'
import { Users, UsersRound, Trophy, Globe, Lock, User, UserPlus, UserX, Check, Bell, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { getPluralForm } from '@/shared/lib/utils'

interface Friend {
  id: string
  name: string
  username?: string
  avatar?: string | null
}

interface Group {
  id: string
  name: string
  membersCount: number
  description: string
}

interface Competition {
  id: string
  title: string
  status: string
  rank?: number
  score?: number
}

interface FriendRequest {
  id: string
  name: string
  username?: string
  avatar?: string | null
}

interface ProfileSocialProps {
  friends: Friend[]
  groups: Group[]
  competitions: Competition[]
  friendRequests: FriendRequest[]
  isOwnProfile: boolean
  isFriendsVisible: boolean
  isGroupsVisible: boolean
  isCompetitionsVisible: boolean
  friendsVisibilitySetting: boolean
  groupsVisibilitySetting: boolean
  competitionsVisibilitySetting: boolean
  isLoadingFriends: boolean
  isLoadingFriendRequests: boolean
  onToggleFriendsVisibility: () => void
  onToggleGroupsVisibility: () => void
  onToggleCompetitionsVisibility: () => void
  onAddFriend: () => void
  onAcceptFriendRequest: (id: string) => void
  onRejectFriendRequest: (id: string) => void
  onFriendClick: (friend: Friend) => void
}

export function ProfileSocial({
  friends,
  groups,
  competitions,
  friendRequests,
  isOwnProfile,
  isFriendsVisible,
  isGroupsVisible,
  isCompetitionsVisible,
  friendsVisibilitySetting,
  groupsVisibilitySetting,
  competitionsVisibilitySetting,
  isLoadingFriends,
  isLoadingFriendRequests,
  onToggleFriendsVisibility,
  onToggleGroupsVisibility,
  onToggleCompetitionsVisibility,
  onAddFriend,
  onAcceptFriendRequest,
  onRejectFriendRequest,
  onFriendClick,
}: ProfileSocialProps) {
  const router = useRouter()

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {/* Мои друзья */}
      {isFriendsVisible && (
        <Card className="relative">
          {isOwnProfile && (
            <div className="absolute top-4 right-4">
              <button
                onClick={onToggleFriendsVisibility}
                className="p-1.5 rounded hover:bg-gray-100 transition-colors"
                title={friendsVisibilitySetting ? 'Сделать приватным' : 'Сделать публичным'}
              >
                {friendsVisibilitySetting ? (
                  <Globe className="w-4 h-4 text-primary" />
                ) : (
                  <Lock className="w-4 h-4 text-gray-500" />
                )}
              </button>
            </div>
          )}
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {isOwnProfile ? 'Мои друзья' : 'Друзья'}
                  </h3>
                  {isOwnProfile && (
                    <Badge
                      variant={friendsVisibilitySetting ? 'primary' : 'secondary'}
                      className="text-xs"
                    >
                      {friendsVisibilitySetting ? 'Публично' : 'Приватно'}
                    </Badge>
                  )}
                </div>
                {isOwnProfile && friendRequests.length > 0 && (
                  <Badge variant="primary" className="ml-2">
                    {friendRequests.length}
                  </Badge>
                )}
              </div>
              {isOwnProfile && (
                <Button variant="ghost" size="sm" onClick={onAddFriend} className="flex items-center gap-1">
                  <UserPlus className="w-4 h-4" />
                  <span className="hidden sm:inline">Добавить</span>
                </Button>
              )}
            </div>

            {/* Запросы на дружбу */}
            {isOwnProfile && friendRequests.length > 0 && (
              <div className="mb-6 pb-6 border-b border-gray-200">
                <div className="flex items-center gap-2 mb-3">
                  <Bell className="w-4 h-4 text-primary" />
                  <h4 className="text-sm font-semibold text-gray-700">Запросы на дружбу</h4>
                </div>
                {isLoadingFriendRequests ? (
                  <div className="flex items-center justify-center py-2">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  </div>
                ) : (
                  <div className="space-y-2">
                    {friendRequests.map((request) => (
                      <div
                        key={request.id}
                        className="flex items-center gap-2 p-2 rounded-lg border border-gray-200 bg-gray-50"
                      >
                        <div
                          onClick={() => onFriendClick(request)}
                          className="flex items-center gap-2 flex-1 cursor-pointer min-w-0"
                        >
                          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                            {request.avatar ? (
                              <img
                                src={request.avatar}
                                alt={request.name}
                                className="w-8 h-8 rounded-full object-cover"
                              />
                            ) : (
                              <User className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate text-sm">{request.name}</p>
                            {request.username && (
                              <p className="text-xs text-gray-500 truncate">@{request.username}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1 flex-shrink-0">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => onAcceptFriendRequest(request.id)}
                            className="flex items-center gap-1 px-2"
                          >
                            <Check className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => onRejectFriendRequest(request.id)}
                            className="flex items-center gap-1 px-2"
                          >
                            <UserX className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Список друзей */}
            {isLoadingFriends ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
              </div>
            ) : friends.length > 0 ? (
              <div className="space-y-3">
                {friends.slice(0, 3).map((friend) => (
                  <div
                    key={friend.id}
                    onClick={() => onFriendClick(friend)}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                      {friend.avatar ? (
                        <img
                          src={friend.avatar}
                          alt={friend.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <User className="w-5 h-5 text-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{friend.name}</p>
                      {friend.username && (
                        <p className="text-sm text-gray-500 truncate">@{friend.username}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center py-4">
                {isOwnProfile ? 'У вас пока нет друзей' : 'Нет друзей'}
              </p>
            )}
          </div>
        </Card>
      )}

      {/* Мои группы */}
      {isGroupsVisible && (
        <Card className="relative">
          {isOwnProfile && (
            <div className="absolute top-4 right-4">
              <button
                onClick={onToggleGroupsVisibility}
                className="p-1.5 rounded hover:bg-gray-100 transition-colors"
                title={groupsVisibilitySetting ? 'Сделать приватным' : 'Сделать публичным'}
              >
                {groupsVisibilitySetting ? (
                  <Globe className="w-4 h-4 text-primary" />
                ) : (
                  <Lock className="w-4 h-4 text-gray-500" />
                )}
              </button>
            </div>
          )}
          <div className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <UsersRound className="w-5 h-5 text-primary" />
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold text-gray-900">
                  {isOwnProfile ? 'Мои группы' : 'Группы'}
                </h3>
                {isOwnProfile && (
                  <Badge
                    variant={groupsVisibilitySetting ? 'primary' : 'secondary'}
                    className="text-xs"
                  >
                    {groupsVisibilitySetting ? 'Публично' : 'Приватно'}
                  </Badge>
                )}
              </div>
            </div>
            {groups.length > 0 ? (
              <div className="space-y-3">
                {groups.slice(0, 3).map((group) => (
                  <Link
                    key={group.id}
                    href={`/groups/${group.id}`}
                    className="block p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer border border-gray-200"
                  >
                    <h4 className="font-semibold text-gray-900 mb-1 truncate">{group.name}</h4>
                    <p className="text-xs text-gray-500 mb-2 line-clamp-2">{group.description}</p>
                    <div className="flex items-center gap-1 text-xs text-gray-600">
                      <Users className="w-3 h-3" />
                      <span>{group.membersCount} {getPluralForm(group.membersCount, 'участник', 'участника', 'участников')}</span>
                    </div>
                  </Link>
                ))}
                {groups.length > 3 && (
                  <Link
                    href="/profile"
                    className="block text-center text-sm text-primary hover:text-primary-dark font-medium py-2"
                  >
                    Показать все группы ({groups.length})
                  </Link>
                )}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-500 text-sm mb-3">Вы не состоите ни в одной группе</p>
                <Link href="/profile">
                  <Button variant="primary" size="sm">
                    Найти группы
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Мои соревнования */}
      {isCompetitionsVisible && (
        <Card className="relative">
          {isOwnProfile && (
            <div className="absolute top-4 right-4">
              <button
                onClick={onToggleCompetitionsVisibility}
                className="p-1.5 rounded hover:bg-gray-100 transition-colors"
                title={competitionsVisibilitySetting ? 'Сделать приватным' : 'Сделать публичным'}
              >
                {competitionsVisibilitySetting ? (
                  <Globe className="w-4 h-4 text-primary" />
                ) : (
                  <Lock className="w-4 h-4 text-gray-500" />
                )}
              </button>
            </div>
          )}
          <div className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-primary" />
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold text-gray-900">
                  {isOwnProfile ? 'Мои соревнования' : 'Competitions'}
                </h3>
                {isOwnProfile && (
                  <Badge
                    variant={competitionsVisibilitySetting ? 'primary' : 'secondary'}
                    className="text-xs"
                  >
                    {competitionsVisibilitySetting ? 'Публично' : 'Приватно'}
                  </Badge>
                )}
              </div>
            </div>
            {competitions.length > 0 ? (
              <div className="space-y-3">
                {competitions.slice(0, 3).map((comp) => (
                  <div
                    key={comp.id}
                    className="p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer border border-gray-200"
                    onClick={() => router.push(`/competitions/${comp.id}`)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-gray-900 flex-1 text-sm truncate">
                        {comp.title}
                      </h4>
                      <Badge
                        variant={
                          comp.status === 'active'
                            ? 'success'
                            : comp.status === 'completed'
                            ? 'primary'
                            : 'warning'
                        }
                        className="ml-2 flex-shrink-0"
                      >
                        {comp.status === 'active'
                          ? 'Активно'
                          : comp.status === 'completed'
                          ? 'Завершено'
                          : 'Ожидает'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-600">
                      {comp.rank && (
                        <div className="flex items-center gap-1">
                          <Trophy className="w-3 h-3" />
                          <span>#{comp.rank}</span>
                        </div>
                      )}
                      {comp.score !== undefined && (
                        <div className="flex items-center gap-1">
                          <span>{comp.score}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center py-4">
                Вы еще не участвовали ни в одном соревновании
              </p>
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
