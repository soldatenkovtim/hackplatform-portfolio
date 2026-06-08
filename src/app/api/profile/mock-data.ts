import { ActivityHistoryItem } from '@/entities/user/types'
import { prisma } from '@/lib/prisma'
import { parseUserJsonField, serializeUserDateTime } from '@/lib/user-db-serialize'
import type { User } from '@prisma/client'

// Helper to convert Prisma User to legacy format
function userToLegacy(user: User | null): any | null {
  if (!user) return null
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    username: user.username,
    passwordHash: user.passwordHash,
    phone: user.phone,
    createdAt: user.createdAt.toISOString(),
    lastSeenAt: serializeUserDateTime(user.lastSeenAt),
    avatar: user.avatar,
    position: user.position,
    company: user.company,
    city: user.city,
    bio: user.bio,
    career: user.career,
    role: user.role,
    karma: user.karma,
    rank: user.rank,
    score: user.score,
    competitionsParticipated: user.competitionsParticipated,
    competitionsWon: user.competitionsWon,
    solutionsSubmitted: user.solutionsSubmitted,
    emailVerified: !!user.emailVerified,
    twoFactorEnabled: user.twoFactorEnabled,
    twoFactorSecret: user.twoFactorSecret,
    autoLoginToken: user.autoLoginToken,
    autoLoginTokenExpires: user.autoLoginTokenExpires?.getTime() || null,
    onboardingCompleted: user.onboardingCompleted,
    onboardingCompletedAt: user.onboardingCompletedAt?.toISOString() || null,
    preferences: parseUserJsonField(user.preferences),
    visibilitySettings: parseUserJsonField(user.visibilitySettings),
    agreedToMarketing: user.agreedToMarketing,
    deactivatedAt: user.deactivatedAt?.toISOString() ?? null,
  }
}

// Get all users as Record
export function getMockUsers(): Record<string, any> {
  const result: Record<string, any> = {}
  
  // This is synchronous facade - we'll use cache
  // For actual async operations, use db.ts functions
  return result
}

// Async version for actual use
export async function getMockUsersAsync(): Promise<Record<string, any>> {
  const users = await prisma.user.findMany()
  const result: Record<string, any> = {}
  for (const user of users) {
    result[user.id] = userToLegacy(user)
  }
  return result
}

export function getTakenUsernames(): Set<string> {
  return new Set()
}

export async function getTakenUsernamesAsync(): Promise<Set<string>> {
  const users = await prisma.user.findMany({
    where: { username: { not: null } },
    select: { username: true },
  })
  return new Set(users.map(u => u.username!.toLowerCase()))
}

export function getActivityHistory(): Record<string, ActivityHistoryItem[]> {
  return {}
}

export async function getActivityHistoryAsync(userId: string): Promise<ActivityHistoryItem[]> {
  const activities = await prisma.activity.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  })
  return activities.map(a => ({
    id: a.id,
    type: a.type as ActivityHistoryItem['type'],
    title: a.title,
    description: a.description || '',
    timestamp: a.createdAt.toISOString(),
  }))
}

export async function setMockUser(userId: string, userData: any): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: {
      name: userData.name,
      email: userData.email,
      username: userData.username,
      passwordHash: userData.passwordHash,
      phone: userData.phone,
      avatar: userData.avatar,
      position: userData.position || '',
      company: userData.company || '',
      city: userData.city || '',
      bio: userData.bio || '',
      career: userData.career,
      role: userData.role || 'user',
      karma: userData.karma ?? 10,
      rank: userData.rank,
      score: userData.score ?? 0,
      competitionsParticipated: userData.competitionsParticipated ?? 0,
      competitionsWon: userData.competitionsWon ?? 0,
      solutionsSubmitted: userData.solutionsSubmitted ?? 0,
      emailVerified: userData.emailVerified ? new Date() : null,
      twoFactorEnabled: userData.twoFactorEnabled ?? false,
      twoFactorSecret: userData.twoFactorSecret,
      autoLoginToken: userData.autoLoginToken,
      autoLoginTokenExpires: userData.autoLoginTokenExpires 
        ? new Date(userData.autoLoginTokenExpires) 
        : null,
      onboardingCompleted: userData.onboardingCompleted ?? false,
      onboardingCompletedAt: userData.onboardingCompletedAt 
        ? new Date(userData.onboardingCompletedAt) 
        : null,
      preferences: userData.preferences ? JSON.stringify(userData.preferences) : null,
      visibilitySettings: userData.visibilitySettings 
        ? JSON.stringify(userData.visibilitySettings) 
        : null,
      agreedToMarketing: userData.agreedToMarketing ?? false,
      lastSeenAt: new Date(),
    },
  })
}

