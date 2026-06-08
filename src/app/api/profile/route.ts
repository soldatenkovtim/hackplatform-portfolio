import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { getMockUsers, setMockUser, getTakenUsernames, setTakenUsername, addActivity, initializeMockFriends, initializeAdminAccount } from './mock-data'
import { prisma } from '@/lib/prisma'
import { parseUserJsonField, serializeUserDateTime } from '@/lib/user-db-serialize'
import { userHasPasswordInDb } from '@/lib/user-password-status'
import { deactivateUserAccount, isUserDeactivated } from '@/lib/deactivate-user-account'
import { resolveSessionUser } from '@/lib/resolve-session-user'
import { getProfanityRejectionReason } from '@/shared/lib/profanity-filter'

const userProfileSelect = {
  id: true,
  email: true,
  emailVerified: true,
  name: true,
  username: true,
  passwordHash: true,
  phone: true,
  avatar: true,
  position: true,
  company: true,
  city: true,
  bio: true,
  career: true,
  role: true,
  karma: true,
  rank: true,
  score: true,
  competitionsParticipated: true,
  competitionsWon: true,
  solutionsSubmitted: true,
  twoFactorEnabled: true,
  twoFactorSecret: true,
  autoLoginToken: true,
  autoLoginTokenExpires: true,
  onboardingCompleted: true,
  onboardingCompletedAt: true,
  preferences: true,
  visibilitySettings: true,
  collaborationProfile: true,
  agreedToMarketing: true,
  deactivatedAt: true,
  createdAt: true,
  updatedAt: true,
  lastSeenAt: true,
} as const

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    const searchParams = request.nextUrl.searchParams
    const username = searchParams.get('username')
    const userId = searchParams.get('userId')
    
    // Инициализируем искусственных друзей и админ-аккаунт при первом запросе
    initializeMockFriends()
    initializeAdminAccount()
    
    const mockUsers = getMockUsers()
    
    // Если запрашивается профиль другого пользователя по username - публичный доступ
    if (username) {
      // Ищем в базе данных по username, email или id
      const lowerUsername = username.toLowerCase()
      const dbUser = await prisma.user.findFirst({
        where: {
          OR: [
            { username: lowerUsername },
            { email: lowerUsername },
            { id: username },
          ],
        },
        select: userProfileSelect,
      })
      
      if (!dbUser) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 })
      }
      
      // Преобразуем в формат для клиента
      const targetUser = {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        username: dbUser.username,
        phone: dbUser.phone,
        avatar: dbUser.avatar,
        position: dbUser.position,
        company: dbUser.company,
        city: dbUser.city,
        bio: dbUser.bio,
        career: dbUser.career,
        createdAt: dbUser.createdAt.toISOString(),
        lastSeenAt: serializeUserDateTime(dbUser.lastSeenAt),
        karma: dbUser.karma,
        isVerified: !!dbUser.emailVerified,
        visibilitySettings: parseUserJsonField<Record<string, boolean>>(dbUser.visibilitySettings),
      }
      
      // Возвращаем профиль без email (для безопасности)
      // Для других пользователей возвращаем только публичные данные
      const { email, visibilitySettings, ...publicProfile } = targetUser
      
      // Filterуем данные на основе настроек видимости
      // Если настройки видимости не заданы, считаем все публичным
      const settings = visibilitySettings || {}
      
      // Возвращаем профиль с настройками видимости для фильтрации на клиенте
      return NextResponse.json({
        ...publicProfile,
        visibilitySettings: settings,
      })
    }
    
    // Для запроса своего профиля или по userId требуется авторизация
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const currentUserId = (session.user as any).id || session.user.email
    
    // Если запрашивается профиль другого пользователя по userId
    if (userId) {
      const dbUser = await prisma.user.findUnique({
        where: { id: userId },
        select: userProfileSelect,
      })
      
      if (!dbUser) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 })
      }
      
      const targetUser = {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        username: dbUser.username,
        phone: dbUser.phone,
        avatar: dbUser.avatar,
        position: dbUser.position,
        company: dbUser.company,
        city: dbUser.city,
        bio: dbUser.bio,
        career: dbUser.career,
        createdAt: dbUser.createdAt.toISOString(),
        lastSeenAt: serializeUserDateTime(dbUser.lastSeenAt),
        karma: dbUser.karma,
        isVerified: !!dbUser.emailVerified,
        visibilitySettings: parseUserJsonField<Record<string, boolean>>(dbUser.visibilitySettings),
      }
      
      // Возвращаем профиль без email (для безопасности)
      const { email, visibilitySettings, ...publicProfile } = targetUser
      const settings = visibilitySettings || {}
      
      return NextResponse.json({
        ...publicProfile,
        visibilitySettings: settings,
      })
    }
    
    // Получаем или создаем профиль текущего пользователя из базы данных
    let dbUser = await prisma.user.findUnique({
      where: { id: currentUserId },
      select: userProfileSelect,
    })
    
    if (!dbUser) {
      dbUser = await prisma.user.findUnique({
        where: { email: session.user.email || '' },
        select: userProfileSelect,
      })
    }
    
    if (!dbUser) {
      const sessionEmail = (session.user.email || '').trim().toLowerCase()
      if (sessionEmail) {
        const existingByEmail = await prisma.user.findUnique({
          where: { email: sessionEmail },
          select: userProfileSelect,
        })
        if (existingByEmail) {
          dbUser = existingByEmail
        }
      }
    }

    if (dbUser && isUserDeactivated(dbUser)) {
      return NextResponse.json({ error: 'Account deactivated' }, { status: 403 })
    }

    if (!dbUser) {
      // Создаем нового пользователя только если почты ещё нет в БД
      const emailPrefix = (session.user.email || 'user').split('@')[0].replace(/[^a-zA-Z0-9_]/g, '_')
      let username = emailPrefix
      let counter = 1
      while (await prisma.user.findUnique({ where: { username } })) {
        username = `${emailPrefix}${counter}`
        counter++
      }
      
      dbUser = await prisma.user.create({
        data: {
          id: currentUserId,
          email: session.user.email || '',
          name: session.user.name || 'Пользователь',
          username,
          avatar: session.user.image || null,
          karma: 10,
        },
        select: userProfileSelect,
      })
      
      // Добавляем начальную активность
      await addActivity(currentUserId, {
        type: 'profile_updated',
        title: 'Profile создан',
        description: 'Вы присоединились к платформе',
      })
    } else {
      // Обновляем время последнего визита
      dbUser = await prisma.user.update({
        where: { id: dbUser.id },
        data: { lastSeenAt: new Date() },
        select: userProfileSelect,
      })
    }
    
    const currentUser = {
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      username: dbUser.username,
      phone: dbUser.phone,
      avatar: dbUser.avatar,
      position: dbUser.position,
      company: dbUser.company,
      city: dbUser.city,
      bio: dbUser.bio,
      career: dbUser.career,
      createdAt: dbUser.createdAt.toISOString(),
      lastSeenAt: serializeUserDateTime(dbUser.lastSeenAt),
      karma: dbUser.karma,
      isVerified: !!dbUser.emailVerified,
      hasPassword: await userHasPasswordInDb(dbUser.id, dbUser.email),
      visibilitySettings: parseUserJsonField<Record<string, boolean>>(dbUser.visibilitySettings),
      collaborationProfile: parseUserJsonField<Record<string, unknown>>(dbUser.collaborationProfile),
    }
    
    return NextResponse.json(currentUser)
  } catch (error) {
    console.error('Error fetching profile:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const sessionUserId = (session.user as any).id || session.user.email
    const body = await request.json()
    const { username, name, avatar, position, company, city, visibilitySettings, bio, career, email, phone, collaborationProfile } = body as { 
      username?: string
      name?: string
      avatar?: string | null
      position?: string | null
      company?: string | null
      city?: string | null
      bio?: string | null
      career?: string | null
      email?: string
      phone?: string | null
      visibilitySettings?: Record<string, boolean>
      collaborationProfile?: Record<string, unknown> | null
    }

    let dbUser = await prisma.user.findUnique({
      where: { id: sessionUserId },
      select: userProfileSelect,
    })
    
    if (!dbUser) {
      dbUser = await prisma.user.findUnique({
        where: { email: session.user.email || '' },
        select: userProfileSelect,
      })
    }
    
    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Валидация username
    if (username !== undefined) {
      // Проверяем формат username
      if (username && !/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
        return NextResponse.json(
          { error: 'Username должен содержать только буквы, цифры и подчеркивания, от 3 до 20 символов' },
          { status: 400 }
        )
      }

      const usernameProfanity = username ? getProfanityRejectionReason(username, 'username') : null
      if (usernameProfanity) {
        return NextResponse.json({ error: usernameProfanity }, { status: 400 })
      }

      // Проверяем, не занят ли username
      if (username && username !== dbUser.username) {
        const existingUser = await prisma.user.findFirst({
          where: {
            username: username.toLowerCase(),
            NOT: { id: dbUser.id },
          },
        })
        
        if (existingUser) {
          return NextResponse.json(
            { error: 'Этот username уже занят' },
            { status: 409 }
          )
        }
      }
    }

    // Собираем данные для обновления
    const changes: string[] = []
    const updateData: any = {}
    
    if (username !== undefined && username !== dbUser.username) {
      updateData.username = username || null
      if (username) {
        changes.push(`username изменен на @${username}`)
      } else {
        changes.push('username удален')
      }
    }
    if (name !== undefined && name !== dbUser.name) {
      const nameProfanity = name?.trim() ? getProfanityRejectionReason(name, 'name') : null
      if (nameProfanity) {
        return NextResponse.json({ error: nameProfanity }, { status: 400 })
      }
      updateData.name = name
      changes.push(`имя изменено на "${name}"`)
    }
    if (avatar !== undefined && avatar !== dbUser.avatar) {
      updateData.avatar = avatar
      if (!avatar) {
        updateData.avatarData = null
        updateData.avatarMime = null
        changes.push('аватар удален')
      } else {
        changes.push('аватар обновлен')
      }
    }
    if (position !== undefined) {
      const newPosition = (position === '' || position === null || !position?.trim()) ? null : position.trim()
      if (newPosition !== (dbUser.position || null)) {
        updateData.position = newPosition
        if (newPosition) {
          changes.push(`должность изменена на "${newPosition}"`)
        } else {
          changes.push('должность удалена')
        }
      }
    }
    if (company !== undefined) {
      const newCompany = (company === '' || company === null || !company?.trim()) ? null : company.trim()
      if (newCompany !== (dbUser.company || null)) {
        updateData.company = newCompany
        if (newCompany) {
          changes.push(`компания изменена на "${newCompany}"`)
        } else {
          changes.push('компания удалена')
        }
      }
    }
    if (city !== undefined) {
      const newCity = (city === '' || city === null || !city?.trim()) ? null : city.trim()
      if (newCity !== (dbUser.city || null)) {
        updateData.city = newCity
        if (newCity) {
          changes.push(`город изменен на "${newCity}"`)
        } else {
          changes.push('город удален')
        }
      }
    }
    if (visibilitySettings !== undefined) {
      updateData.visibilitySettings = JSON.stringify(visibilitySettings)
      changes.push('настройки видимости обновлены')
    }

    // Анкета «Сотрудничество» (HackPlatform Collab): мерджим частичные ответы по шагам,
    // чтобы каждый промт мог дописывать свой элемент, не затирая предыдущие.
    if (collaborationProfile !== undefined) {
      if (collaborationProfile === null) {
        updateData.collaborationProfile = null
        changes.push('анкета «Сотрудничество» очищена')
      } else {
        const existing = parseUserJsonField<Record<string, unknown>>(dbUser.collaborationProfile) || {}
        const merged = { ...existing, ...collaborationProfile }
        updateData.collaborationProfile = JSON.stringify(merged)
        changes.push('анкета «Сотрудничество» обновлена')
      }
    }
    
    // Обработка поля bio
    if (body.bio !== undefined) {
      const newBio = (body.bio === '' || body.bio === null || !body.bio?.trim()) ? null : body.bio.trim()
      if (newBio !== (dbUser.bio || null)) {
        updateData.bio = newBio
        if (newBio) {
          changes.push('информация "О себе" обновлена')
        } else {
          changes.push('информация "О себе" удалена')
        }
      }
    }
    
    // Обработка поля career
    if (body.career !== undefined) {
      const newCareer = (body.career === '' || body.career === null || !body.career?.trim()) ? null : body.career.trim()
      if (newCareer !== (dbUser.career || null)) {
        updateData.career = newCareer
        if (newCareer) {
          changes.push('информация о карьере обновлена')
        } else {
          changes.push('информация о карьере удалена')
        }
      }
    }
    
    // Обработка поля phone
    if (phone !== undefined) {
      const newPhone = (phone === '' || phone === null || !phone?.trim()) ? null : phone.trim()
      if (newPhone !== (dbUser.phone || null)) {
        updateData.phone = newPhone
        if (newPhone) {
          changes.push(`телефон изменен на "${newPhone}"`)
        } else {
          changes.push('телефон удален')
        }
      }
    }

    // Сохраняем обновленный профиль
    if (Object.keys(updateData).length > 0) {
      dbUser = await prisma.user.update({
        where: { id: dbUser.id },
        data: updateData,
        select: userProfileSelect,
      })
      
      // Добавляем активность при изменениях
      if (changes.length > 0) {
        await addActivity(dbUser.id, {
          type: 'profile_updated',
          title: 'Profile обновлен',
          description: changes.join(', '),
        })
      }
    }

    const updatedUser = {
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      username: dbUser.username,
      phone: dbUser.phone,
      avatar: dbUser.avatar,
      position: dbUser.position,
      company: dbUser.company,
      city: dbUser.city,
      bio: dbUser.bio,
      career: dbUser.career,
      createdAt: dbUser.createdAt.toISOString(),
      lastSeenAt: serializeUserDateTime(dbUser.lastSeenAt),
      karma: dbUser.karma,
      isVerified: !!dbUser.emailVerified,
      visibilitySettings: parseUserJsonField<Record<string, boolean>>(dbUser.visibilitySettings),
      collaborationProfile: parseUserJsonField<Record<string, unknown>>(dbUser.collaborationProfile),
    }

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error('Error updating profile:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE() {
  try {
    const session = await getSession()

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const dbUser = await resolveSessionUser(session)

    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (isUserDeactivated(dbUser)) {
      return NextResponse.json({ error: 'Аккаунт уже деактивирован' }, { status: 400 })
    }

    await deactivateUserAccount(dbUser.id)

    return NextResponse.json({
      success: true,
      message: 'Аккаунт деактивирован. Email и телефон сохранены для связи по рассылкам.',
    })
  } catch (error) {
    console.error('Error deactivating account:', error)
    const message =
      error instanceof Error && error.message === 'USER_NOT_FOUND'
        ? 'Пользователь не найден'
        : 'Не удалось деактивировать аккаунт. Попробуйте позже или обратитесь в поддержку.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
