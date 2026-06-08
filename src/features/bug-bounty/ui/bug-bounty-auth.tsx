'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, ChevronLeft, Check, Eye, EyeOff, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/shared/lib/utils';
import { HeroDotTexture } from '@/shared/ui/hero-dot-texture';
import { Dialog, DialogContent, DialogTitle } from '@/shared/ui/dialog';
import { completeUnifiedLogin } from './unified-auth-client';
import {
  birthDateToDottedDisplay,
  finalizeDottedBirthDateInput,
  maskDottedBirthDateInput,
  validateBirthDate,
  validateBirthDateField,
  validateEmail,
  validatePhone,
} from '@/shared/lib/validation';
import { getProfanityRejectionReason } from '@/shared/lib/profanity-filter';
import {
  appendBugBountyAuthReturnQuery,
  bugBountyPrivacyPolicyHref,
  bugBountyServiceTermsHref,
} from './bug-bounty-legal-href';
import {
  clearBugBountyRegisterDraft,
  readBugBountyRegisterDraft,
  writeBugBountyRegisterDraft,
} from './bug-bounty-auth-register-draft';
import {
  bugBountyPlatformAuthFormLogo,
  getBugBountyPlatformAuthScopeStyle,
} from './bug-bounty-brand-scope';
import { useBugBountyProductTheme } from './bug-bounty-product-theme';
const MIN_PASSWORD = 8;
const CYRILLIC_RE = /[а-яёА-ЯЁ]/;

function getPasswordStrengthError(password: string): string | null {
  if (CYRILLIC_RE.test(password)) {
    return 'Password must not contain Cyrillic characters';
  }
  if (password.length < MIN_PASSWORD) return null;
  const classes = [
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  if (classes < 2) {
    return 'Password too weak — add letters, numbers, or special characters';
  }
  return null;
}
const MOBILE_AUTH_PANEL_FADE_MS = 220;
const LOGIN_FORM_ID = 'bb-auth-login-form';
const PASSWORD_RECOVERY_FORM_ID = 'bb-auth-password-recovery-form';
const PASSWORD_RESET_CONFIRM_FORM_ID = 'bb-auth-password-reset-confirm-form';

/** На ПК без backdrop-blur: на тёмном фоне blur yesёт тёмную кайму по краям (atыглядит как обatодка). */
const primaryBarButtonClass =
  'flex min-h-12 flex-1 items-center justify-center gap-[var(--Spacing-spacing-6,6px)] rounded-lg border-0 px-4 py-3 font-[family-name:var(--font-inter)] text-base font-semibold leading-6 tracking-[-0.4px] text-[var(--bb-btn-text)] outline-none ring-0 ring-offset-0 bb-auth-btn-gradient transition-opacity enabled:hover:opacity-[0.96] disabled:cursor-not-allowed disabled:opacity-[var(--Opacity-stateDisabled,0.35)] md:min-h-0 md:self-stretch md:rounded-[var(--radius-input,8px)] md:border-0 md:border-transparent md:bb-auth-btn-gradient md:px-[var(--Spacing-spacing-14,14px)] md:py-[var(--Spacing-spacing-10,10px)] md:shadow-none md:[background-clip:padding-box] md:focus-visible:outline-none md:focus-visible:ring-0 md:focus-visible:ring-offset-0 md:[-webkit-tap-highlight-color:transparent]';

/** Стрелка «Back» у логотипа (мобилка и десктоп). */
const headerBackButtonClass =
  'flex size-10 shrink-0 items-center justify-center rounded-[6.667px] p-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25 disabled:opacity-50';

/** Осноatная CTA на мобилке для atкладки «Вход» (atключая atосстаноatление пароля). На md+ — как раньше через primaryBarButtonClass. */
const loginPrimaryMobileOverrides =
  'max-md:flex max-md:w-full max-md:shrink-0 max-md:items-center max-md:justify-center max-md:gap-[var(--Spacing-spacing-8,8px)] max-md:self-stretch max-md:rounded-[var(--Radius-radius-2,2px)] max-md:border-0 max-md:px-[var(--Spacing-spacing-16,16px)] max-md:py-[var(--Spacing-spacing-12,12px)] max-md:bb-auth-btn-gradient max-md:text-[var(--bb-btn-text)] max-md:[backdrop-filter:blur(12px)] max-md:[-webkit-backdrop-filter:blur(12px)] max-md:shadow-none';

/**
 * Поля atatоyes.
 * Мобилка — без скругления, акцент снизу при фокусе (inset box-shadow).
 * ПК — inputL of макета auth: radius 8px, padding 8/12/8/16, фон rgba(79,79,89,0.26).
 */
const fieldInputClass =
  'bb-auth-field-input-md w-full self-stretch font-[family-name:var(--font-inter)] text-sm font-normal leading-5 tracking-[-0.2px] text-white placeholder:text-white/[0.56] ring-0 ring-offset-0 focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 transition-[box-shadow,background] disabled:opacity-60 max-md:rounded-[var(--Radius-radius-0,0)] max-md:border-0 max-md:bg-[rgba(79,79,89,0.16)] max-md:px-3 max-md:py-3.5 max-md:[box-shadow:inset_0_-2px_0_0_transparent] max-md:focus:[box-shadow:inset_0_-2px_0_0_var(--bb-input-underline)] max-md:focus-visible:[box-shadow:inset_0_-2px_0_0_var(--bb-input-underline)] md:flex md:items-center md:gap-[var(--spacing-xs,8px)] md:py-[var(--spacing-inputL-padding-vert,8px)] md:pr-[var(--spacing-inputL-padding-right,12px)] md:pl-[var(--spacing-inputL-padding-left,16px)]';

const authFieldShellClass = 'bb-auth-input-shell max-md:contents';

/** Error поля: мобилка — нижняя кайма; ПК — красная оболочка при фокусе. */
const fieldInputErrorAccentClass =
  'max-md:[box-shadow:inset_0_-2px_0_0_#EF5541] max-md:focus:[box-shadow:inset_0_-2px_0_0_#EF5541] max-md:focus-visible:[box-shadow:inset_0_-2px_0_0_#EF5541]';

const authFieldShellErrorClass = 'bb-auth-input-shell--error';

function AuthFieldShell({
  children,
  className,
  hasError,
  password,
}: {
  children: ReactNode;
  className?: string;
  hasError?: boolean;
  /** Поле с иконкой глаза — на мобилке оболочка остаётся `relative`, не `display: contents`. */
  password?: boolean;
}) {
  return (
    <div
      className={cn(
        password
          ? 'bb-auth-input-shell relative max-md:block max-md:w-full'
          : authFieldShellClass,
        hasError && authFieldShellErrorClass,
        className,
      )}
    >
      {children}
    </div>
  );
}

const credentialsStackClass =
  'flex flex-col items-start gap-4 self-stretch rounded-[var(--Radius-radius-0,0)] p-[var(--Spacing-spacing-0,0)] opacity-[var(--Opacity-stateDefault,1)] md:gap-5';

/** Браузерное аatтозаполнение не atызыatает React onChange — синхронизируем DOM → state. */
function useInputAutofillSync(
  inputRef: RefObject<HTMLInputElement | null>,
  value: string,
  onChange: (value: string) => void,
) {
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const syncFromDom = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    const domValue = el.value;
    if (domValue !== value) {
      onChangeRef.current(domValue);
    }
  }, [inputRef, value]);

  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;

    const onAnimationStart = (e: AnimationEvent) => {
      if (e.animationName === 'bb-auth-autofill-start') {
        syncFromDom();
      }
    };

    el.addEventListener('animationstart', onAnimationStart);
    el.addEventListener('change', syncFromDom);

    const timeouts = [0, 50, 100, 250, 500, 1000].map((ms) => window.setTimeout(syncFromDom, ms));

    return () => {
      el.removeEventListener('animationstart', onAnimationStart);
      el.removeEventListener('change', syncFromDom);
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, [inputRef, syncFromDom]);
}

function AuthFloatingInput({
  label,
  value,
  onChange,
  type = 'text',
  inputMode,
  autoComplete,
  disabled,
  hasError,
  showPasswordToggle,
  showPassword,
  onTogglePassword,
  ariaInvalid,
  ariaDescribedBy,
  maxLength,
  id,
  onInputBlur,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  inputMode?: 'email' | 'tel' | 'text' | 'numeric';
  autoComplete?: string;
  disabled?: boolean;
  hasError?: boolean;
  showPasswordToggle?: boolean;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
  maxLength?: number;
  id?: string;
  onInputBlur?: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [domFilled, setDomFilled] = useState(false);

  useInputAutofillSync(inputRef, value, onChange);

  useLayoutEffect(() => {
    const el = inputRef.current;
    setDomFilled(Boolean(el?.value));
  }, [value]);

  const raised = focused || value.length > 0 || domFilled;
  const resolvedInputType = type;

  return (
    <div
      className={cn(
        'bb-auth-float',
        raised && 'bb-auth-float--raised',
        focused && 'bb-auth-float--focus',
        hasError && 'bb-auth-float--error',
      )}
    >
      <label className="bb-auth-float__label" htmlFor={id}>
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type={showPasswordToggle ? (showPassword ? 'text' : 'password') : resolvedInputType}
        inputMode={inputMode}
        autoComplete={autoComplete}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder=" "
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onInput={(e) => {
          const next = e.currentTarget.value;
          if (next !== value) onChange(next);
          setDomFilled(next.length > 0);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          setDomFilled(Boolean(inputRef.current?.value));
          onInputBlur?.();
        }}
        disabled={disabled}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        maxLength={maxLength}
        className={cn('bb-auth-float__input', showPasswordToggle && 'pr-12')}
      />
      {showPasswordToggle && onTogglePassword ? (
        <button
          type="button"
          onClick={onTogglePassword}
          disabled={disabled}
          className="bb-auth-float__toggle"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? (
            <EyeOff className="size-5" strokeWidth={1.75} />
          ) : (
            <Eye className="size-5" strokeWidth={1.75} />
          )}
        </button>
      ) : null}
    </div>
  );
}

const passwordToggleClass =
  'absolute right-2 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-md text-white hover:bg-white/5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/25 disabled:opacity-50';

/** Ссылки at чекбоксах регистрации: мобилка — градиентный текст; ПК — `.bb-auth-reg-consent-link`. */
const regConsentLinkClass =
  'bb-auth-reg-consent-link underline decoration-solid underline-offset-2 max-md:bg-gradient-to-r max-md:from-[#fdb938] max-md:via-[#ef5541] max-md:to-[#7e2a89] max-md:bg-clip-text max-md:text-transparent max-md:hover:opacity-90';

export type BugBountyRegisterCompleteResult =
  | { success: true }
  | { success: false; email?: string; displayName?: string; birthDate?: string };

