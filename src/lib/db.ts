import { prisma } from './prisma'
import type { User, Activity, Friendship, FriendRequest, Notification } from '@prisma/client'

export type UserWithRelations = User & {
  activities?: Activity[]
  friendshipsInitiated?: Friendship[]
  friendshipsReceived?: Friendship[]
}

export async function findUserByEmail(email: string): Promise<User | null> {
  return prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  })
}

export async function findUserById(id: string): Promise<User | null> {
  return prisma.user.findUnique({
    where: { id },
  })
}

export async function findUserByUsername(username: string): Promise<User | null> {
  return prisma.user.findUnique({
    where: { username },
  })
}

export async function getAllUsers(): Promise<User[]> {
  return prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
  })
}

export async function getUsersByRole(role: string): Promise<User[]> {
  return prisma.user.findMany({
    where: { role },
    orderBy: { createdAt: 'desc' },
  })
}

export async function createUser(data: {
  email: string
  name?: string
  username?: string
  passwordHash?: string
  phone?: string
  role?: string
}): Promise<User> {
  const username = data.username || data.email.split('@')[0]
  const name = data.name || username
  
  return prisma.user.create({
    data: {
      email: data.email.toLowerCase(),
      name,
      username,
      passwordHash: data.passwordHash,
      phone: data.phone,
      role: data.role || 'user',
    },
  })
}

export async function updateUser(id: string, data: Partial<User>): Promise<User> {
  return prisma.user.update({
    where: { id },
    data: {
      ...data,
      updatedAt: new Date(),
      lastSeenAt: new Date(),
    },
  })
}

export async function updateLastSeen(id: string): Promise<void> {
  await prisma.user.update({
    where: { id },
    data: { lastSeenAt: new Date() },
  })
}

export async function setUserPassword(id: string, passwordHash: string): Promise<User> {
  return prisma.user.update({
    where: { id },
    data: { 
      passwordHash,
      emailVerified: new Date(),
    },
  })
}

export async function verifyUserEmail(id: string): Promise<User> {
  return prisma.user.update({
    where: { id },
    data: { emailVerified: new Date() },
  })
}

export async function setAutoLoginToken(
  id: string, 
  token: string, 
  expiresAt: Date
): Promise<void> {
  await prisma.user.update({
    where: { id },
    data: {
      autoLoginToken: token,
      autoLoginTokenExpires: expiresAt,
    },
  })
}

export async function clearAutoLoginToken(id: string): Promise<void> {
  await prisma.user.update({
    where: { id },
    data: {
      autoLoginToken: null,
      autoLoginTokenExpires: null,
    },
  })
}

export async function enable2FA(id: string, secret: string): Promise<User> {
  return prisma.user.update({
    where: { id },
    data: {
      twoFactorEnabled: true,
      twoFactorSecret: secret,
    },
  })
}

export async function disable2FA(id: string): Promise<User> {
  return prisma.user.update({
    where: { id },
    data: {
      twoFactorEnabled: false,
      twoFactorSecret: null,
    },
  })
}

export async function completeOnboarding(
  id: string, 
  preferences: { competitionInterests?: string[] }
): Promise<User> {
  return prisma.user.update({
    where: { id },
    data: {
      onboardingCompleted: true,
      onboardingCompletedAt: new Date(),
      preferences: JSON.stringify(preferences),
    },
  })
}

export async function isUsernameTaken(username: string, excludeUserId?: string): Promise<boolean> {
  const user = await prisma.user.findFirst({
    where: {
      username,
      NOT: excludeUserId ? { id: excludeUserId } : undefined,
    },
  })
  return !!user
}

// Activities
export async function getUserActivities(userId: string, limit = 10): Promise<Activity[]> {
  return prisma.activity.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })
}

export async function createActivity(data: {
  userId: string
  type: string
  title: string
  description?: string
  metadata?: Record<string, any>
}): Promise<Activity> {
  return prisma.activity.create({
    data: {
      userId: data.userId,
      type: data.type,
      title: data.title,
      description: data.description,
      metadata: data.metadata ? JSON.stringify(data.metadata) : null,
    },
  })
}

// Friends
export async function getUserFriends(userId: string): Promise<User[]> {
  const friendships = await prisma.friendship.findMany({
    where: {
      OR: [
        { user1Id: userId },
        { user2Id: userId },
      ],
    },
    include: {
      user1: true,
      user2: true,
    },
  })
  
  return friendships.map(f => f.user1Id === userId ? f.user2 : f.user1)
}

