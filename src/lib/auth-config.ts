import { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import EmailProvider from 'next-auth/providers/email'
import YandexProvider from 'next-auth/providers/yandex'
import CredentialsProvider from 'next-auth/providers/credentials'
import type { OAuthConfig, OAuthUserConfig } from 'next-auth/providers/oauth'
import { prisma } from '@/lib/prisma'
import { verifyUserPassword } from '@/lib/verify-user-password'

// Check required environment variables
const hasGoogleConfig = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
const hasYandexConfig = process.env.YANDEX_CLIENT_ID && process.env.YANDEX_CLIENT_SECRET
const hasEmailConfig = process.env.EMAIL_SERVER_HOST && process.env.EMAIL_SERVER_USER
const hasFinamConfig = process.env.OAUTH_CLIENT_ID && process.env.OAUTH_CLIENT_SECRET

const providers: NextAuthOptions['providers'] = []

if (hasGoogleConfig) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    })
  )
}

if (hasYandexConfig) {
  providers.push(
    YandexProvider({
      clientId: process.env.YANDEX_CLIENT_ID!,
      clientSecret: process.env.YANDEX_CLIENT_SECRET!,
    })
  )
}

if (hasEmailConfig) {
  providers.push(
    EmailProvider({
      server: {
        host: process.env.EMAIL_SERVER_HOST!,
        port: Number(process.env.EMAIL_SERVER_PORT) || 587,
        auth: {
          user: process.env.EMAIL_SERVER_USER!,
          pass: process.env.EMAIL_SERVER_PASSWORD || '',
        },
      },
      from: process.env.EMAIL_FROM || 'noreply@hackplatform.com',
    })
  )
}

// Провайдер HackPlatformа (OAuth)
if (hasFinamConfig) {
  const finamProvider: OAuthConfig<any> = {
    id: 'finam',
    name: 'HackPlatform',
    type: 'oauth',
    clientId: process.env.OAUTH_CLIENT_ID!,
    clientSecret: process.env.OAUTH_CLIENT_SECRET!,
    authorization: {
      url: process.env.OAUTH_AUTHORIZATION_URL || 'https://oauth.demo.hackplatform.dev/authorize',
      params: {
        scope: process.env.OAUTH_SCOPE || 'openid profile email',
        response_type: 'code',
      },
    },
    token: process.env.OAUTH_TOKEN_URL || 'https://oauth.demo.hackplatform.dev/token',
    userinfo: process.env.OAUTH_USERINFO_URL || 'https://oauth.demo.hackplatform.dev/userinfo',
    profile(profile: any) {
      return {
        id: profile.sub || profile.id || profile.email,
        name: profile.name || profile.full_name || profile.email,
        email: profile.email,
        image: profile.picture || profile.avatar_url || null,
      }
    },
  }
  providers.push(finamProvider)
}

// Провайдер для входа по email + пароль
providers.push(
  CredentialsProvider({
    id: 'credentials',
    name: 'Email и пароль',
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Пароль', type: 'password' },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) {
        throw new Error('Email и пароль обязательны')
      }

      try {
        const email = credentials.email.trim().toLowerCase()
        const user = await prisma.user.findUnique({ where: { email } })

        if (!user) {
          throw new Error('Пользователь не найден')
        }

        if (user.deactivatedAt) {
          throw new Error('Аккаунт деактивирован')
        }

        if (!user.passwordHash) {
          throw new Error('Этот аккаунт использует другой способ входа')
        }

        const isPasswordValid = await verifyUserPassword(credentials.password, user.passwordHash)

        if (!isPasswordValid) {
          throw new Error('Неверный пароль')
        }

        await prisma.user.update({
          where: { id: user.id },
          data: { lastSeenAt: new Date() },
        })

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.avatar || null,
        }
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Error авторизации'
        throw new Error(message)
      }
    },
  })
)

// Провайдер для автоматической авторизации после верификации email
providers.push(
  CredentialsProvider({
    id: 'verified-user',
    name: 'Verified User Login',
    credentials: {
      email: { label: 'Email', type: 'email' },
      token: { label: 'Token', type: 'text' },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.token) {
        return null
      }

      try {
        const mockDataModule = await import('@/app/api/profile/mock-data').catch(() => null)
        if (!mockDataModule) {
          return null
        }

        const user = await mockDataModule.findUserByEmailAsync(credentials.email)
        
        if (!user) {
          return null
        }

        if (user.deactivatedAt) {
          return null
        }

        // Проверяем токен авто-логина
        if (!user.autoLoginToken || user.autoLoginToken !== credentials.token) {
          return null
        }

        // Проверяем срок действия токена (5 минут)
        if (user.autoLoginTokenExpires && Date.now() > user.autoLoginTokenExpires) {
          return null
        }

        // Очищаем токен после использования
        await mockDataModule.setMockUser(user.id, {
          ...user,
          autoLoginToken: null,
          autoLoginTokenExpires: null,
          lastSeenAt: new Date().toISOString(),
        })

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.avatar || null,
        }
      } catch (error: any) {
        return null
      }
    },
  })
)