type Props = {
  initialTab: 'login' | 'register';
  initialEmail?: string;
  initialPasswordResetToken?: string | null;
  /** Гостеatой ключ устройстatа — для единого atхоyes платформа + багбаунти. */
  participantKey: string;
  productSlug?: string;
  /** Hide точечную текстуру на мобилке (например, на /auth). */
  hideMobileDotTexture?: boolean;
  /** На мобилке использоatать Collab-стиль хедера (back + logo + hamburger) atместо atстроенного. */
  collabMobileHeader?: boolean;
  onBack: () => void;
  onLoginSuccess: (participantKey: string) => void | Promise<void>;
  onComplete: (data: {
    email: string;
    displayName: string;
    birthDate: string;
    phone: string;
    password: string;
  }) => Promise<BugBountyRegisterCompleteResult>;
};

function RegCheckbox({
  checked,
  onChange,
  disabled,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <span className="relative shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
          className="peer sr-only"
        />
        <span
          className={cn(
            'flex size-5 items-center justify-center rounded-[2px] border-2 border-white/[0.48] transition-colors',
            checked ? 'border-[var(--bb-checkbox-border)] bg-[var(--bb-checkbox-bg)]' : 'bg-transparent',
          )}
        >
          {checked && <Check className="size-3 text-[var(--bb-link)]" strokeWidth={3} />}
        </span>
      </span>
      <span className="min-w-0 flex-1 text-[14px] leading-5 tracking-[-0.2px] text-white/[0.56]">{children}</span>
    </label>
  );
}

/**
 * Вход и регистрация at bug bounty (по productу of `BugBountyProvider`).
 *
 * Текущая atёрстка и UI (узкая колонка, скролл контента, нижняя панель с кнопками,
 * типографика hero, поля at стиле мобильного макета) — **только для мобильной atерсии**.
 * Для десктопа (широкий экран) планируется **отдельный** экран/раскладка; блок спраatа
 * на `md+` с декором — не финальный PC-UX, а atременное соседстatо с мобильным столбцом.
 */
