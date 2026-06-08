import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

interface OldUser {
  id: string
  name: string
  email: string
  username?: string
  passwordHash?: string
  phone?: string
  avatar?: string
  position?: string
  company?: string
  city?: string
  bio?: string
  career?: string
  role?: string
  karma?: number
  rank?: number
  score?: number
  competitionsParticipated?: number
  competitionsWon?: number
  solutionsSubmitted?: number
  createdAt?: string
  lastSeenAt?: string
  emailVerified?: boolean
  twoFactorEnabled?: boolean
  twoFactorSecret?: string
  autoLoginToken?: string | null
  autoLoginTokenExpires?: number | null
  onboardingCompleted?: boolean
  onboardingCompletedAt?: string
  preferences?: {
    competitionInterests?: string[]
  }
  visibilitySettings?: Record<string, boolean>
}

interface OldActivity {
  id: string
  type: string
  title: string
  description?: string
  timestamp: string
}

interface OldData {
  users: Record<string, OldUser>
  takenUsernames: string[]
  activityHistory: Record<string, OldActivity[]>
  friendships: Record<string, string[]>
  friendRequests: Record<string, any>
  following: Record<string, string[]>
}

async function main() {
  console.log('Starting migration from JSON to database...')
  
  const dataPath = path.join(process.cwd(), '.data', 'profiles.json')
  
  if (!fs.existsSync(dataPath)) {
    console.log('No profiles.json found, skipping migration')
    return
  }
  
  const rawData = fs.readFileSync(dataPath, 'utf-8')
  const data: OldData = JSON.parse(rawData)
  
  console.log(`Found ${Object.keys(data.users).length} users to migrate`)
  
  // Migrate users
  for (const [userId, oldUser] of Object.entries(data.users)) {
    console.log(`Migrating user: ${oldUser.email}`)
    
    try {
      await prisma.user.upsert({
        where: { id: userId },
        update: {
          email: oldUser.email,
          name: oldUser.name,
          username: oldUser.username,
          passwordHash: oldUser.passwordHash,
          phone: oldUser.phone,
          avatar: oldUser.avatar,
          position: oldUser.position || '',
          company: oldUser.company || '',
          city: oldUser.city || '',
          bio: oldUser.bio || '',
          career: oldUser.career,
          role: oldUser.role || 'user',
          karma: oldUser.karma ?? 10,
          rank: oldUser.rank,
          score: oldUser.score ?? 0,
          competitionsParticipated: oldUser.competitionsParticipated ?? 0,
          competitionsWon: oldUser.competitionsWon ?? 0,
          solutionsSubmitted: oldUser.solutionsSubmitted ?? 0,
          emailVerified: oldUser.emailVerified ? new Date() : null,
          twoFactorEnabled: oldUser.twoFactorEnabled ?? false,
          twoFactorSecret: oldUser.twoFactorSecret,
          autoLoginToken: oldUser.autoLoginToken,
          autoLoginTokenExpires: oldUser.autoLoginTokenExpires 
            ? new Date(oldUser.autoLoginTokenExpires) 
            : null,
          onboardingCompleted: oldUser.onboardingCompleted ?? false,
          onboardingCompletedAt: oldUser.onboardingCompletedAt 
            ? new Date(oldUser.onboardingCompletedAt) 
            : null,
          preferences: oldUser.preferences ? JSON.stringify(oldUser.preferences) : null,
          visibilitySettings: oldUser.visibilitySettings 
            ? JSON.stringify(oldUser.visibilitySettings) 
            : null,
          createdAt: oldUser.createdAt ? new Date(oldUser.createdAt) : new Date(),
          lastSeenAt: oldUser.lastSeenAt ? new Date(oldUser.lastSeenAt) : new Date(),
        },
        create: {
          id: userId,
          email: oldUser.email,
          name: oldUser.name,
          username: oldUser.username,
          passwordHash: oldUser.passwordHash,
          phone: oldUser.phone,
          avatar: oldUser.avatar,
          position: oldUser.position || '',
          company: oldUser.company || '',
          city: oldUser.city || '',
          bio: oldUser.bio || '',
          career: oldUser.career,
          role: oldUser.role || 'user',
          karma: oldUser.karma ?? 10,
          rank: oldUser.rank,
          score: oldUser.score ?? 0,
          competitionsParticipated: oldUser.competitionsParticipated ?? 0,
          competitionsWon: oldUser.competitionsWon ?? 0,
          solutionsSubmitted: oldUser.solutionsSubmitted ?? 0,
          emailVerified: oldUser.emailVerified ? new Date() : null,
          twoFactorEnabled: oldUser.twoFactorEnabled ?? false,
          twoFactorSecret: oldUser.twoFactorSecret,
          autoLoginToken: oldUser.autoLoginToken,
          autoLoginTokenExpires: oldUser.autoLoginTokenExpires 
            ? new Date(oldUser.autoLoginTokenExpires) 
            : null,
          onboardingCompleted: oldUser.onboardingCompleted ?? false,
          onboardingCompletedAt: oldUser.onboardingCompletedAt 
            ? new Date(oldUser.onboardingCompletedAt) 
            : null,
          preferences: oldUser.preferences ? JSON.stringify(oldUser.preferences) : null,
          visibilitySettings: oldUser.visibilitySettings 
            ? JSON.stringify(oldUser.visibilitySettings) 
            : null,
          createdAt: oldUser.createdAt ? new Date(oldUser.createdAt) : new Date(),
          lastSeenAt: oldUser.lastSeenAt ? new Date(oldUser.lastSeenAt) : new Date(),
        },
      })
    } catch (error) {
      console.error(`Error migrating user ${oldUser.email}:`, error)
    }
  }
  
  // Migrate activities
  console.log('Migrating activities...')
  for (const [userId, activities] of Object.entries(data.activityHistory || {})) {
    for (const activity of activities) {
      try {
        await prisma.activity.upsert({
          where: { id: activity.id },
          update: {
            userId,
            type: activity.type,
            title: activity.title,
            description: activity.description,
            createdAt: new Date(activity.timestamp),
          },
          create: {
            id: activity.id,
            userId,
            type: activity.type,
            title: activity.title,
            description: activity.description,
            createdAt: new Date(activity.timestamp),
          },
        })
      } catch (error) {
        console.error(`Error migrating activity ${activity.id}:`, error)
      }
    }
  }
  
  // Migrate friendships
  console.log('Migrating friendships...')
  const processedPairs = new Set<string>()
  
  for (const [userId, friends] of Object.entries(data.friendships || {})) {
    for (const friendId of friends) {
      const pairKey = [userId, friendId].sort().join('-')
      
      if (processedPairs.has(pairKey)) continue
      processedPairs.add(pairKey)
      
      const [user1Id, user2Id] = [userId, friendId].sort()
      
      try {
        await prisma.friendship.upsert({
          where: {
            user1Id_user2Id: { user1Id, user2Id }
          },
          update: {},
          create: {
            user1Id,
            user2Id,
          },
        })
      } catch (error) {
        console.error(`Error migrating friendship ${userId}-${friendId}:`, error)
      }
    }
  }
  
  console.log('Migration completed!')
  
  const userCount = await prisma.user.count()
  const activityCount = await prisma.activity.count()
  const friendshipCount = await prisma.friendship.count()
  
  console.log(`Summary:`)
  console.log(`- Users: ${userCount}`)
  console.log(`- Activities: ${activityCount}`)
  console.log(`- Friendships: ${friendshipCount}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