// Тестовый провайдер для разработки (всегда доступен)
providers.push(
  CredentialsProvider({
    id: 'test',
    name: 'Тестовый Логин',
    credentials: {},
    async authorize() {
      const fallback = {
        id: 'test-user-1',
        name: 'Тестовый Пользователь',
        email: 'test@hackplatform.com',
        image: null as string | null,
      }
      try {
        const { prisma } = await import('@/lib/prisma')
        const dbUser = await prisma.user.findUnique({
          where: { id: fallback.id },
          select: { name: true, email: true, avatar: true },
        })
        if (dbUser) {
          return {
            ...fallback,
            name: dbUser.name || fallback.name,
            email: dbUser.email || fallback.email,
            image: dbUser.avatar,
          }
        }
      } catch {
        // БД недоступна — используем fallback
      }
      return fallback
    },
  })
)

// Админ-провайдер для входа как администратор
providers.push(
  CredentialsProvider({
    id: 'admin',
    name: 'Админ Логин',
    credentials: {
      secretKey: { label: 'Secret key', type: 'password' },
    },
    async authorize(credentials) {
      // Secret key check (production only)
      const adminSecret = process.env.ADMIN_SECRET || process.env.NEXT_PUBLIC_ADMIN_SECRET
      const isDevelopment = process.env.NODE_ENV === 'development'
      
      // Require secret key in production
      if (!isDevelopment && adminSecret) {
        const providedSecret = credentials?.secretKey
        if (!providedSecret || typeof providedSecret !== 'string' || providedSecret !== adminSecret) {
          console.warn('Неверная попытка входа администратора')
          return null
        }
      }
      
      // Initialize admin account if missing
      try {
        const mockDataModule = await import('@/app/api/profile/mock-data').catch(() => null)
        if (mockDataModule) {
          mockDataModule.initializeAdminAccount()
        }
      } catch (error) {
        console.error('Error initializing admin account:', error)
      }
      
      // Return admin account
      return {
        id: 'admin-1',
        name: 'Administrator',
        email: 'admin@example.com',
        image: null,
      }
    },
  })
)

// Partner credentials provider
providers.push(
  CredentialsProvider({
    id: 'partner',
    name: 'Partner login',
    credentials: {
      secretKey: { label: 'Secret key', type: 'password' },
    },
    async authorize(credentials) {
      // Secret key check (production only)
      const partnerSecret = process.env.PARTNER_SECRET || process.env.NEXT_PUBLIC_PARTNER_SECRET
      const isDevelopment = process.env.NODE_ENV === 'development'
      
      // Require secret key in production
      if (!isDevelopment && partnerSecret) {
        const providedSecret = credentials?.secretKey
        if (!providedSecret || typeof providedSecret !== 'string' || providedSecret !== partnerSecret) {
          console.warn('Неверная попытка входа партнера')
          return null
        }
      }
      
      // Инициализируем партнер-аккаунт если его еще нет
      try {
        const mockDataModule = await import('@/app/api/profile/mock-data').catch(() => null)
        if (mockDataModule) {
          mockDataModule.initializePartnerAccount()
        }
      } catch (error) {
        console.error('Error initializing partner account:', error)
      }
      
      // Возвращаем партнер-аккаунт (Acme Exchange)
      return {
        id: 'partner-1',
        name: 'Acme Exchange',
        email: 'partner@example.com',
        image: null,
      }
    },
  })
)

// Провайдер для менторов
providers.push(
  CredentialsProvider({
    id: 'mentor',
    name: 'Mentor Логин',
    credentials: {
      secretKey: { label: 'Secret key', type: 'password' },
    },
    async authorize(credentials) {
      // Secret key check (production only)
      const mentorSecret = process.env.MENTOR_SECRET || process.env.NEXT_PUBLIC_MENTOR_SECRET
      const isDevelopment = process.env.NODE_ENV === 'development'
      
      // Require secret key in production
      if (!isDevelopment && mentorSecret) {
        const providedSecret = credentials?.secretKey
        if (!providedSecret || typeof providedSecret !== 'string' || providedSecret !== mentorSecret) {
          console.warn('Неверная попытка входа ментора')
          return null
        }
      }
      
      // Инициализируем ментор-аккаунт если его еще нет
      try {
        const mockDataModule = await import('@/app/api/profile/mock-data').catch(() => null)
        if (mockDataModule) {
          mockDataModule.initializeMentorAccount()
        }
      } catch (error) {
        console.error('Error initializing mentor account:', error)
      }
      
      // Возвращаем ментор-аккаунт
      return {
        id: 'mentor-1',
        name: 'Mentor',
        email: 'mentor@example.com',
        image: null,
      }
    },
  })
)