export async function setTakenUsername(username: string, isTaken: boolean): Promise<void> {
  // Username uniqueness is handled by the database constraint
  // This function is kept for compatibility but doesn't need to do anything
}

export async function addActivity(
  userId: string, 
  activity: Omit<ActivityHistoryItem, 'id' | 'timestamp'>
): Promise<ActivityHistoryItem> {
  const created = await prisma.activity.create({
    data: {
      userId,
      type: activity.type,
      title: activity.title,
      description: activity.description,
    },
  })
  
  return {
    id: created.id,
    type: created.type as ActivityHistoryItem['type'],
    title: created.title,
    description: created.description || '',
    timestamp: created.createdAt.toISOString(),
  }
}

export async function deleteMockUser(userId: string): Promise<void> {
  const { deactivateUserAccount } = await import('@/lib/deactivate-user-account')
  await deactivateUserAccount(userId)
}

// Friend functions
export async function getFriendships(): Promise<Record<string, string[]>> {
  const friendships = await prisma.friendship.findMany({
    include: { user1: true, user2: true },
  })
  
  const result: Record<string, string[]> = {}
  
  for (const f of friendships) {
    if (!result[f.user1Id]) result[f.user1Id] = []
    if (!result[f.user2Id]) result[f.user2Id] = []
    
    if (!result[f.user1Id].includes(f.user2Id)) {
      result[f.user1Id].push(f.user2Id)
    }
    if (!result[f.user2Id].includes(f.user1Id)) {
      result[f.user2Id].push(f.user1Id)
    }
  }
  
  return result
}

export async function getFriendRequests(): Promise<Record<string, string[]>> {
  const requests = await prisma.friendRequest.findMany({
    where: { status: 'pending' },
  })
  
  const result: Record<string, string[]> = {}
  
  for (const r of requests) {
    if (!result[r.receiverId]) result[r.receiverId] = []
    result[r.receiverId].push(r.senderId)
  }
  
  return result
}

export async function addFriend(userId1: string, userId2: string): Promise<void> {
  const [user1Id, user2Id] = [userId1, userId2].sort()
  
  await prisma.friendship.upsert({
    where: { user1Id_user2Id: { user1Id, user2Id } },
    update: {},
    create: { user1Id, user2Id },
  })
  
  // Remove any pending friend requests
  await prisma.friendRequest.deleteMany({
    where: {
      OR: [
        { senderId: userId1, receiverId: userId2 },
        { senderId: userId2, receiverId: userId1 },
      ],
    },
  })
}

export async function removeFriend(userId1: string, userId2: string): Promise<void> {
  const [user1Id, user2Id] = [userId1, userId2].sort()
  
  await prisma.friendship.deleteMany({
    where: { user1Id, user2Id },
  })
}

export async function addFriendRequest(fromUserId: string, toUserId: string): Promise<void> {
  await prisma.friendRequest.upsert({
    where: { senderId_receiverId: { senderId: fromUserId, receiverId: toUserId } },
    update: {},
    create: {
      senderId: fromUserId,
      receiverId: toUserId,
      status: 'pending',
    },
  })
}

export async function removeFriendRequest(fromUserId: string, toUserId: string): Promise<void> {
  await prisma.friendRequest.deleteMany({
    where: { senderId: fromUserId, receiverId: toUserId },
  })
}

// Following functions (one-way)
export async function getFollowing(): Promise<Record<string, string[]>> {
  // For now, following is not implemented in the new schema
  // Can be added later if needed
  return {}
}