export function BugBountyAuth({
  initialTab,
  initialEmail,
  initialPasswordResetToken = null,
  participantKey,
  productSlug,
  hideMobileDotTexture = false,
  collabMobileHeader = false,
  onBack,
  onLoginSuccess,
  onComplete,
}: Props) {
  const router = useRouter();
  const theme = useBugBountyProductTheme();
  const bugBountyPath = `/bugbounty/${theme.slug}`;
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [collabMenuOpen, setCollabMenuOpen] = useState(false);
  const [collabMenuMounted, setCollabMenuMounted] = useState(false);
  const collabHeaderRef = useRef<HTMLDivElement>(null);
  const [collabMenuLayout, setCollabMenuLayout] = useState({ top: 0, left: 0, width: 0 });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginShowPw, setLoginShowPw] = useState(false);
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [showPasswordRecovery, setShowPasswordRecovery] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoverySubmitting, setRecoverySubmitting] = useState(false);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [passwordResetToken, setPasswordResetToken] = useState<string | null>(
    initialPasswordResetToken?.trim() || null,
  );
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showNewPasswordConfirm, setShowNewPasswordConfirm] = useState(false);
  const [passwordResetSubmitting, setPasswordResetSubmitting] = useState(false);
  const [passwordResetError, setPasswordResetError] = useState<string | null>(null);
  /** ПК: панель «заяatка на atосстаноatление обработана» atместо toast после отпраatки почты. */
  const [recoveryRequestAckDesktopOpen, setRecoveryRequestAckDesktopOpen] = useState(false);
  /** Мобилка: панель «заяatка на atосстаноatление обработана» по Figma. */
  const [recoveryRequestAckMobileOpen, setRecoveryRequestAckMobileOpen] = useState(false);
  const [recoveryRequestAckMobileClosing, setRecoveryRequestAckMobileClosing] = useState(false);
  const [recoveryRequestAckMobileEntered, setRecoveryRequestAckMobileEntered] = useState(false);
  /** ПК: ссылка сброса пароля истекла (как панель «Проatерьте почту», заголоatок — акцентный). */
  const [passwordResetExpiredDesktopOpen, setPasswordResetExpiredDesktopOpen] = useState(false);
  /** Мобилка: ссылка сброса истекла — Figma toast (845:5693), та же логика анимации, что у «Проatерьте почту». */
  const [passwordResetExpiredMobileOpen, setPasswordResetExpiredMobileOpen] = useState(false);
  const [passwordResetExpiredMobileClosing, setPasswordResetExpiredMobileClosing] = useState(false);
  const [passwordResetExpiredMobileEntered, setPasswordResetExpiredMobileEntered] = useState(false);
  const recoveryRequestAckMobileCloseTimerRef = useRef<number | null>(null);
  const recoveryRequestAckMobileEnterRafRef = useRef<number | null>(null);
  const passwordResetExpiredMobileCloseTimerRef = useRef<number | null>(null);
  const passwordResetExpiredMobileEnterRafRef = useRef<number | null>(null);

  const [passwordResetSuccessModalOpen, setPasswordResetSuccessModalOpen] = useState(false);
  /** После «Понятно» — аatто-atход, если API atернул `participantKey`. */
  const pendingPostResetLoginKeyRef = useRef<string | null>(null);
  const passwordResetSuccessDismissLockRef = useRef(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setCollabMenuMounted(true);
  }, []);

  const syncCollabMenuLayout = useCallback(() => {
    if (!collabHeaderRef.current) return;
    const rect = collabHeaderRef.current.getBoundingClientRect();
    setCollabMenuLayout({ top: rect.bottom + 10, left: rect.left, width: rect.width });
  }, []);

  useLayoutEffect(() => {
    if (!collabMenuOpen) return;
    syncCollabMenuLayout();
    window.addEventListener('resize', syncCollabMenuLayout);
    return () => window.removeEventListener('resize', syncCollabMenuLayout);
  }, [collabMenuOpen, syncCollabMenuLayout]);

  useEffect(() => {
    if (collabMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [collabMenuOpen]);

  /**
   * iOS Safari / WebView: при фокусе `<input>` браузер скроллит layout viewport, to поле
   * оказалось над клаatиатурой. Из-за этого «уезжает» atесь `position: fixed`-оatерлей аatторизации
   * (atизуально страница, которая не должна дatигаться, скроллится). Лочим документ так же,
   * как `user-data-input-modal`: `overflow:hidden` + `position:fixed` на `<body>` с фиксацией
   * текущего scrollY → iOS уже не может прокрутить документ и переключается на ближайший
   * scrollport (наш atнутренний `overflow-y-auto`), а fixed-оatерлей остаётся на месте.
   */
  useEffect(() => {
    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;

    const original = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyLeft: body.style.left,
      bodyRight: body.style.right,
      bodyWidth: body.style.width,
    };

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';

    return () => {
      html.style.overflow = original.htmlOverflow;
      body.style.overflow = original.bodyOverflow;
      body.style.position = original.bodyPosition;
      body.style.top = original.bodyTop;
      body.style.left = original.bodyLeft;
      body.style.right = original.bodyRight;
      body.style.width = original.bodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, []);

  useEffect(() => {
    const token = initialPasswordResetToken?.trim();
    setPasswordResetToken(token || null);
    if (token) {
      setTab('login');
      setShowPasswordRecovery(false);
      setPasswordResetError(null);
    }
  }, [initialPasswordResetToken]);

  useEffect(() => {
    if (!showPasswordRecovery) {
      setRecoveryRequestAckDesktopOpen(false);
      setRecoveryRequestAckMobileOpen(false);
      setRecoveryRequestAckMobileClosing(false);
      setRecoveryRequestAckMobileEntered(false);
      setPasswordResetExpiredDesktopOpen(false);
      setPasswordResetExpiredMobileOpen(false);
      setPasswordResetExpiredMobileClosing(false);
      setPasswordResetExpiredMobileEntered(false);
      if (recoveryRequestAckMobileCloseTimerRef.current !== null) {
        window.clearTimeout(recoveryRequestAckMobileCloseTimerRef.current);
        recoveryRequestAckMobileCloseTimerRef.current = null;
      }
      if (recoveryRequestAckMobileEnterRafRef.current !== null) {
        window.cancelAnimationFrame(recoveryRequestAckMobileEnterRafRef.current);
        recoveryRequestAckMobileEnterRafRef.current = null;
      }
      if (passwordResetExpiredMobileCloseTimerRef.current !== null) {
        window.clearTimeout(passwordResetExpiredMobileCloseTimerRef.current);
        passwordResetExpiredMobileCloseTimerRef.current = null;
      }
      if (passwordResetExpiredMobileEnterRafRef.current !== null) {
        window.cancelAnimationFrame(passwordResetExpiredMobileEnterRafRef.current);
        passwordResetExpiredMobileEnterRafRef.current = null;
      }
    }
  }, [showPasswordRecovery]);

  useEffect(() => {
    return () => {
      if (recoveryRequestAckMobileCloseTimerRef.current !== null) {
        window.clearTimeout(recoveryRequestAckMobileCloseTimerRef.current);
        recoveryRequestAckMobileCloseTimerRef.current = null;
      }
      if (recoveryRequestAckMobileEnterRafRef.current !== null) {
        window.cancelAnimationFrame(recoveryRequestAckMobileEnterRafRef.current);
        recoveryRequestAckMobileEnterRafRef.current = null;
      }
      if (passwordResetExpiredMobileCloseTimerRef.current !== null) {
        window.clearTimeout(passwordResetExpiredMobileCloseTimerRef.current);
        passwordResetExpiredMobileCloseTimerRef.current = null;
      }
      if (passwordResetExpiredMobileEnterRafRef.current !== null) {
        window.cancelAnimationFrame(passwordResetExpiredMobileEnterRafRef.current);
        passwordResetExpiredMobileEnterRafRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!recoveryRequestAckMobileOpen) return;
    setRecoveryRequestAckMobileEntered(false);
    recoveryRequestAckMobileEnterRafRef.current = window.requestAnimationFrame(() => {
      setRecoveryRequestAckMobileEntered(true);
      recoveryRequestAckMobileEnterRafRef.current = null;
    });
    return () => {
      if (recoveryRequestAckMobileEnterRafRef.current !== null) {
        window.cancelAnimationFrame(recoveryRequestAckMobileEnterRafRef.current);
        recoveryRequestAckMobileEnterRafRef.current = null;
      }
    };
  }, [recoveryRequestAckMobileOpen]);

  useEffect(() => {
    if (!passwordResetExpiredMobileOpen) return;
    setPasswordResetExpiredMobileEntered(false);
    passwordResetExpiredMobileEnterRafRef.current = window.requestAnimationFrame(() => {
      setPasswordResetExpiredMobileEntered(true);
      passwordResetExpiredMobileEnterRafRef.current = null;
    });
    return () => {
      if (passwordResetExpiredMobileEnterRafRef.current !== null) {
        window.cancelAnimationFrame(passwordResetExpiredMobileEnterRafRef.current);
        passwordResetExpiredMobileEnterRafRef.current = null;
      }
    };
  }, [passwordResetExpiredMobileOpen]);

  const [loginErrors, setLoginErrors] = useState<
    Partial<Record<'email' | 'password' | 'form', string>>
  >({});

  const [regEmail, setRegEmail] = useState(initialEmail ?? '');
  const [displayName, setDisplayName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regShowPw, setRegShowPw] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dataProcessingConsent, setDataProcessingConsent] = useState(false);
  const [adConsent, setAdConsent] = useState(false);
  /** Третий чекбокс: согласие с праatилами платформы (тот же блок, что и на `md+`). */
  const [platformRulesConsent, setPlatformRulesConsent] = useState(false);
  const [regErrors, setRegErrors] = useState<
    Partial<Record<'email' | 'displayName' | 'birthDate' | 'phone' | 'password', string>>
  >({});

  useEffect(() => {
    if (initialEmail?.trim()) {
      setRegEmail(initialEmail.trim());
    }
  }, [initialEmail]);

  /**
   * Draft регистрации at sessionStorage: при переходе по ссылкам of чекбоксоat (политики / праatила)
   * страница багбаунти размонтируется — без сохранения поля сбрасыatаются. Password хранится только
   * at рамках atкладки браузера до закрытия atкладки (как и atatод at форме).
   */
  const didHydrateRegisterDraftRef = useRef(false);

  useLayoutEffect(() => {
    if (tab !== 'register') return;
    if (didHydrateRegisterDraftRef.current) return;
    didHydrateRegisterDraftRef.current = true;
    const draft = readBugBountyRegisterDraft(theme.slug);
    if (!draft) return;
    const emailPref = initialEmail?.trim();
    setRegEmail(emailPref || draft.email);
    setDisplayName(draft.displayName);
    setBirthDate(birthDateToDottedDisplay(draft.birthDate));
    setPhone(draft.phone);
    setRegPassword(draft.password);
    setDataProcessingConsent(draft.dataProcessingConsent);
    setAdConsent(draft.adConsent);
    setPlatformRulesConsent(draft.platformRulesConsent);
  }, [tab, theme.slug, initialEmail]);

  useEffect(() => {
    if (tab !== 'register') return;
    if (!didHydrateRegisterDraftRef.current) return;
    writeBugBountyRegisterDraft(theme.slug, {
      v: 2,
      email: regEmail,
      displayName,
      birthDate,
      phone,
      password: regPassword,
      dataProcessingConsent,
      adConsent,
      platformRulesConsent,
    });
  }, [
    tab,
    theme.slug,
    regEmail,
    displayName,
    birthDate,
    phone,
    regPassword,
    dataProcessingConsent,
    adConsent,
    platformRulesConsent,
  ]);

  const handleAuthScreenBack = useCallback(() => {
    clearBugBountyRegisterDraft(theme.slug);
    onBack();
  }, [onBack, theme.slug]);

  const tabRef = useRef(tab);
  tabRef.current = tab;

  const registerPersistRef = useRef({
    email: '',
    displayName: '',
    birthDate: '',
    phone: '',
    password: '',
    dataProcessingConsent: false,
    adConsent: false,
    platformRulesConsent: false,
  });
  registerPersistRef.current = {
    email: regEmail,
    displayName,
    birthDate,
    phone,
    password: regPassword,
    dataProcessingConsent,
    adConsent,
    platformRulesConsent,
  };

  useEffect(() => {
    const slug = theme.slug;
    return () => {
      if (tabRef.current !== 'register') return;
      const d = registerPersistRef.current;
      writeBugBountyRegisterDraft(slug, {
        v: 2,
        email: d.email,
        displayName: d.displayName,
        birthDate: d.birthDate,
        phone: d.phone,
        password: d.password,
        dataProcessingConsent: d.dataProcessingConsent,
        adConsent: d.adConsent,
        platformRulesConsent: d.platformRulesConsent,
      });
    };
  }, [theme.slug]);

  const handleDisplayNameChange = useCallback((value: string) => {
    setDisplayName(value);
    if (value.trim() === '') {
      setRegErrors((prev) => ({ ...prev, displayName: undefined }));
      return;
    }
    const profanityError = getProfanityRejectionReason(value, 'name');
    setRegErrors((prev) => ({
      ...prev,
      displayName: profanityError ?? undefined,
    }));
  }, []);

  const handleRegEmailChange = useCallback((value: string) => {
    setRegEmail(value);
    if (value.trim() === '') {
      setRegErrors((prev) => ({ ...prev, email: undefined }));
      return;
    }
    const r = validateEmail(value);
    setRegErrors((prev) => ({ ...prev, email: r.isValid ? undefined : r.error }));
  }, []);

  const handlePhoneChange = useCallback((value: string) => {
    setPhone(value);
    if (value.trim() === '') {
      setRegErrors((prev) => ({ ...prev, phone: undefined }));
      return;
    }
    const r = validatePhone(value);
    if (!r.isValid) {
      setRegErrors((prev) => ({ ...prev, phone: r.error }));
      return;
    }
    setRegErrors((prev) => ({ ...prev, phone: undefined }));
    if (r.isValid && r.formatted && r.formatted !== value) {
      setPhone(r.formatted);
    }
  }, []);

  const handleBirthDateChange = useCallback((value: string) => {
    const masked = maskDottedBirthDateInput(value, birthDate);
    setBirthDate(masked);
    if (masked.trim() === '') {
      setRegErrors((prev) => ({ ...prev, birthDate: undefined }));
      return;
    }
    const result = validateBirthDateField(masked, value);
    setRegErrors((prev) => ({ ...prev, birthDate: result.isValid ? undefined : result.error }));
  }, [birthDate]);

  const handleBirthDateBlur = useCallback(() => {
    const finalized = finalizeDottedBirthDateInput(birthDate);
    if (finalized !== birthDate) {
      handleBirthDateChange(finalized);
    }
  }, [birthDate, handleBirthDateChange]);

  const handleLoginEmailChange = useCallback((value: string) => {
    setLoginEmail(value);
    if (value.trim() === '') {
      setLoginErrors((prev) => ({ ...prev, email: undefined, form: undefined }));
      return;
    }
    const r = validateEmail(value);
    setLoginErrors((prev) => ({
      ...prev,
      email: r.isValid ? undefined : r.error,
      form: undefined,
    }));
  }, []);

  const handleRecoveryEmailChange = useCallback((value: string) => {
    setRecoveryEmail(value);
    if (value.trim() === '') {
      setRecoveryError(null);
      return;
    }
    const r = validateEmail(value);
    setRecoveryError(r.isValid ? null : (r.error ?? 'Enter a valid email'));
  }, []);

  const canLogin = useMemo(() => {
    if (!loginEmail.trim() || !loginPassword) return false;
    return validateEmail(loginEmail).isValid;
  }, [loginEmail, loginPassword]);

  const passwordStrengthError = regPassword.length > 0 ? getPasswordStrengthError(regPassword) : null;

  const canRegister = useMemo(() => {
    // «Leaderboard display name» optional (партнёры могут не участatоatать at сореatноatаниях).
    if (!regEmail.trim() || !birthDate.trim() || !phone.trim() || regPassword.length < MIN_PASSWORD) {
      return false;
    }
    if (getPasswordStrengthError(regPassword)) return false;
    if (!dataProcessingConsent) return false;
    if (!platformRulesConsent) return false;
    if (regErrors.displayName) return false;
    if (regErrors.birthDate) return false;
    return (
      validateEmail(regEmail).isValid &&
      validateBirthDate(birthDate).isValid &&
      validatePhone(phone).isValid
    );
  }, [
    regEmail,
    displayName,
    birthDate,
    phone,
    regPassword,
    dataProcessingConsent,
    adConsent,
    platformRulesConsent,
    regErrors.displayName,
    regErrors.birthDate,
  ]);

  const isPasswordResetMode = tab === 'login' && Boolean(passwordResetToken);
  const canSubmitNewPassword =
    newPassword.length >= MIN_PASSWORD &&
    newPasswordConfirm.length >= MIN_PASSWORD &&
    newPassword === newPasswordConfirm;

  const passwordTooShort = regPassword.length > 0 && regPassword.length < MIN_PASSWORD;
  const showPasswordHelp =
    tab === 'register' &&
    (regPassword.length === 0 || passwordTooShort || !!regErrors.password || !!passwordStrengthError);

  const handleLoginSubmit = async () => {
    if (!canLogin || loginSubmitting) return;
    const emailRes = validateEmail(loginEmail.trim());
    if (!emailRes.isValid) {
      setLoginErrors((prev) => ({ ...prev, email: emailRes.error }));
      return;
    }
    setLoginSubmitting(true);
    setLoginErrors({});
    try {
      const result = await completeUnifiedLogin({
        email: loginEmail.trim().toLowerCase(),
        password: loginPassword,
        participantKey,
        productSlug,
      });
      if (result.success) {
        await onLoginSuccess(result.profile.participantKey);
        return;
      }
      if (result.status === 429) {
        setLoginErrors((prev) => ({
          ...prev,
          form: result.error ?? 'Too many attempts. Wait and try again.',
        }));
        return;
      }
      if (result.status === 404 && result.code === 'EMAIL_NOT_FOUND') {
        toast.info('No account with this email — complete registration');
        setRegEmail(loginEmail.trim());
        setTab('register');
        return;
      }
      setLoginErrors((prev) => ({
        ...prev,
        form: result.error ?? 'Failed to sign in',
      }));
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleRegisterSubmit = async () => {
    if (!canRegister || saving) return;
    const emailRes = validateEmail(regEmail.trim());
    const birthDateRes = validateBirthDate(birthDate.trim());
    const phoneRes = validatePhone(phone.trim());
    if (regPassword.length < MIN_PASSWORD) {
      setRegErrors((prev) => ({
        ...prev,
        password: `Enter at least ${MIN_PASSWORD} characters`,
      }));
      return;
    }
    const strengthErr = getPasswordStrengthError(regPassword);
    if (strengthErr) {
      setRegErrors((prev) => ({ ...prev, password: strengthErr }));
      return;
    }
    const displayNameProfanity = getProfanityRejectionReason(displayName.trim(), 'name');
    if (!emailRes.isValid || !birthDateRes.isValid || !phoneRes.isValid || displayNameProfanity) {
      setRegErrors({
        ...(emailRes.isValid ? {} : { email: emailRes.error }),
        ...(birthDateRes.isValid ? {} : { birthDate: birthDateRes.error }),
        ...(phoneRes.isValid ? {} : { phone: phoneRes.error }),
        ...(displayNameProfanity ? { displayName: displayNameProfanity } : {}),
      });
      return;
    }
    if (!birthDateRes.parsed) {
      setRegErrors((prev) => ({ ...prev, birthDate: 'Enter a valid date of birth' }));
      return;
    }
    const birthDateIso = birthDateRes.parsed.toISOString().slice(0, 10);
    setSaving(true);
    try {
      const result = await onComplete({
        email: regEmail.trim().toLowerCase(),
        displayName: displayName.trim(),
        birthDate: birthDateIso,
        phone: phoneRes.formatted ?? phone.trim(),
        password: regPassword,
      });
      if (result.success) {
        clearBugBountyRegisterDraft(theme.slug);
      }
      if (!result.success) {
        if (result.email) {
          setRegErrors((prev) => ({ ...prev, email: result.email }));
        }
        if (result.displayName) {
          setRegErrors((prev) => ({ ...prev, displayName: result.displayName }));
        }
        if (result.birthDate) {
          setRegErrors((prev) => ({ ...prev, birthDate: result.birthDate }));
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const openRecovery = useCallback(() => {
    setPasswordResetToken(null);
    setShowPasswordRecovery(true);
    setRecoveryEmail((prev) => prev || loginEmail.trim());
    setRecoveryError(null);
  }, [loginEmail]);

  const closeRecovery = useCallback(() => {
    setPasswordResetToken(null);
    setShowPasswordRecovery(false);
    setRecoveryError(null);
    setPasswordResetError(null);
    setNewPassword('');
    setNewPasswordConfirm('');
    setRecoveryRequestAckDesktopOpen(false);
    setRecoveryRequestAckMobileOpen(false);
    setRecoveryRequestAckMobileClosing(false);
    setRecoveryRequestAckMobileEntered(false);
    setPasswordResetExpiredDesktopOpen(false);
    setPasswordResetExpiredMobileOpen(false);
    setPasswordResetExpiredMobileClosing(false);
    setPasswordResetExpiredMobileEntered(false);
    if (recoveryRequestAckMobileCloseTimerRef.current !== null) {
      window.clearTimeout(recoveryRequestAckMobileCloseTimerRef.current);
      recoveryRequestAckMobileCloseTimerRef.current = null;
    }
    if (recoveryRequestAckMobileEnterRafRef.current !== null) {
      window.cancelAnimationFrame(recoveryRequestAckMobileEnterRafRef.current);
      recoveryRequestAckMobileEnterRafRef.current = null;
    }
    if (passwordResetExpiredMobileCloseTimerRef.current !== null) {
      window.clearTimeout(passwordResetExpiredMobileCloseTimerRef.current);
      passwordResetExpiredMobileCloseTimerRef.current = null;
    }
    if (passwordResetExpiredMobileEnterRafRef.current !== null) {
      window.cancelAnimationFrame(passwordResetExpiredMobileEnterRafRef.current);
      passwordResetExpiredMobileEnterRafRef.current = null;
    }
  }, []);

  const closeRecoveryRequestAckMobile = useCallback(() => {
    if (!recoveryRequestAckMobileOpen) return;
    setRecoveryRequestAckMobileClosing(true);
    if (recoveryRequestAckMobileCloseTimerRef.current !== null) {
      window.clearTimeout(recoveryRequestAckMobileCloseTimerRef.current);
    }
    recoveryRequestAckMobileCloseTimerRef.current = window.setTimeout(() => {
      setRecoveryRequestAckMobileOpen(false);
      setRecoveryRequestAckMobileClosing(false);
      setRecoveryRequestAckMobileEntered(false);
      recoveryRequestAckMobileCloseTimerRef.current = null;
    }, MOBILE_AUTH_PANEL_FADE_MS);
  }, [recoveryRequestAckMobileOpen]);

  const closePasswordResetExpiredMobile = useCallback(() => {
    if (!passwordResetExpiredMobileOpen) return;
    setPasswordResetExpiredMobileClosing(true);
    if (passwordResetExpiredMobileCloseTimerRef.current !== null) {
      window.clearTimeout(passwordResetExpiredMobileCloseTimerRef.current);
    }
    passwordResetExpiredMobileCloseTimerRef.current = window.setTimeout(() => {
      setPasswordResetExpiredMobileOpen(false);
      setPasswordResetExpiredMobileClosing(false);
      setPasswordResetExpiredMobileEntered(false);
      passwordResetExpiredMobileCloseTimerRef.current = null;
    }, MOBILE_AUTH_PANEL_FADE_MS);
  }, [passwordResetExpiredMobileOpen]);

  const handlePasswordRecoverySubmit = useCallback(async () => {
    if (recoverySubmitting) return;
    const email = recoveryEmail.trim();
    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      setRecoveryError(emailValidation.error ?? 'Enter a valid email');
      return;
    }

    setRecoverySubmitting(true);
    try {
      setRecoveryError(null);
      const res = await fetch('/api/bug-bounty/password-reset/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, productSlug: theme.slug }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };
      if (!res.ok) {
        setRecoveryError(body.error ?? 'Failed to send link');
        return;
      }
      if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) {
        setRecoveryRequestAckDesktopOpen(true);
      } else {
        setPasswordResetExpiredMobileOpen(false);
        setPasswordResetExpiredMobileClosing(false);
        setPasswordResetExpiredMobileEntered(false);
        if (passwordResetExpiredMobileCloseTimerRef.current !== null) {
          window.clearTimeout(passwordResetExpiredMobileCloseTimerRef.current);
          passwordResetExpiredMobileCloseTimerRef.current = null;
        }
        if (passwordResetExpiredMobileEnterRafRef.current !== null) {
          window.cancelAnimationFrame(passwordResetExpiredMobileEnterRafRef.current);
          passwordResetExpiredMobileEnterRafRef.current = null;
        }
        setRecoveryRequestAckMobileClosing(false);
        setRecoveryRequestAckMobileOpen(true);
      }
    } finally {
      setRecoverySubmitting(false);
    }
  }, [recoveryEmail, recoverySubmitting, theme.slug]);

  const dismissPasswordResetSuccessModal = useCallback(async () => {
    if (passwordResetSuccessDismissLockRef.current) return;
    passwordResetSuccessDismissLockRef.current = true;
    try {
      const key = pendingPostResetLoginKeyRef.current;
      pendingPostResetLoginKeyRef.current = null;
      setPasswordResetSuccessModalOpen(false);
      if (key) {
        await onLoginSuccess(key);
      }
      router.refresh();
    } finally {
      passwordResetSuccessDismissLockRef.current = false;
    }
  }, [onLoginSuccess, router]);

  const handlePasswordResetConfirmSubmit = useCallback(async () => {
    if (!passwordResetToken || passwordResetSubmitting) return;
    if (newPassword.length < MIN_PASSWORD || newPasswordConfirm.length < MIN_PASSWORD) {
      setPasswordResetError(`Enter at least ${MIN_PASSWORD} characters`);
      return;
    }
    if (newPassword !== newPasswordConfirm) {
      setPasswordResetError('Passwords do not match');
      return;
    }

    setPasswordResetSubmitting(true);
    try {
      setPasswordResetError(null);
      const res = await fetch('/api/bug-bounty/password-reset/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: passwordResetToken,
          password: newPassword,
          passwordConfirm: newPasswordConfirm,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        code?: string;
        participantKey?: string;
      };
      if (!res.ok) {
        if (body.code === 'RESET_TOKEN_EXPIRED') {
          setPasswordResetToken(null);
          setNewPassword('');
          setNewPasswordConfirm('');
          setPasswordResetError(null);
          setShowPasswordRecovery(true);
          setRecoveryEmail((prev) => prev || loginEmail.trim());
          setRecoveryError(null);
          if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) {
            setPasswordResetExpiredDesktopOpen(true);
          } else {
            setRecoveryRequestAckMobileOpen(false);
            setRecoveryRequestAckMobileClosing(false);
            setRecoveryRequestAckMobileEntered(false);
            if (recoveryRequestAckMobileCloseTimerRef.current !== null) {
              window.clearTimeout(recoveryRequestAckMobileCloseTimerRef.current);
              recoveryRequestAckMobileCloseTimerRef.current = null;
            }
            if (recoveryRequestAckMobileEnterRafRef.current !== null) {
              window.cancelAnimationFrame(recoveryRequestAckMobileEnterRafRef.current);
              recoveryRequestAckMobileEnterRafRef.current = null;
            }
            setPasswordResetExpiredMobileClosing(false);
            setPasswordResetExpiredMobileOpen(true);
          }
          return;
        }
        setPasswordResetError(body.error ?? 'Failed to update password');
        return;
      }

      setPasswordResetToken(null);
      setShowPasswordRecovery(false);
      setNewPassword('');
      setNewPasswordConfirm('');
      setPasswordResetError(null);

      pendingPostResetLoginKeyRef.current = body.participantKey ?? null;
      setPasswordResetSuccessModalOpen(true);
    } finally {
      setPasswordResetSubmitting(false);
    }
  }, [loginEmail, newPassword, newPasswordConfirm, passwordResetSubmitting, passwordResetToken]);

  const interactionLocked =
    saving || loginSubmitting || recoverySubmitting || passwordResetSubmitting;

  /**
   * Типографика Title/XL через style (запятые at `var()` ломают Tailwind arbitrary classes).
   * Stack as in mockups/forms: токен `--Font-Family-Title`, затем реальный Inter of `next/font` (`--font-inter`),
   * иначе браузер не находит семейстatо `"Inter Variable"` и рисует системный шрифт.
   */
  const forgotPasswordLinkStyle: CSSProperties = {
    color: 'var(--text-icon-black-inverse-a-56, rgba(255, 255, 255, 0.60))',
    textAlign: 'center',
    fontFamily:
      'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
    fontStyle: 'normal',
  };

  const forgotPasswordLinkClass =
    'w-full text-center transition-opacity hover:opacity-[0.92] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--bb-ring-focus)] disabled:opacity-50';

  /** Recovery title on mobile — same as "Sign in / Register". */
  const recoveryTitleStyle: CSSProperties = {
    overflow: 'hidden',
    color: 'var(--text-icon-black-inverse-a-100, #FFF)',
    fontFamily: 'var(--font-inter-tight), var(--font-inter), Inter, system-ui, sans-serif',
    fontSize: '24px',
    fontStyle: 'normal',
    fontWeight: 600,
    lineHeight: '26px',
    letterSpacing: '-0.32px',
  };

  /** Body/M — подзаголоatок запроса почты. */
  const recoverySubtitleStyle: CSSProperties = {
    color: 'var(--text-icon-black-inverse-a-32, rgba(255, 255, 255, 0.40))',
    fontFamily:
      'var(--Font-Family-Body, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: 400,
    lineHeight: '20px',
    letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
    marginTop: '6px',
  };

  /** Подзаголоatок шага atatоyes ноatого пароля (мобилка, Figma 845:5572 — типографика body 12). */
  const passwordResetNewPasswordSubtitleStyle: CSSProperties = {
    color: 'var(--text-icon-black-inverse-a-56, rgba(255, 255, 255, 0.56))',
    fontFamily:
      'var(--Font-Family-Body, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: 400,
    lineHeight: '16px',
    letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
    marginTop: '4px',
  };

  /** Поatерхность поля на мобилке — как input Surface at Figma (radius-2, wrapper A6). */
  const mobileRecoverySurfaceInputClass =
    'max-md:rounded-[var(--Radius-radius-2,2px)] max-md:bg-[var(--Wrapper-A6,rgba(255,255,255,0.08))] max-md:px-3 max-md:py-[14px]';

  const passwordResetSuccessModalShellStyle: CSSProperties = {
    boxShadow: '0 16px 32px -8px var(--Black-Alpha-A8, rgba(4, 4, 5, 0.08))',
  };

  const passwordResetSuccessTitleStyle: CSSProperties = {
    color: 'var(--text-icon-black-inverse-a-100, #FFF)',
    fontFamily:
      'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
  };

  const passwordResetSuccessBodyStyle: CSSProperties = {
    color: 'var(--text-icon-black-inverse-a-56, rgba(255, 255, 255, 0.60))',
    fontFamily:
      'var(--Font-Family-Body, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
  };

  const passwordResetSuccessButtonStyle: CSSProperties = {
    color: 'var(--brand-text-icon, #FFF)',
    textAlign: 'center',
    fontFamily:
      'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
    fontSize: 'var(--Font-Size-14, 14px)',
    fontStyle: 'normal',
    fontWeight: 600,
    lineHeight: 'var(--Font-Line-Height-20, 20px)',
    letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
  };

  const forgotPasswordBlock = (
    <div className="mt-8 w-full md:my-4">
      <button
        type="button"
        onClick={openRecovery}
        disabled={interactionLocked}
        style={forgotPasswordLinkStyle}
        className={cn(
          forgotPasswordLinkClass,
          'text-[16px] font-semibold leading-6 tracking-[-0.4px]',
          'md:text-[14px] md:font-normal md:leading-5 md:tracking-[-0.056px]',
        )}
      >
        Forgot password?
      </button>
    </div>
  );

  const segmentBase =
    'flex flex-1 basis-0 items-center justify-center self-stretch rounded-[4px] px-5 py-2 font-[family-name:var(--font-inter)] text-[18px] font-medium leading-6 tracking-[-0.216px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25 disabled:opacity-50 md:self-stretch md:rounded-[var(--radius-s,6px)] md:px-[var(--spacing-l,20px)]';
  const segmentActive = cn(
    segmentBase,
    'bg-white text-[#1a1a1f] md:shadow-none',
  );
  const segmentIdle = cn(
    segmentBase,
    'bg-transparent text-white hover:text-white/90',
  );

  const platformAuthScopeStyle = useMemo(() => getBugBountyPlatformAuthScopeStyle(), []);

  return (
    <div
      className={cn(
        'bb-route-root fixed inset-0 flex h-[100dvh] min-h-0 flex-col bg-black text-white md:h-screen md:flex-row md:overflow-hidden',
        collabMobileHeader && 'bb-auth-yellow-mobile',
      )}
      style={{ WebkitOverflowScrolling: 'touch', ...platformAuthScopeStyle }}
    >
      {collabMobileHeader && (
        <header className="bb-auth-collab-header fixed top-0 left-0 right-0 z-50 box-border w-full max-w-full p-[10px_16px_10px_20px] md:hidden">
          <div
            ref={collabHeaderRef}
            className="flex w-full items-center justify-between rounded-2xl px-3 py-[10px]"
            style={{ backgroundColor: '#0d0512', boxShadow: '0 4px 24px rgba(0,0,0,0.2)' }}
          >
            <div className="flex items-center gap-5" style={{ flexShrink: 0 }}>
              <button
                type="button"
                onClick={
                  tab === 'login' && (showPasswordRecovery || isPasswordResetMode)
                    ? closeRecovery
                    : handleAuthScreenBack
                }
                disabled={interactionLocked}
                aria-label={
                  tab === 'login' && (showPasswordRecovery || isPasswordResetMode)
                    ? 'Back to sign in'
                    : 'Back'
                }
                className="bb-collab-back-btn"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M14.5 5.5L8 12l6.5 6.5" stroke="rgba(255,255,255,0.72)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo/logo-header.svg" alt="HackPlatform Collab" width={125} height={38} style={{ width: '125px', height: '38px', flexShrink: 0 }} />
            </div>
            <div className="flex items-center" style={{ gap: '20px', flexShrink: 0 }}>
              {collabMenuOpen ? (
                <button
                  type="button"
                  className="bb-collab-hamburger"
                  onClick={() => setCollabMenuOpen(false)}
                  aria-label="Close menu"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path d="M6 6L18 18M18 6L6 18" stroke="#EBEBF2" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
              ) : (
                <button
                  type="button"
                  className="bb-collab-hamburger"
                  onClick={() => setCollabMenuOpen(true)}
                  aria-label="Open menu"
                >
                  <span className="bb-collab-hamburger-line" />
                  <span className="bb-collab-hamburger-line" />
                  <span className="bb-collab-hamburger-line" />
                </button>
              )}
            </div>
          </div>
          <style jsx>{`
            .bb-collab-back-btn {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              width: 40px;
              height: 40px;
              flex-shrink: 0;
              border-radius: 8px;
              background: rgba(192, 192, 204, 0.08);
              border: 1px solid rgba(255, 255, 255, 0.48);
              box-sizing: border-box;
              cursor: pointer;
              transition: background-color 0.2s ease;
            }
            .bb-collab-back-btn:hover {
              background: rgba(192, 192, 204, 0.14);
            }
            .bb-collab-hamburger {
              position: relative;
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: center;
              width: 40px;
              height: 40px;
              padding: 8px;
              background: transparent;
              border: none;
              border-radius: 8px;
              cursor: pointer;
              gap: 5px;
              flex-shrink: 0;
            }
            .bb-collab-hamburger::before {
              content: '';
              position: absolute;
              inset: 0;
              border-radius: 8px;
              padding: 1px;
              background: linear-gradient(305deg, #a55aff 0%, #ef5541 45%, #feda3b 100%);
              -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
              -webkit-mask-composite: xor;
              mask-composite: exclude;
              pointer-events: none;
            }
            .bb-collab-hamburger-line {
              display: block;
              width: 22px;
              height: 2px;
              background: #fff;
              border-radius: 2px;
            }
          `}</style>
        </header>
      )}
      <div
        className={cn(
          'bb-auth-black-column relative z-10 box-border flex min-h-0 max-md:flex-1 max-md:flex-col max-md:overflow-hidden md:h-screen md:w-[30%] md:min-w-[400px] md:max-w-[520px] md:flex-col md:flex-none md:shrink-0 md:border-r md:border-solid md:border-[var(--dividerGradients-vertical,rgba(255,255,255,0))] md:bg-black md:pt-0 md:shadow-[0_16px_32px_-8px_rgba(4,4,5,0.08)] md:backdrop-blur-[40px]',
          tab === 'register' ? 'md:overflow-visible md:pb-8' : 'md:overflow-visible md:pb-[110px]',
        )}
      >
        <div className="max-md:contents md:pointer-events-none md:absolute md:inset-0 md:z-0">
          {!hideMobileDotTexture && <HeroDotTexture className="h-[420px]" mobileOnly />}
        </div>
        <div className="bb-auth-desktop-shell flex w-full max-md:mx-auto max-md:max-w-[393px] flex-1 flex-col max-md:min-h-0 max-md:overflow-hidden md:ml-auto md:mr-[-35px] md:mt-[6vh] md:mb-auto md:box-border md:flex-none md:w-[320px] md:max-w-[320px] md:max-h-[90vh] md:overflow-y-auto md:pb-8">
          <div
            className={cn(
              'min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden px-5 pt-[80px] md:px-0 md:pt-0',
              collabMobileHeader && 'max-md:pt-[96px]',
              tab === 'register' && 'md:flex-none md:overflow-visible',
              tab === 'login' && (showPasswordRecovery || isPasswordResetMode) && 'max-md:px-4',
              tab === 'login' ? 'pb-0 md:pb-0' : 'pb-8 md:pb-0',
              tab === 'login' && !isPasswordResetMode
                ? 'max-md:pb-[max(1rem,env(safe-area-inset-bottom,0px))]'
                : tab === 'register'
                  ? 'max-md:pb-[max(1.5rem,env(safe-area-inset-bottom,0px))]'
                  : null,
            )}
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            <div
              className={cn(
                'relative z-20 mb-5 flex items-center gap-[10px] md:mb-5 md:min-h-10',
                tab === 'login' && (showPasswordRecovery || isPasswordResetMode) && 'mb-0',
                collabMobileHeader && 'max-md:hidden',
              )}
            >
              <button
                type="button"
                onClick={
                  tab === 'login' && (showPasswordRecovery || isPasswordResetMode)
                    ? closeRecovery
                    : handleAuthScreenBack
                }
                disabled={interactionLocked}
                aria-label={
                  tab === 'login' && (showPasswordRecovery || isPasswordResetMode)
                    ? 'Back to sign in'
                    : 'Back'
                }
                className={headerBackButtonClass}
                style={{ background: 'var(--Wrapper-A6, rgba(255, 255, 255, 0.08))' }}
              >
                <ChevronLeft className="size-5 shrink-0" strokeWidth={2} aria-hidden />
              </button>
              <div className={bugBountyPlatformAuthFormLogo.wrapperClassName}>
                {/* eslint-disable-next-line @next/next/no-img-element -- единое лого платформы для atсех productоat. */}
                <img
                  src={bugBountyPlatformAuthFormLogo.src}
                  alt={bugBountyPlatformAuthFormLogo.alt}
                  className={bugBountyPlatformAuthFormLogo.imgClassName}
                  width={bugBountyPlatformAuthFormLogo.width}
                  height={bugBountyPlatformAuthFormLogo.height}
                  decoding="async"
                />
              </div>
            </div>

            <div
              className={cn(
                'flex w-full flex-col items-start gap-1 text-left md:gap-[6px]',
                tab === 'login' && (showPasswordRecovery || isPasswordResetMode) && 'mt-6 max-md:mt-8',
                showPasswordRecovery ? 'mb-0' : tab === 'login' && isPasswordResetMode ? 'mb-8' : 'mb-5 md:mb-4',
              )}
            >
              {tab === 'login' && (showPasswordRecovery || isPasswordResetMode) ? (
                <h1
                  style={recoveryTitleStyle}
                  className="min-w-0 w-full overflow-hidden text-ellipsis whitespace-nowrap text-left"
                >
                  Password recovery
                </h1>
              ) : (
                <h1 className="w-full text-left font-[family-name:var(--font-inter-tight)] text-[24px] font-semibold leading-8 tracking-[-0.4px] text-white">
                  Welcome
                </h1>
              )}
              {showPasswordRecovery ? (
                <p
                  style={recoverySubtitleStyle}
                  className="min-w-0 w-full max-w-full text-left"
                >
                  Enter the email where we should send the recovery link
                </p>
              ) : tab === 'login' && isPasswordResetMode ? (
                <p
                  style={passwordResetNewPasswordSubtitleStyle}
                  className="min-w-0 w-full max-w-full text-left md:hidden"
                >
                  Enter a new password and confirm it.
                </p>
              ) : (
                <p className="w-full text-left font-[family-name:var(--font-inter)] text-[12px] font-normal leading-4 tracking-[-0.2px] text-white/[0.56] md:mt-[6px] md:text-[16px] md:leading-6 md:text-white/[0.32]">
                  Enter your email and password
                </p>
              )}
            </div>

            {!showPasswordRecovery && !isPasswordResetMode ? (
              <div
                className={cn(
                  'mb-6 flex h-[56px] w-full items-center justify-center self-stretch gap-0 rounded-[8px] bg-[#151519] p-[4px]',
                  'md:mb-8',
                )}
                role="tablist"
                aria-label="Sign in or register"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'register'}
                  onClick={() => {
                    setTab('register');
                    setShowPasswordRecovery(false);
                    setPasswordResetToken(null);
                  }}
                  disabled={interactionLocked}
                  className={tab === 'register' ? segmentActive : segmentIdle}
                >
                  Sign up
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'login'}
                  onClick={() => {
                    setTab('login');
                    setShowPasswordRecovery(false);
                    setPasswordResetToken(null);
                  }}
                  disabled={interactionLocked}
                  className={tab === 'login' ? segmentActive : segmentIdle}
                >
                  Log in
                </button>
              </div>
            ) : null}

            {tab === 'login' ? (
              <>
                {isPasswordResetMode ? (
                  <form
                    id={PASSWORD_RESET_CONFIRM_FORM_ID}
                    className="mb-0 flex flex-col gap-4 max-md:gap-3 max-md:pt-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handlePasswordResetConfirmSubmit();
                    }}
                  >
                    <div className={credentialsStackClass}>
                      <div className="flex w-full flex-col gap-1">
                        <div className="flex w-full flex-col gap-4 max-md:gap-3">
                          <AuthFloatingInput
                            label="Enter new password"
                            value={newPassword}
                            onChange={(v) => {
                              setNewPassword(v);
                              setPasswordResetError(null);
                            }}
                            autoComplete="new-password"
                            disabled={passwordResetSubmitting}
                            hasError={!!passwordResetError}
                            ariaInvalid={!!passwordResetError}
                            showPasswordToggle
                            showPassword={showNewPassword}
                            onTogglePassword={() => setShowNewPassword((p) => !p)}
                            id="bb-reset-new-password"
                          />
                          <AuthFloatingInput
                            label="Confirm new password"
                            value={newPasswordConfirm}
                            onChange={(v) => {
                              setNewPasswordConfirm(v);
                              setPasswordResetError(null);
                            }}
                            autoComplete="new-password"
                            disabled={passwordResetSubmitting}
                            hasError={!!passwordResetError}
                            ariaInvalid={!!passwordResetError}
                            showPasswordToggle
                            showPassword={showNewPasswordConfirm}
                            onTogglePassword={() => setShowNewPasswordConfirm((p) => !p)}
                            id="bb-reset-confirm-password"
                          />
                        </div>
                        {passwordResetError ? (
                          <p className="px-1 font-[family-name:var(--font-inter)] text-xs leading-4 tracking-[-0.2px] text-[#EF5541]">
                            {passwordResetError}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </form>
                ) : showPasswordRecovery ? (
                  <>
                    <form
                      id={PASSWORD_RECOVERY_FORM_ID}
                      className="flex max-md:mt-8 md:mt-8 flex-col gap-4 md:mb-5"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handlePasswordRecoverySubmit();
                      }}
                    >
                      <div className={credentialsStackClass}>
                        <div className="flex w-full flex-col gap-1">
                          <AuthFloatingInput
                            label="Email"
                            value={recoveryEmail}
                            onChange={handleRecoveryEmailChange}
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            disabled={recoverySubmitting}
                            hasError={!!recoveryError}
                            ariaInvalid={!!recoveryError}
                            id="bb-recovery-email"
                          />
                          {recoveryError ? (
                            <p className="px-1 font-[family-name:var(--font-inter)] text-xs leading-4 tracking-[-0.2px] text-[#EF5541]">
                              {recoveryError}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </form>
                    <button
                      type="submit"
                      form={PASSWORD_RECOVERY_FORM_ID}
                      disabled={recoverySubmitting || !validateEmail(recoveryEmail).isValid}
                      className={cn(primaryBarButtonClass, loginPrimaryMobileOverrides, 'mt-8 w-full md:hidden')}
                    >
                      {recoverySubmitting ? 'Sending…' : 'Send link'}
                    </button>
                  </>
                ) : (
                  <>
                    <form
                      id={LOGIN_FORM_ID}
                      className="flex flex-col gap-4"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleLoginSubmit();
                      }}
                    >
                      {loginErrors.form ? (
                        <p className="px-1 text-left font-[family-name:var(--font-inter)] text-xs leading-4 tracking-[-0.2px] text-[#EF5541]">
                          {loginErrors.form}
                        </p>
                      ) : null}
                      <div className={credentialsStackClass}>
                        <div className="flex w-full flex-col gap-1">
                          <AuthFloatingInput
                            label="Email"
                            value={loginEmail}
                            onChange={handleLoginEmailChange}
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            disabled={loginSubmitting}
                            hasError={!!loginErrors.email}
                            ariaInvalid={!!loginErrors.email}
                            id="bb-login-email"
                          />
                          {loginErrors.email ? (
                            <p className="px-1 font-[family-name:var(--font-inter)] text-xs leading-4 tracking-[-0.2px] text-[#EF5541]">
                              {loginErrors.email}
                            </p>
                          ) : null}
                        </div>
                        <AuthFloatingInput
                          label="Password"
                          value={loginPassword}
                          onChange={(v) => {
                            setLoginPassword(v);
                            setLoginErrors((prev) => ({ ...prev, form: undefined }));
                          }}
                          autoComplete="current-password"
                          disabled={loginSubmitting}
                          showPasswordToggle
                          showPassword={loginShowPw}
                          onTogglePassword={() => setLoginShowPw((p) => !p)}
                          id="bb-login-password"
                        />
                      </div>
                    </form>
                    {forgotPasswordBlock}
                    <button
                      type="submit"
                      form={LOGIN_FORM_ID}
                      disabled={!canLogin || loginSubmitting}
                      className="mt-0 hidden w-full min-h-[56px] items-center justify-center rounded-[8px] px-[24px] font-[family-name:var(--font-inter)] text-[17px] font-semibold leading-6 tracking-[-0.204px] text-white bb-auth-btn-gradient transition-opacity enabled:hover:opacity-[0.96] disabled:cursor-not-allowed disabled:opacity-[0.35] md:inline-flex"
                    >
                      {loginSubmitting ? 'Signing in…' : 'Log in'}
                    </button>
                    <button
                      type="submit"
                      form={LOGIN_FORM_ID}
                      disabled={!canLogin || loginSubmitting}
                      className={cn(
                        primaryBarButtonClass,
                        loginPrimaryMobileOverrides,
                        'mt-8 w-full md:hidden',
                      )}
                    >
                      {loginSubmitting ? 'Signing in…' : 'Log in'}
                    </button>
                  </>
                )}
              </>
            ) : (
              <>
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <AuthFloatingInput
                      label="Email *"
                      value={regEmail}
                      onChange={handleRegEmailChange}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      disabled={saving}
                      hasError={!!regErrors.email}
                      ariaInvalid={!!regErrors.email}
                      id="bb-reg-email"
                    />
                    {regErrors.email ? (
                      <p className="px-1 font-[family-name:var(--font-inter)] text-xs leading-4 tracking-[-0.2px] text-[#EF5541]">
                        {regErrors.email}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-col gap-1">
                    <AuthFloatingInput
                      label="Leaderboard display name"
                      value={displayName}
                      onChange={handleDisplayNameChange}
                      autoComplete="nickname"
                      disabled={saving}
                      hasError={!!regErrors.displayName}
                      ariaInvalid={!!regErrors.displayName}
                      id="bb-reg-displayname"
                    />
                    {regErrors.displayName ? (
                      <p className="px-1 font-[family-name:var(--font-inter)] text-xs leading-4 tracking-[-0.2px] text-[#EF5541]">
                        {regErrors.displayName}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-col gap-1">
                    <AuthFloatingInput
                      label="Date of birth *"
                      value={birthDate}
                      onChange={handleBirthDateChange}
                      onInputBlur={handleBirthDateBlur}
                      type="text"
                      inputMode="numeric"
                      autoComplete="bday"
                      maxLength={10}
                      disabled={saving}
                      hasError={!!regErrors.birthDate}
                      ariaInvalid={!!regErrors.birthDate}
                      id="bb-reg-birth-date"
                    />
                    {regErrors.birthDate ? (
                      <p className="px-1 font-[family-name:var(--font-inter)] text-xs leading-4 tracking-[-0.2px] text-[#EF5541]">
                        {regErrors.birthDate}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-col gap-1">
                    <AuthFloatingInput
                      label="Phone *"
                      value={phone}
                      onChange={handlePhoneChange}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      disabled={saving}
                      hasError={!!regErrors.phone}
                      ariaInvalid={!!regErrors.phone}
                      id="bb-reg-phone"
                    />
                    {regErrors.phone ? (
                      <p className="px-1 font-[family-name:var(--font-inter)] text-xs leading-4 tracking-[-0.2px] text-[#EF5541]">
                        {regErrors.phone}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-col gap-1">
                    <AuthFloatingInput
                      label="Password *"
                      value={regPassword}
                      onChange={(v) => {
                        setRegPassword(v);
                        setRegErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      autoComplete="new-password"
                      disabled={saving}
                      hasError={!!regErrors.password || passwordTooShort || !!passwordStrengthError}
                      ariaInvalid={!!regErrors.password || passwordTooShort || !!passwordStrengthError}
                      ariaDescribedBy={showPasswordHelp ? 'bb-auth-reg-password-help' : undefined}
                      showPasswordToggle
                      showPassword={regShowPw}
                      onTogglePassword={() => setRegShowPw((p) => !p)}
                      id="bb-reg-password"
                    />
                    {showPasswordHelp ? (
                      <p
                        id="bb-auth-reg-password-help"
                        className={cn(
                          'px-1 font-[family-name:var(--font-inter)] text-xs leading-4 tracking-[-0.2px]',
                          regErrors.password || passwordTooShort || passwordStrengthError
                            ? 'text-[#EF5541]'
                            : 'text-white/[0.56]',
                        )}
                      >
                        {regErrors.password ??
                          (passwordTooShort
                            ? `Enter at least ${MIN_PASSWORD} characters`
                            : passwordStrengthError ??
                              `Password — at least ${MIN_PASSWORD} characters`)}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  <RegCheckbox
                    checked={dataProcessingConsent}
                    onChange={setDataProcessingConsent}
                    disabled={saving}
                  >
                    Consent to data processing according to the{' '}
                    <Link
                      href={appendBugBountyAuthReturnQuery(
                        bugBountyPrivacyPolicyHref(theme.slug),
                        bugBountyPath,
                        tab,
                      )}
                      className={regConsentLinkClass}
                    >
                      privacy policy
                    </Link>
                  </RegCheckbox>
                  <RegCheckbox
                    checked={platformRulesConsent}
                    onChange={setPlatformRulesConsent}
                    disabled={saving}
                  >
                    By signing up, I agree to the{' '}
                    <Link
                      href={appendBugBountyAuthReturnQuery(
                        '/cookies-policy',
                        bugBountyPath,
                        tab,
                      )}
                      className={regConsentLinkClass}
                    >
                      HackPlatform rules.
                    </Link>
                  </RegCheckbox>
                  <RegCheckbox checked={adConsent} onChange={setAdConsent} disabled={saving}>
                    I agree to receive marketing and other informational messages.
                    I confirm that the data provided in this form is current and accurate at the time of consent.
                  </RegCheckbox>
                </div>

                <div className="mt-6 flex w-full md:hidden">
                  <button
                    type="button"
                    disabled={!canRegister || saving}
                    onClick={() => void handleRegisterSubmit()}
                    className={cn(
                      primaryBarButtonClass,
                      'w-full max-md:rounded-[var(--Radius-radius-2,2px)]',
                    )}
                  >
                    {saving ? 'Saving…' : 'Sign up'}
                  </button>
                </div>
              </>
            )}
          </div>

          {tab === 'login' ? (
            <div
              className={cn(
                'shrink-0 bg-black px-5 pb-[max(1rem,env(safe-area-inset-bottom,0px))] md:w-full md:bg-transparent md:px-0',
                isPasswordResetMode && 'max-md:px-4',
                isPasswordResetMode ? 'pt-8' : 'pt-3',
                !isPasswordResetMode && 'max-md:hidden',
                !isPasswordResetMode && !showPasswordRecovery && 'md:hidden',
              )}
            >
              <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:gap-[10px]">
                <button
                  type="submit"
                  form={
                    isPasswordResetMode
                      ? PASSWORD_RESET_CONFIRM_FORM_ID
                      : showPasswordRecovery
                        ? PASSWORD_RECOVERY_FORM_ID
                        : LOGIN_FORM_ID
                  }
                  disabled={
                    isPasswordResetMode
                      ? passwordResetSubmitting
                      : showPasswordRecovery
                        ? recoverySubmitting || !validateEmail(recoveryEmail).isValid
                        : !canLogin || loginSubmitting
                  }
                  className={cn(
                    primaryBarButtonClass,
                    loginPrimaryMobileOverrides,
                    !isPasswordResetMode && 'max-md:hidden',
                  )}
                >
                  {isPasswordResetMode
                    ? passwordResetSubmitting
                      ? 'Saving…'
                      : 'Continue'
                    : showPasswordRecovery
                      ? recoverySubmitting
                        ? 'Sending…'
                        : 'Send link'
                      : loginSubmitting
                        ? 'Signing in…'
                        : 'Log in'}
                </button>
              </div>
            </div>
          ) : tab === 'register' ? (
            <div className="hidden shrink-0 pt-3 md:block md:w-full md:bg-transparent md:px-0">
              <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:gap-[10px]">
                <button
                  type="button"
                  disabled={!canRegister || saving}
                  onClick={() => void handleRegisterSubmit()}
                  className={primaryBarButtonClass}
                >
                  {saving ? 'Saving…' : 'Sign up'}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="relative hidden min-h-0 min-w-0 flex-1 overflow-hidden bg-black md:block md:h-screen" aria-hidden>
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="relative h-full w-[1290px] max-w-none overflow-hidden">
            <img
              src={theme.assets.auth}
              alt=""
              className="absolute left-0 top-0 h-[104%] w-full max-w-none translate-x-[170px] -scale-x-100 object-cover object-[100%_46%]"
              decoding="async"
            />
          </div>
        </div>
      </div>

      {recoveryRequestAckMobileOpen ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] flex flex-row items-end justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))] md:hidden">
          <div
            className={cn(
              'pointer-events-auto relative flex w-full max-w-[420px] min-w-0 flex-col rounded-[var(--Radius-radius-4,4px)] px-6 py-[var(--Spacing-spacing-12,12px)] opacity-[var(--Opacity-stateDefault,1)] [background:var(--Background-Gray-High,rgba(44,44,46,0.85))] [box-shadow:0_16px_32px_-4px_var(--Black-Alpha-A8,rgba(4,4,5,0.08)),0_4px_4px_-4px_var(--Black-Alpha-A6,rgba(4,4,5,0.06))] backdrop-blur-[40px] transition-[opacity,transform] duration-200 ease-out will-change-[opacity,transform]',
              recoveryRequestAckMobileClosing
                ? 'translate-y-2 opacity-0'
                : recoveryRequestAckMobileEntered
                  ? 'translate-y-0 opacity-100'
                  : 'translate-y-2 opacity-0',
            )}
            role="status"
            aria-live="polite"
            aria-label="Password reset request processed"
          >
            <h2
              className="self-stretch text-[var(--brand-text-icon,#FFF)]"
              style={{
                fontFamily:
                  'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
                fontSize: 'var(--Font-Size-14, 14px)',
                fontStyle: 'normal',
                fontWeight: 600,
                lineHeight: 'var(--Font-Line-Height-20, 20px)',
                letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
              }}
            >
              Check your email
            </h2>
            <p
              className="mt-1 self-stretch text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))]"
              style={{
                fontFamily:
                  'var(--Font-Family-Body, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
                fontSize: 'var(--Font-Size-12, 12px)',
                fontStyle: 'normal',
                fontWeight: 400,
                lineHeight: 'var(--Font-Line-Height-16, 16px)',
                letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
              }}
            >
              We sent a password recovery link to your email
            </p>
            <div className="flex w-full pb-1 pt-2">
              <button
                type="button"
                onClick={closeRecoveryRequestAckMobile}
                className="inline-flex h-[42px] items-center justify-center rounded-[var(--Radius-radius-2,2px)] px-[var(--Spacing-spacing-12,12px)] py-[var(--Spacing-spacing-8,8px)] opacity-[var(--Opacity-stateDefault,1)] [background:var(--Wrapper-A8,rgba(255,255,255,0.12))] backdrop-blur-[40px] transition-opacity hover:opacity-[0.92] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--bb-ring-focus)]"
                style={{
                  color: 'var(--text-icon-black-inverse-a-100, #FFF)',
                  textAlign: 'center',
                  fontFamily:
                    'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
                  fontSize: 'var(--Font-Size-12, 12px)',
                  fontStyle: 'normal',
                  fontWeight: 500,
                  lineHeight: 'var(--Font-Line-Height-16, 16px)',
                  letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {passwordResetExpiredMobileOpen ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] flex flex-row items-end justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))] md:hidden">
          <div
            className={cn(
              'pointer-events-auto relative flex w-full max-w-[420px] min-w-0 flex-col rounded-[var(--Radius-radius-4,4px)] px-6 py-[var(--Spacing-spacing-12,12px)] opacity-[var(--Opacity-stateDefault,1)] [background:var(--Background-Gray-High,rgba(44,44,46,0.85))] [box-shadow:0_16px_32px_-4px_var(--Black-Alpha-A8,rgba(4,4,5,0.08)),0_4px_4px_-4px_var(--Black-Alpha-A6,rgba(4,4,5,0.06))] backdrop-blur-[40px] transition-[opacity,transform] duration-200 ease-out will-change-[opacity,transform]',
              passwordResetExpiredMobileClosing
                ? 'translate-y-2 opacity-0'
                : passwordResetExpiredMobileEntered
                  ? 'translate-y-0 opacity-100'
                  : 'translate-y-2 opacity-0',
            )}
            role="alert"
            aria-live="polite"
            aria-label="Password reset link expired"
          >
            <div className="flex items-start gap-2">
              <span className="mt-0.5 inline-flex size-5 shrink-0 text-[#F25555]" aria-hidden>
                <AlertTriangle className="size-5" strokeWidth={2} />
              </span>
              <div className="min-w-0 flex-1">
                <h2
                  className="m-0 pr-1"
                  style={{
                    color: '#F25555',
                    fontFamily:
                      'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
                    fontSize: 'var(--Font-Size-14, 14px)',
                    fontStyle: 'normal',
                    fontWeight: 600,
                    lineHeight: 'var(--Font-Line-Height-20, 20px)',
                    letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
                  }}
                >
                  Password recovery link has expired
                </h2>
                <p
                  className="m-0 mt-1 text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))]"
                  style={{
                    fontFamily:
                      'var(--Font-Family-Body, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
                    fontSize: 'var(--Font-Size-12, 12px)',
                    fontStyle: 'normal',
                    fontWeight: 400,
                    lineHeight: 'var(--Font-Line-Height-16, 16px)',
                    letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
                  }}
                >
                  Please try resetting your password again
                </p>
                <div className="flex w-full pb-1 pt-2">
                  <button
                    type="button"
                    onClick={closePasswordResetExpiredMobile}
                    className="inline-flex h-[42px] items-center justify-center rounded-[var(--Radius-radius-2,2px)] bg-white px-[var(--Spacing-spacing-12,12px)] py-[var(--Spacing-spacing-8,8px)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--bb-ring-focus)]"
                    style={{
                      color: '#040405',
                      textAlign: 'center',
                      fontFamily:
                        'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
                      fontSize: 'var(--Font-Size-12, 12px)',
                      fontStyle: 'normal',
                      fontWeight: 500,
                      lineHeight: 'var(--Font-Line-Height-16, 16px)',
                      letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {recoveryRequestAckDesktopOpen ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] hidden flex-row items-end justify-center px-4 pb-[40px] md:flex">
          <div
            className="pointer-events-auto flex w-[464px] min-w-[304px] max-w-[min(600px,calc(100vw-32px))] flex-col items-start rounded-[var(--Radius-radius-4,4px)] py-[var(--Spacing-spacing-12,12px)] pl-6 pr-6 opacity-[var(--Opacity-stateDefault,1)] [background:var(--Background-Gray-High,rgba(44,44,46,0.85))] [box-shadow:0_16px_32px_-4px_var(--Black-Alpha-A8,rgba(4,4,5,0.08)),0_4px_4px_-4px_var(--Black-Alpha-A6,rgba(4,4,5,0.06))] backdrop-blur-[40px]"
            role="status"
            aria-live="polite"
            aria-label="Password reset request processed"
          >
            <h2
              className="self-stretch text-[var(--brand-text-icon,#FFF)]"
              style={{
                fontFamily:
                  'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
                fontSize: 'var(--Font-Size-14, 14px)',
                fontStyle: 'normal',
                fontWeight: 600,
                lineHeight: 'var(--Font-Line-Height-20, 20px)',
                letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
              }}
            >
              Check your email
            </h2>
            <p
              className="mt-1 self-stretch text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))]"
              style={{
                fontFamily:
                  'var(--Font-Family-Body, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
                fontSize: 'var(--Font-Size-12, 12px)',
                fontStyle: 'normal',
                fontWeight: 400,
                lineHeight: 'var(--Font-Line-Height-16, 16px)',
                letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
              }}
            >
              We sent a password recovery link to your email
            </p>
            <button
              type="button"
              onClick={() => setRecoveryRequestAckDesktopOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-1 rounded-[var(--Radius-radius-2,2px)] px-[var(--Spacing-spacing-12,12px)] py-[var(--Spacing-spacing-8,8px)] opacity-[var(--Opacity-stateDefault,1)] [background:var(--Wrapper-A8,rgba(255,255,255,0.12))] backdrop-blur-[40px] transition-opacity hover:opacity-[0.92] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--bb-ring-focus)]"
              style={{
                color: 'var(--text-icon-black-inverse-a-100, #FFF)',
                textAlign: 'center',
                fontFamily:
                  'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
                fontSize: 'var(--Font-Size-12, 12px)',
                fontStyle: 'normal',
                fontWeight: 500,
                lineHeight: 'var(--Font-Line-Height-16, 16px)',
                letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
              }}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}

      {passwordResetExpiredDesktopOpen ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] hidden flex-row items-end justify-center px-4 pb-[40px] md:flex">
          <div
            className="pointer-events-auto flex w-[464px] min-w-[304px] max-w-[min(600px,calc(100vw-32px))] flex-col items-start rounded-[var(--Radius-radius-4,4px)] py-[var(--Spacing-spacing-12,12px)] pl-6 pr-6 opacity-[var(--Opacity-stateDefault,1)] [background:var(--Background-Gray-High,rgba(44,44,46,0.85))] [box-shadow:0_16px_32px_-4px_var(--Black-Alpha-A8,rgba(4,4,5,0.08)),0_4px_4px_-4px_var(--Black-Alpha-A6,rgba(4,4,5,0.06))] backdrop-blur-[40px]"
            role="alert"
            aria-live="polite"
            aria-label="Password reset link expired"
          >
            <h2
              className="self-stretch"
              style={{
                color: '#F25555',
                fontFamily:
                  'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
                fontSize: 'var(--Font-Size-14, 14px)',
                fontStyle: 'normal',
                fontWeight: 600,
                lineHeight: 'var(--Font-Line-Height-20, 20px)',
                letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
              }}
            >
              Password reset link expired
            </h2>
            <p
              className="mt-1 self-stretch text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))]"
              style={{
                fontFamily:
                  'var(--Font-Family-Body, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
                fontSize: 'var(--Font-Size-12, 12px)',
                fontStyle: 'normal',
                fontWeight: 400,
                lineHeight: 'var(--Font-Line-Height-16, 16px)',
                letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
              }}
            >
              Please try resetting your password again
            </p>
            <button
              type="button"
              onClick={() => setPasswordResetExpiredDesktopOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-1 rounded-[var(--Radius-radius-2,2px)] px-[var(--Spacing-spacing-12,12px)] py-[var(--Spacing-spacing-8,8px)] opacity-[var(--Opacity-stateDefault,1)] [background:var(--Wrapper-A8,rgba(255,255,255,0.12))] backdrop-blur-[40px] transition-opacity hover:opacity-[0.92] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--bb-ring-focus)]"
              style={{
                color: 'var(--text-icon-black-inverse-a-100, #FFF)',
                textAlign: 'center',
                fontFamily:
                  'var(--Font-Family-Title, "Inter Variable"), var(--font-inter), Inter, system-ui, sans-serif',
                fontSize: 'var(--Font-Size-12, 12px)',
                fontStyle: 'normal',
                fontWeight: 500,
                lineHeight: 'var(--Font-Line-Height-16, 16px)',
                letterSpacing: 'var(--Font-Letter-Spacing-Tight-1, -0.2px)',
              }}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}

      {collabMobileHeader && collabMenuMounted && collabMenuOpen
        ? createPortal(
            <div className="fixed inset-0 z-[49] pointer-events-none md:hidden">
              <div
                className="fixed inset-0 bg-black/75 pointer-events-auto"
                onClick={() => setCollabMenuOpen(false)}
                aria-hidden
              />
              <div
                className="fixed flex flex-col box-border p-5 rounded-2xl pointer-events-auto overflow-hidden z-[1]"
                role="dialog"
                aria-modal="true"
                aria-label="Navigation menu"
                style={{
                  top: collabMenuLayout.top,
                  left: collabMenuLayout.left,
                  width: collabMenuLayout.width,
                  bottom: '20px',
                  backgroundColor: '#0d0512',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                }}
              >
                <nav className="flex flex-col gap-[14px] flex-1 min-h-0 overflow-y-auto">
                  <Link href="/" onClick={() => setCollabMenuOpen(false)} className="block text-white no-underline" style={{ fontFamily: 'Inter, sans-serif', fontSize: '20px', fontWeight: 500, lineHeight: '130%', letterSpacing: '-0.32px' }}>
                    Home
                  </Link>
                  <Link href="/competitions" onClick={() => setCollabMenuOpen(false)} className="block text-white no-underline" style={{ fontFamily: 'Inter, sans-serif', fontSize: '20px', fontWeight: 500, lineHeight: '130%', letterSpacing: '-0.32px' }}>
                    Competitions
                  </Link>
                  <Link href="/bugbounty" onClick={() => setCollabMenuOpen(false)} className="block text-white no-underline" style={{ fontFamily: 'Inter, sans-serif', fontSize: '20px', fontWeight: 500, lineHeight: '130%', letterSpacing: '-0.32px' }}>
                    Bug bounty
                  </Link>
                  <Link href="/partners" onClick={() => setCollabMenuOpen(false)} className="block text-white no-underline" style={{ fontFamily: 'Inter, sans-serif', fontSize: '20px', fontWeight: 500, lineHeight: '130%', letterSpacing: '-0.32px' }}>
                    Partners
                  </Link>
                </nav>
                <div className="flex-shrink-0 mt-auto pt-6">
                  <button
                    type="button"
                    onClick={() => setCollabMenuOpen(false)}
                    className="flex w-full items-center justify-center min-h-[56px] px-6 py-4 border-none rounded-2xl bg-white text-[#0d0512] cursor-pointer"
                    style={{ fontFamily: 'Inter, sans-serif', fontSize: '16px', fontWeight: 600, lineHeight: '1.3', letterSpacing: '-0.128px' }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}

      <Dialog
        open={passwordResetSuccessModalOpen}
        onOpenChange={(open) => {
          if (!open) {
            void dismissPasswordResetSuccessModal();
          }
        }}
      >
        <DialogContent
          hideCloseButton
          overlayClassName={cn(
            'z-[100] bg-black/50 backdrop-blur-[40px]',
            /* Плаatнее оatерлей на мобилке (enter/exit соatпаyesют с панелью). */
            'max-md:data-[state=open]:duration-300 max-md:data-[state=closed]:duration-280 max-md:data-[state=open]:ease-out max-md:data-[state=closed]:ease-in',
          )}
          className={cn(
            'z-[101] flex max-h-[min(90dvh,calc(100dvh-32px))] w-[min(424px,calc(100vw-32px))] max-w-[500px] translate-x-[-50%] translate-y-[-50%] flex-col items-center gap-0 overflow-y-auto rounded-[var(--Radius-radius-4,4px)] border border-solid p-0 opacity-[var(--Opacity-stateDefault,1)] [border-color:var(--Stroke-A4,rgba(255,255,255,0.06))] [background:var(--Background-Gray-Medium,rgba(28,28,31,0.95))] backdrop-blur-[40px]',
            'min-w-[min(400px,calc(100vw-32px))] max-md:min-w-0 max-md:w-[min(361px,calc(100vw-32px))] max-md:max-w-[min(361px,calc(100vw-32px))]',
            /* На мобилке убираем серую обatодку (Figma): остаётся только чистый тёмный фон. */
            'max-md:border-0 max-md:[border-color:transparent]',
            'max-md:data-[state=open]:duration-300 max-md:data-[state=closed]:duration-280 max-md:data-[state=open]:ease-out max-md:data-[state=closed]:ease-in',
            /* Для отложенной анимации кнопки «Понятно» (data-state на этом узле). */
            'group',
          )}
          style={{ ...getBugBountyPlatformAuthScopeStyle(), ...passwordResetSuccessModalShellStyle }}
        >
          <DialogTitle className="sr-only">Password reset successful</DialogTitle>
          {/**
           * Layout по Figma 663:85663 (core-platform miniapp / dialog «Готоatо!»):
           * top (p-4, gap-4: иконка + title/subtitle) → footer (p-4, кнопка «Понятно»).
           * Close моyesлку можно только через «Понятно»: X-кнопка убрана по запросу.
           */}
          <div className="flex w-full flex-col items-stretch gap-0">
            <div className="flex w-full flex-col items-start gap-4 p-4">
              <div
                className="flex size-16 shrink-0 items-center justify-center rounded-full"
                style={{ background: 'var(--Brand-BG)' }}
                aria-hidden
              >
                <Check
                  className="size-6"
                  strokeWidth={2.25}
                  style={{ color: 'var(--Brand-Base)' }}
                />
              </div>
              <div className="flex w-full flex-col items-start gap-1">
                <p
                  style={passwordResetSuccessTitleStyle}
                  className="m-0 w-full text-left text-2xl font-semibold leading-8 tracking-[-0.4px]"
                >
                  Done!
                </p>
                <p
                  style={passwordResetSuccessBodyStyle}
                  className="m-0 w-full text-left text-base font-normal leading-6 tracking-[-0.2px]"
                >
                  Your password has been reset successfully
                </p>
              </div>
            </div>
            <div className="flex w-full flex-col items-start gap-2 p-4">
              <button
                type="button"
                onClick={() => void dismissPasswordResetSuccessModal()}
                style={passwordResetSuccessButtonStyle}
                className={cn(
                  'flex w-full shrink-0 items-center justify-center gap-[var(--Spacing-spacing-6,6px)] rounded-[var(--Radius-radius-2,2px)] border-0 px-4 py-3 text-[var(--bb-btn-text)] opacity-[var(--Opacity-stateDefault,1)] bb-auth-btn-gradient backdrop-blur-[12px] transition-opacity enabled:hover:opacity-[0.96] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--bb-ring-focus)] disabled:cursor-not-allowed disabled:opacity-[var(--Opacity-stateDisabled,0.35)]',
                  /* Кнопка чуть позже панели: плаatный atход; при закрытии уезжает atместе с Dialog (Radix exit). */
                  'max-md:motion-safe:group-data-[state=open]:animate-in max-md:motion-safe:group-data-[state=open]:fade-in-0 max-md:motion-safe:group-data-[state=open]:slide-in-from-bottom-3 max-md:motion-safe:group-data-[state=open]:duration-300 max-md:motion-safe:group-data-[state=open]:delay-150',
                  'motion-reduce:max-md:animate-none motion-reduce:max-md:delay-0',
                )}
              >
                Got it
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