export async function sendFriendRequest(senderId: string, receiverId: string): Promise<FriendRequest> {
  return prisma.friendRequest.create({
    data: {
      senderId,
      receiverId,
      status: 'pending',
    },
  })
}

export async function acceptFriendRequest(requestId: string): Promise<void> {
  const request = await prisma.friendRequest.update({
    where: { id: requestId },
    data: { status: 'accepted' },
  })
  
  const [user1Id, user2Id] = [request.senderId, request.receiverId].sort()
  
  await prisma.friendship.create({
    data: { user1Id, user2Id },
  })
}

export async function rejectFriendRequest(requestId: string): Promise<void> {
  await prisma.friendRequest.update({
    where: { id: requestId },
    data: { status: 'rejected' },
  })
}

export async function getPendingFriendRequests(userId: string): Promise<FriendRequest[]> {
  return prisma.friendRequest.findMany({
    where: {
      receiverId: userId,
      status: 'pending',
    },
    include: {
      sender: true,
    },
  })
}

// Notifications
export async function createNotification(data: {
  recipientId: string
  senderId?: string
  type: string
  channel?: string
  title: string
  message: string
  link?: string
  metadata?: Record<string, any>
}): Promise<Notification> {
  return prisma.notification.create({
    data: {
      recipientId: data.recipientId,
      senderId: data.senderId,
      type: data.type,
      channel: data.channel || 'in_app',
      title: data.title,
      message: data.message,
      link: data.link,
      metadata: data.metadata ? JSON.stringify(data.metadata) : null,
    },
  })
}

export async function getUserNotifications(userId: string, limit = 20): Promise<Notification[]> {
  return prisma.notification.findMany({
    where: { recipientId: userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          avatar: true,
        },
      },
    },
  })
}

export async function markNotificationAsRead(id: string): Promise<void> {
  await prisma.notification.update({
    where: { id },
    data: {
      read: true,
      readAt: new Date(),
    },
  })
}

export async function markAllNotificationsAsRead(userId: string): Promise<void> {
  await prisma.notification.updateMany({
    where: {
      recipientId: userId,
      read: false,
    },
    data: {
      read: true,
      readAt: new Date(),
    },
  })
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
  return prisma.notification.count({
    where: {
      recipientId: userId,
      read: false,
    },
  })
}

// Email verification codes
export async function createEmailVerificationCode(email: string, code: string, expiresInMinutes = 10): Promise<void> {
  await prisma.emailVerificationCode.deleteMany({
    where: { email },
  })
  
  await prisma.emailVerificationCode.create({
    data: {
      email,
      code,
      expiresAt: new Date(Date.now() + expiresInMinutes * 60 * 1000),
    },
  })
}

export async function verifyEmailCode(email: string, code: string): Promise<boolean> {
  const record = await prisma.emailVerificationCode.findFirst({
    where: {
      email,
      code,
      expiresAt: { gt: new Date() },
    },
  })
  
  if (record) {
    await prisma.emailVerificationCode.delete({
      where: { id: record.id },
    })
    return true
  }
  
  return false
}

// Leaderboard
export async function getLeaderboard(limit = 15): Promise<User[]> {
  return prisma.user.findMany({
    where: {
      role: 'user',
      score: { gt: 0 },
    },
    orderBy: { score: 'desc' },
    take: limit,
  })
}

// Admin functions
export async function countUsers(): Promise<number> {
  return prisma.user.count()
}

export async function countUsersByRole(): Promise<Record<string, number>> {
  const roles = await prisma.user.groupBy({
    by: ['role'],
    _count: true,
  })
  
  return roles.reduce((acc, r) => {
    acc[r.role] = r._count
    return acc
  }, {} as Record<string, number>)
}

export async function searchUsers(query: string, limit = 20): Promise<User[]> {
  return prisma.user.findMany({
    where: {
      OR: [
        { email: { contains: query } },
        { name: { contains: query } },
        { username: { contains: query } },
      ],
    },
    take: limit,
    orderBy: { createdAt: 'desc' },
  })
}

export async function sendBulkNotification(data: {
  senderId: string
  title: string
  message: string
  targetRole?: string
  link?: string
}): Promise<number> {
  const users = data.targetRole
    ? await prisma.user.findMany({ where: { role: data.targetRole } })
    : await prisma.user.findMany()
  
  const notifications = users.map(user => ({
    recipientId: user.id,
    senderId: data.senderId,
    type: 'admin_broadcast',
    channel: 'in_app',
    title: data.title,
    message: data.message,
    link: data.link,
  }))
  
  const result = await prisma.notification.createMany({
    data: notifications,
  })
  
  return result.count
}

export { prisma }
