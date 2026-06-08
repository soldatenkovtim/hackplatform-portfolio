/**
 * UTM-метки для переходов из мини-приложения и багбаунти (согласованные кампании).
 * Полные URL — как в маркетинговых ссылках; для навигации внутри приложения см. {@link BUG_BOUNTY_CORE_PLATFORM_ENTRY_PATH}.
 */

export const CORE_PLATFORM_MINIAPP_MARKETING_URL =
  'https://core-platform.ru/?utm_source=finam_app&utm_medium=referral&utm_campaign=core-platform_ru_traffic_core-platform_miniapp_202605&utm_content=link_app_core-platform_v1&obj=traffic&plc=miniapp&fmt=link&geo=ru&lang=ru&ver=v1';

/** Кнопка «Открыть HackPlatform X» под блоком «Протестируйте HackPlatform X» на посадке багбаунти. */
export const CORE_PLATFORM_BUGBOUNTY_WELCOME_CTA_URL =
  'https://core-platform.ru/?utm_source=bugbounty&utm_medium=referral&utm_campaign=core-platform_ru_traffic_core-platform_bugbounty_202605&utm_content=link_bugbounty_home_core-platform_v1&obj=traffic&plc=bugbounty_home&fmt=link&geo=ru&lang=ru&ver=v1';

export const BUG_BOUNTY_UTM_QUERY =
  'utm_source=finam_app&utm_medium=referral&utm_campaign=finam_ru_traffic_bugbounty_miniapp_202605&utm_content=link_app_bugbounty_v1&obj=traffic&plc=miniapp&fmt=link&geo=ru&lang=ru&ver=v1';

/** Полная ссылка как в рассылках / QR (хост продакшена коллаба). */
export const BUG_BOUNTY_MARKETING_CANONICAL_URL = `https://demo.hackplatform.dev/bugbounty?${BUG_BOUNTY_UTM_QUERY}`;

const bugBountyMiniappSearchParams = (): URLSearchParams => new URLSearchParams(BUG_BOUNTY_UTM_QUERY);

/**
 * Строка query для редиректа `/bugbounty` → `/bugbounty/core-platform`: только параметры из входящего URL
 * (в т.ч. UTM из рассылок, `bbAuth` и т.п.). Дефолтные UTM не подставляются — органика/поиск
 * остаются без искусственной разметки; явная разметка — через {@link BUG_BOUNTY_CORE_PLATFORM_ENTRY_PATH}
 * или внешнюю {@link BUG_BOUNTY_MARKETING_CANONICAL_URL}.
 */
export function bugBountyRootRedirectQueryString(incoming: URLSearchParams): string {
  return incoming.toString();
}

/** Путь внутри мини-приложения на HackPlatform X с дефолтными UTM посадки (кнопки, `router.push`). */
export const BUG_BOUNTY_CORE_PLATFORM_ENTRY_PATH = `/bugbounty/core-platform?${bugBountyMiniappSearchParams().toString()}`;
