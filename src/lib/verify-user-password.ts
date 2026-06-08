import bcrypt from 'bcryptjs'
import { verifyPasswordScrypt } from '@/lib/bug-bounty/password'

/**
 * HackPlatform: bcrypt. Bug bounty (miniapp): scrypt$….
 * Один аккаунт может иметь хэш любого формата после миграции.
 */
export async function verifyUserPassword(
  plain: string,
  stored: string | null | undefined,
): Promise<boolean> {
  if (!stored) return false
  if (stored.startsWith('scrypt$')) {
    return verifyPasswordScrypt(plain, stored)
  }
  return bcrypt.compare(plain, stored)
}
