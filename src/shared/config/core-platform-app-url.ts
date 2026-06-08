import { CORE_PLATFORM_MINIAPP_MARKETING_URL } from '@/shared/config/marketing-urls';

/** HackPlatform X (продукт); мини-приложение не проверяет регистрацию в БД продукта. */
export const CORE_PLATFORM_APP_URL =
  process.env.NEXT_PUBLIC_CORE_PLATFORM_URL ?? CORE_PLATFORM_MINIAPP_MARKETING_URL;