// Провайдер для судей
providers.push(
  CredentialsProvider({
    id: 'judge',
    name: 'Судья Логин',
    credentials: {
      secretKey: { label: 'Secret key', type: 'password' },
    },
    async authorize(credentials) {
      // Secret key check (production only)
      const judgeSecret = process.env.JUDGE_SECRET || process.env.NEXT_PUBLIC_JUDGE_SECRET
      const isDevelopment = process.env.NODE_ENV === 'development'
      
      // Require secret key in production
      if (!isDevelopment && judgeSecret) {
        const providedSecret = credentials?.secretKey
        if (!providedSecret || typeof providedSecret !== 'string' || providedSecret !== judgeSecret) {
          console.warn('Неверная попытка входа судьи')
          return null
        }
      }
      
      // Судья-аккаунт инициализируется автоматически при первом входе
      
      // Возвращаем судья-аккаунт
      return {
        id: 'judge-1',
        name: 'Судья',
        email: 'judge@hackplatform.com',
        image: null,
      }
    },
  })
)

// Проверяем наличие обязательных переменных
if (!process.env.NEXTAUTH_SECRET) {
  console.warn('⚠️ NEXTAUTH_SECRET не установлен! Авторизация может не работать.')
  console.warn('Создайте файл .env.local и добавьте: NEXTAUTH_SECRET=your-secret-key')
}

if (providers.length === 0) {
  console.warn('⚠️ Нет настроенных провайдеров авторизации!')
  console.warn('Добавьте хотя бы один провайдер в .env.local:')
  console.warn('- GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET для Google')
  console.warn('- YANDEX_CLIENT_ID и YANDEX_CLIENT_SECRET для Yandex')
  console.warn('- OAUTH_CLIENT_ID и OAUTH_CLIENT_SECRET для HackPlatform')
  console.warn('- EMAIL_SERVER_HOST и EMAIL_SERVER_USER для Email')
}

export const authOptions: NextAuthOptions = {
  providers,
  pages: {
    signIn: '/auth',
    signOut: '/',
    error: '/auth',
    verifyRequest: '/auth/verify-request',
  },
  callbacks: {
    async session({ session, token }) {
      if (session.user && token.sub) {
        (session.user as any).id = token.sub
        
        // Если роль уже есть в токене (для спец. аккаунтов), используем её
        if (token.role) {
          ;(session.user as any).role = token.role
        } else {
          // Загружаем данные профиля из базы данных
          try {
            const { prisma } = await import('@/lib/prisma')
            const userId = token.sub || session.user.email
            if (!userId) return session
            
            const userProfile = await prisma.user.findUnique({
              where: { id: userId },
            })
              
            if (userProfile) {
              session.user.name = userProfile.name || session.user.name
              session.user.image = userProfile.avatar || session.user.image
              ;(session.user as any).username = userProfile.username
              ;(session.user as any).profileUpdated = userProfile.lastSeenAt?.toISOString()
              ;(session.user as any).role = userProfile.role || 'user'
              ;(session.user as any).hasPassword = !!userProfile.passwordHash
            } else {
              ;(session.user as any).role = 'user'
            }
          } catch (error) {
            ;(session.user as any).role = 'user'
          }
        }
      }
      return session
    },
    async jwt({ token, user, trigger }) {
      // Если это новый пользователь, добавляем его ID
      if (user) {
        token.id = user.id
        // Для специальных аккаунтов сразу устанавливаем роль
        if (user.id === 'admin-1') {
          token.role = 'admin'
        } else if (user.id === 'partner-1') {
          token.role = 'partner'
        } else if (user.id === 'mentor-1') {
          token.role = 'mentor'
        } else if (user.id === 'judge-1') {
          token.role = 'judge'
        }
      }
      
      return token
    },
    async redirect({ url, baseUrl }) {
      // Если url начинается с baseUrl, используем его
      if (url.startsWith(baseUrl)) return url
      // Если url относительный, добавляем baseUrl
      if (url.startsWith('/')) return `${baseUrl}${url}`
      // Иначе возвращаем baseUrl
      return baseUrl
    },
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
}
