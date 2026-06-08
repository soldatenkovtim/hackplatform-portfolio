import { type NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from './auth'
import { UserRole } from '@/entities/user/types'
import { requireRootAdmin } from './require-root-admin'

/**
 * Проверяет, является ли текущий пользователь администратором
 */
export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser()
  return (user as any)?.role === 'admin'
}

/**
 * Проверяет, является ли пользователь администратором (синхронная версия для клиентской стороны)
 */
export function isAdminClient(user: any): boolean {
  return user?.role === 'admin'
}

/**
 * Проверяет права администратора и возвращает ошибку, если пользователь не админ
 * Используется в API routes
 */
export async function requireAdmin(request?: NextRequest) {
  return requireRootAdmin(request)
}

/**
 * Получает текущего пользователя и проверяет, является ли он администратором
 * Возвращает объект с пользователем и флагом isAdmin
 */
export async function getAdminUser() {
  const user = await getCurrentUser()
  const admin = (user as any)?.role === 'admin'
  return { user, isAdmin: admin }
}
