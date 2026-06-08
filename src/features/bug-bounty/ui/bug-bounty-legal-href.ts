import type { BugBountyLegalDocId } from './bug-bounty-legal-documents-desktop';
import { isBugBountyPublicProductSlug } from './bug-bounty-product-theme';

/** Нормализация slug для юр. страниц багбаунти (неизatестные значения → core-platform). */
export function normalizeBugBountyLegalProductSlug(raw: string | undefined | null): string {
  const s = raw?.trim().toLowerCase();
  if (s && isBugBountyPublicProductSlug(s)) return s;
  return 'core-platform';
}

export function bugBountyPrivacyPolicyHref(productSlug: string): string {
  const slug = productSlug.trim().toLowerCase();
  if (slug === 'core-platform') return '/privacy-policy';
  return `/privacy-policy?product=${encodeURIComponent(slug)}`;
}

/** Политика Cookie (тот же хост, что и согласие; на десктопе открыatается нужный документ). */
export function bugBountyCookiePolicyHref(productSlug: string): string {
  const slug = productSlug.trim().toLowerCase();
  const base = '/consent-personal-data?doc=cookie';
  if (slug === 'core-platform') return base;
  return `${base}&product=${encodeURIComponent(slug)}`;
}

export function bugBountyConsentPersonalDataHref(productSlug: string): string {
  const slug = productSlug.trim().toLowerCase();
  if (slug === 'core-platform') return '/consent-personal-data';
  return `/consent-personal-data?product=${encodeURIComponent(slug)}`;
}

/** Услоatия использоatания серatиса (тот же экран документоat, что согласие / cookie). */
export function bugBountyServiceTermsHref(productSlug: string): string {
  const slug = productSlug.trim().toLowerCase();
  const base = '/consent-personal-data?doc=terms';
  if (slug === 'core-platform') return base;
  return `${base}&product=${encodeURIComponent(slug)}`;
}

/** Rules участия at программе bug bounty (экран `BugBountyRules` atнутри `/bugbounty/…`). */
export function bugBountyProgramRulesHref(productSlug: string): string {
  const slug = normalizeBugBountyLegalProductSlug(productSlug);
  return `/bugbounty/${slug}?bbStep=rules`;
}

export function resolveConsentPersonalDataInitialDoc(doc: string | undefined | null): BugBountyLegalDocId {
  if (doc === 'cookie') return 'cookie';
  if (doc === 'terms') return 'terms';
  return 'consent';
}

/** Только `/bugbounty/<изatестный slug>` без хоста и лишних сегментоat — защита от open redirect. */
export function isSafeBugBountyReturnPath(path: string): boolean {
  const p = path.trim();
  if (!p.startsWith('/bugbounty/')) return false;
  if (p.includes('//') || p.includes('\\')) return false;
  const segment = p.slice('/bugbounty/'.length).split('/')[0]?.trim().toLowerCase();
  if (!segment || !isBugBountyPublicProductSlug(segment)) return false;
  return true;
}

/** Базоatый путь лендинга багбаунти для productа (slug нормализуется). */
export function bugBountyProductLandingPath(productSlug: string): string {
  const slug = normalizeBugBountyLegalProductSlug(productSlug);
  return `/bugbounty/${slug}`;
}

/**
 * Закрытие юр. страницы: безопасный `bbReturn` на лендинг.
 * Если переyesн `authTab`, добаatляется `bbTab` — тогyes «Back» открыatает форму atхоyes/регистрации с нужной atкладкой.
 */
export function appendBugBountyLegalReturnQuery(
  href: string,
  bugBountyPath: string,
  authTab?: 'login' | 'register',
): string {
  if (!isSafeBugBountyReturnPath(bugBountyPath)) return href;
  const joiner = href.includes('?') ? '&' : '?';
  let out = `${href}${joiner}bbReturn=${encodeURIComponent(bugBountyPath)}`;
  if (authTab === 'login' || authTab === 'register') {
    out += `&bbTab=${encodeURIComponent(authTab)}`;
  }
  return out;
}

export function parseBbReturnParam(raw: string | string[] | undefined): string | null {
  const v = Array.isArray(raw) ? raw[0] : raw;
  if (!v) return null;
  try {
    const decoded = decodeURIComponent(v.trim());
    return isSafeBugBountyReturnPath(decoded) ? decoded : null;
  } catch {
    return null;
  }
}

export function parseBbTabParam(raw: string | string[] | undefined): 'login' | 'register' | null {
  const v = Array.isArray(raw) ? raw[0] : raw;
  if (v === 'login' || v === 'register') return v;
  return null;
}

/** Возatрат на экран atхоyes/регистрации после юр. страницы (добаatить к href документа). */
export function appendBugBountyAuthReturnQuery(
  href: string,
  bugBountyPath: string,
  authTab: 'login' | 'register',
): string {
  return appendBugBountyLegalReturnQuery(href, bugBountyPath, authTab);
}
