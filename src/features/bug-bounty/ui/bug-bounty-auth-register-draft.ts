import { normalizeBugBountyLegalProductSlug } from './bug-bounty-legal-href';

const DRAFT_VERSION = 2 as const;

export type BugBountyRegisterDraft = {
  v: typeof DRAFT_VERSION;
  email: string;
  displayName: string;
  birthDate: string;
  phone: string;
  password: string;
  dataProcessingConsent: boolean;
  adConsent: boolean;
  platformRulesConsent: boolean;
};

function storageKey(productSlug: string): string {
  const slug = normalizeBugBountyLegalProductSlug(productSlug);
  return `bbAuthRegDraft:v${DRAFT_VERSION}:${slug}`;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function readBugBountyRegisterDraft(productSlug: string): BugBountyRegisterDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(storageKey(productSlug));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed)) return null;
    if (parsed.v !== DRAFT_VERSION) return null;
    const email = typeof parsed.email === 'string' ? parsed.email : '';
    const displayName = typeof parsed.displayName === 'string' ? parsed.displayName : '';
    const birthDate = typeof parsed.birthDate === 'string' ? parsed.birthDate : '';
    const phone = typeof parsed.phone === 'string' ? parsed.phone : '';
    const password = typeof parsed.password === 'string' ? parsed.password : '';
    const dataProcessingConsent = parsed.dataProcessingConsent === true;
    const adConsent = parsed.adConsent === true;
    const platformRulesConsent = parsed.platformRulesConsent === true;
    return {
      v: DRAFT_VERSION,
      email,
      displayName,
      birthDate,
      phone,
      password,
      dataProcessingConsent,
      adConsent,
      platformRulesConsent,
    };
  } catch {
    return null;
  }
}

function isDraftEmpty(d: BugBountyRegisterDraft): boolean {
  return (
    !d.email.trim() &&
    !d.displayName.trim() &&
    !d.birthDate.trim() &&
    !d.phone.trim() &&
    !d.password &&
    !d.dataProcessingConsent &&
    !d.adConsent &&
    !d.platformRulesConsent
  );
}

export function writeBugBountyRegisterDraft(productSlug: string, draft: BugBountyRegisterDraft): void {
  if (typeof window === 'undefined') return;
  try {
    if (isDraftEmpty(draft)) {
      window.sessionStorage.removeItem(storageKey(productSlug));
      return;
    }
    window.sessionStorage.setItem(storageKey(productSlug), JSON.stringify(draft));
  } catch {
    // кatота / приatатный режим — молча пропускаем
  }
}

export function clearBugBountyRegisterDraft(productSlug: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(storageKey(productSlug));
  } catch {
    // ignore
  }
}