export async function addFollowing(userId: string, targetUserId: string): Promise<void> {
  // Not implemented in new schema
}

export async function removeFollowing(userId: string, targetUserId: string): Promise<void> {
  // Not implemented in new schema
}

// Initialize functions - these are no-ops now as data is in DB
export async function initializeAdminAccount(): Promise<void> {
  // Data is already in DB from migration
}

export async function initializePartnerAccount(): Promise<void> {
  // Data is already in DB from migration
}

export async function initializeMentorAccount(): Promise<void> {
  // Data is already in DB from migration
}

export async function initializeMockFriends(): Promise<void> {
  // Data is already in DB from migration
}

// Find user by email
export function findUserByEmail(email: string): any | null {
  // Synchronous version returns null - use async version
  return null
}

export async function findUserByEmailAsync(email: string): Promise<any | null> {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
  })
  return userToLegacy(user)
}

// Create user with password
export function createUserWithPassword(
  email: string, 
  passwordHash?: string, 
  name?: string,
  phone?: string
): { id: string; user: any } {
  // Synchronous version - should not be used
  throw new Error('Use createUserWithPasswordAsync instead')
}

export async function createUserWithPasswordAsync(
  email: string, 
  passwordHash?: string, 
  name?: string,
  phone?: string
): Promise<{ id: string; user: any }> {
  const normalizedEmail = email.toLowerCase().trim()
  const emailPrefix = normalizedEmail.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_')
  
  // Find unique username
  let username = emailPrefix
  let counter = 1
  while (await prisma.user.findUnique({ where: { username } })) {
    username = `${emailPrefix}${counter}`
    counter++
  }
  
  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      name: name || emailPrefix,
      username,
      passwordHash: passwordHash || null,
      phone: phone || null,
      role: 'user',
      karma: 10,
    },
  })
  
  // Add initial activity
  await prisma.activity.create({
    data: {
      userId: user.id,
      type: 'profile_updated',
      title: 'Profile создан',
      description: 'Вы присоединились к платформе',
    },
  })
  
  return { id: user.id, user: userToLegacy(user) }
}

// Update user password
export async function updateUserPassword(userId: string, passwordHash: string): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  })
}

// 2FA functions
export function getUserTwoFactorSettings(userId: string): { enabled: boolean; secret: string | null } {
  // Sync version - use async
  return { enabled: false, secret: null }
}

export async function getUserTwoFactorSettingsAsync(userId: string): Promise<{ enabled: boolean; secret: string | null }> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { twoFactorEnabled: true, twoFactorSecret: true },
  })
  return {
    enabled: user?.twoFactorEnabled ?? false,
    secret: user?.twoFactorSecret ?? null,
  }
}

export async function setUserTwoFactor(userId: string, enabled: boolean, secret: string | null): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: {
      twoFactorEnabled: enabled,
      twoFactorSecret: secret,
    },
  })
}

export function getUserByEmailTwoFactorStatus(email: string): { enabled: boolean; userId: string | null } {
  // Sync version - use async
  return { enabled: false, userId: null }
}

export async function getUserByEmailTwoFactorStatusAsync(email: string): Promise<{ enabled: boolean; userId: string | null }> {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    select: { id: true, twoFactorEnabled: true },
  })
  return {
    enabled: user?.twoFactorEnabled ?? false,
    userId: user?.id ?? null,
  }
}

// Legacy proxy exports for backward compatibility
// These will work with the sync API returning empty/null values
// Code should be updated to use async versions
export const mockUsers = new Proxy({} as Record<string, any>, {
  get(target, prop: string) {
    // Return undefined - async version should be used
    return undefined
  },
  set(target, prop: string, value) {
    // No-op for sync - use setMockUser async
    setMockUser(prop, value).catch(console.error)
    return true
  },
})

export const takenUsernames = new Proxy(new Set<string>(), {
  get(target, prop: string | symbol) {
    if (prop === 'has') return () => false
    if (prop === 'add') return () => {}
    if (prop === 'delete') return () => {}
    return undefined
  },
})

export const activityHistory = new Proxy({} as Record<string, ActivityHistoryItem[]>, {
  get(target, prop: string) {
    return []
  },
})
