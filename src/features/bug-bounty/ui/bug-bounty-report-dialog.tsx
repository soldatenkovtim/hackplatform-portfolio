'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Film, Paperclip, X } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/shared/ui/dialog';
import { cn } from '@/shared/lib/utils';
import {
  BUG_BOUNTY_CHUNK_THRESHOLD,
  MAX_BUG_BOUNTY_FILES,
  MAX_BUG_BOUNTY_VIDEO_BYTES,
  isAllowedBugBountyMime,
  maxBytesForMime,
} from '@/shared/lib/bug-bounty/report-attachments-constants';
import { uploadFileInChunks } from '@/shared/lib/bug-bounty/upload-in-chunks';
import {
  BUG_BOUNTY_QUESTIONNAIRE_VERSION,
  validateQuestionnairePayloadForCreate,
} from '@/shared/lib/bug-bounty/report-questionnaire';
import type { BugBountyVpnField } from '@/shared/lib/bug-bounty/report-questionnaire';
import { useBugBounty } from './bug-bounty-context';
import {
  BUG_BOUNTY_PLATFORM_CHROME_SOURCES,
  useBugBountyPlatformChrome,
} from './bug-bounty-platform-chrome';
import { getBugBountyBrandScopeStyle } from './bug-bounty-brand-scope';
import { BugBountyVpnProxySelect } from './bug-bounty-vpn-proxy-select';
import {
  bugBountyReportDialogDesktopWizardShellExtraClassName,
  bugBountyReportDialogShellContentClassName,
  bugBountyReportFieldTextClass,
  formatReportDialogDate,
  formatReportDialogTime,
  reportAttachmentRowClassName,
  reportDialogBodyFont,
  reportDialogHeaderBadgeClassName,
  reportDesktopWizardFieldErrorShellClass,
  reportDesktopWizardSingleLineShellClass,
  reportFieldOuterClass,
  reportInputSurfaceClass,
  reportWizardStep0FieldErrorShellClass,
} from './bug-bounty-report-shell';

type WizardFieldName =
  | 'briefSummary'
  | 'stepsToReproduce'
  | 'expectedBehavior'
  | 'actualBehavior'
  | 'deviceAndOs'
  | 'browserOrAppVersion'
  | 'region'
  | 'usesVpnOrProxy'
  | 'occurredAtLocal';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  participantKey: string;
  onSuccess: () => void;
};

type LocalAttachment = {
  file: File;
  previewUrl: string;
};

const ACCEPT_ATTR =
  'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime';

const DESKTOP_WIZARD_MQ = '(min-width: 768px)';

const WIZARD_STEP_HEADLINES = [
  'Main information (required fields)',
  'Additional information (optional)',
] as const;

const wizardStep2SubtitleClass = cn(
  reportDialogBodyFont,
  'text-[13px] font-normal leading-[18px] tracking-[-0.2px] text-[rgba(255,255,255,0.55)] md:text-[12px] md:leading-4',
);

const wizardStep2TitleClass = cn(
  reportDialogBodyFont,
  'text-left font-semibold tracking-[-0.35px] text-white',
  'text-[20px] leading-[26px] md:text-[18px] md:leading-6',
);

const wizardStep0FieldErrorTextClass = cn(
  reportDialogBodyFont,
  'pl-[2px] text-[12px] font-normal leading-4 tracking-[-0.15px] text-[#dd8f8f]',
);

const wizardMobileFieldShellClass = cn(
  reportInputSurfaceClass,
  'flex min-h-[52px] w-full min-w-0 cursor-text flex-row items-center !py-2.5',
);

const wizardStep0TextareaClass = cn(
  bugBountyReportFieldTextClass,
  'box-border min-h-0 w-full min-w-0 flex-1 max-h-[260px] resize-none overflow-y-auto border-0 bg-transparent px-0 py-2 outline-none ring-0',
  'text-[14px] font-normal leading-5 tracking-[-0.2px]',
  'placeholder:text-[rgba(255,255,255,0.42)] placeholder:text-[14px] placeholder:leading-5',
);

const wizardMobileTextInputClass = cn(
  bugBountyReportFieldTextClass,
  'box-border min-h-0 w-full min-w-0 flex-1 border-0 bg-transparent px-0 py-2 text-[14px] font-normal leading-5 tracking-[-0.2px] outline-none ring-0',
  'placeholder:text-[rgba(255,255,255,0.42)] placeholder:text-[14px] placeholder:leading-5',
);

type WizardStep0AutosizeTextareaProps = {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  placeholder: string;
  invalid?: boolean;
};

function WizardStep0AutosizeTextarea({
  value,
  onChange,
  disabled,
  placeholder,
  invalid,
}: WizardStep0AutosizeTextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const empty = !value.trim();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const maxPx = 260;
    el.style.height = '0px';
    el.style.height = `${Math.min(maxPx, Math.max(32, el.scrollHeight))}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      disabled={disabled}
      placeholder={placeholder}
      aria-invalid={invalid ? true : undefined}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        wizardStep0TextareaClass,
        empty && 'whitespace-nowrap overflow-hidden',
      )}
    />
  );
}

function WizardLabel({ children }: { children: React.ReactNode }) {
  return (
    <span
      className={cn(
        reportDialogBodyFont,
        'mb-1 block text-[11px] font-medium leading-4 tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[#a1a1a1]',
      )}
    >
      {children}
    </span>
  );
}

export function BugBountyReportDialog({
  open,
  onOpenChange,
  participantKey,
  onSuccess,
}: Props) {
  const { productSlug } = useBugBounty();
  const { setPlatformChromeSuppressed } = useBugBountyPlatformChrome();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<LocalAttachment[]>([]);
  const [submitting, setSubmitting] = useState(false);
  /** Момент открытия карточки (yesта/atремя at шапке). */
  const [openedAt, setOpenedAt] = useState<Date | null>(null);
  const [uploadProgress, setUploadProgress] = useState<Record<number, number>>({});
  const [desktopWizard, setDesktopWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);

  const [briefSummary, setBriefSummary] = useState('');
  const [stepsToReproduce, setStepsToReproduce] = useState('');
  const [expectedBehavior, setExpectedBehavior] = useState('');
  const [actualBehavior, setActualBehavior] = useState('');
  const [deviceAndOs, setDeviceAndOs] = useState('');
  const [browserOrAppVersion, setBrowserOrAppVersion] = useState('');
  const [region, setRegion] = useState('');
  const [usesVpnOrProxy, setUsesVpnOrProxy] = useState<BugBountyVpnField>('');
  const [occurredAtLocal, setOccurredAtLocal] = useState('');
  /** Поля, подсatеченные красным после неуyesчной попытки перейти yesльше / отпраatить. */
  const [fieldErrors, setFieldErrors] = useState<Set<WizardFieldName>>(() => new Set());

  const hasFieldError = (name: WizardFieldName) => fieldErrors.has(name);
  const clearFieldError = (name: WizardFieldName) => {
    setFieldErrors((prev) => {
      if (!prev.has(name)) return prev;
      const next = new Set(prev);
      next.delete(name);
      return next;
    });
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const attachmentsRef = useRef<LocalAttachment[]>([]);
  attachmentsRef.current = attachments;

  const revokeAll = useCallback((list: LocalAttachment[]) => {
    for (const a of list) {
      URL.revokeObjectURL(a.previewUrl);
    }
  }, []);

  const resetWizardFields = useCallback(() => {
    setBriefSummary('');
    setStepsToReproduce('');
    setExpectedBehavior('');
    setActualBehavior('');
    setDeviceAndOs('');
    setBrowserOrAppVersion('');
    setRegion('');
    setUsesVpnOrProxy('');
    setOccurredAtLocal('');
    setFieldErrors(new Set());
    setWizardStep(0);
  }, []);

  const reset = useCallback(() => {
    setTitle('');
    setDescription('');
    setAttachments((prev) => {
      revokeAll(prev);
      return [];
    });
    setUploadProgress({});
    resetWizardFields();
  }, [revokeAll, resetWizardFields]);

  const handleOpenChange = (next: boolean) => {
    if (!next && !submitting) reset();
    onOpenChange(next);
  };

  useEffect(() => {
    return () => {
      revokeAll(attachmentsRef.current);
    };
  }, [revokeAll]);

  useLayoutEffect(() => {
    if (!open) return;
    reset();
    setOpenedAt(new Date());
  }, [open, reset]);

  useLayoutEffect(() => {
    if (!open) return;
    const mq = window.matchMedia(DESKTOP_WIZARD_MQ);
    const apply = () => setDesktopWizard(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [open]);

  /** ПК: при отпраatке бага — полноэкранный miniapp без HackPlatform Header/Footer. */
  useEffect(() => {
    const suppress = open && desktopWizard;
    setPlatformChromeSuppressed(BUG_BOUNTY_PLATFORM_CHROME_SOURCES.reportDialog, suppress);
    return () =>
      setPlatformChromeSuppressed(BUG_BOUNTY_PLATFORM_CHROME_SOURCES.reportDialog, false);
  }, [open, desktopWizard, setPlatformChromeSuppressed]);

  const pickFiles = () => {
    fileInputRef.current?.click();
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list?.length) return;

    setAttachments((prev) => {
      const next = [...prev];
      for (const file of list) {
        if (next.length >= MAX_BUG_BOUNTY_FILES) {
          toast.error(`No more than ${MAX_BUG_BOUNTY_FILES} files`);
          break;
        }
        const mime = (file.type || '').trim().toLowerCase();
        if (mime && !isAllowedBugBountyMime(mime)) {
          toast.error('Use images (JPEG, PNG, WebP, GIF) or videos (MP4, WebM, MOV)');
          continue;
        }
        const maxB =
          mime && isAllowedBugBountyMime(mime) ? maxBytesForMime(mime) : MAX_BUG_BOUNTY_VIDEO_BYTES;
        if (file.size > maxB) {
          toast.error(
            mime.startsWith('video/')
              ? 'Video must be up to 45 MB'
              : mime
                ? 'Image must be up to 12 MB'
                : 'File is too large',
          );
          continue;
        }
        next.push({ file, previewUrl: URL.createObjectURL(file) });
      }
      return next;
    });
    e.target.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => {
      const copy = [...prev];
      const [removed] = copy.splice(index, 1);
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      return copy;
    });
    setUploadProgress((prev) => {
      const next: Record<number, number> = {};
      const keys = Object.keys(prev)
        .map((k) => Number.parseInt(k, 10))
        .filter((n) => Number.isFinite(n) && n !== index);
      for (const k of keys) {
        next[k > index ? k - 1 : k] = prev[k];
      }
      return next;
    });
  };

  /**
   * Возatращает имена неatалидных полей шага. Тосты не показыatаем — подсatечиatаем красным.
   */
  const collectWizardStep0Errors = (): WizardFieldName[] => {
    const errs: WizardFieldName[] = [];
    if (!briefSummary.trim()) errs.push('briefSummary');
    if (!stepsToReproduce.trim()) errs.push('stepsToReproduce');
    if (!expectedBehavior.trim()) errs.push('expectedBehavior');
    if (!actualBehavior.trim()) errs.push('actualBehavior');
    return errs;
  };

  /** Шаг «Среyes» — необязательный. Поля можно остаatить пустыми. */
  const collectWizardStep1Errors = (): WizardFieldName[] => [];

  const applyFieldErrors = (names: WizardFieldName[]) => {
    setFieldErrors((prev) => {
      const next = new Set(prev);
      for (const n of names) next.add(n);
      return next;
    });
  };

  const goWizardNext = () => {
    if (desktopWizard) {
      if (wizardStep === 0) {
        const errs = collectWizardStep0Errors();
        if (errs.length) {
          applyFieldErrors(errs);
          return;
        }
        setWizardStep(1);
        return;
      }
      if (wizardStep === 1) {
        const errs = collectWizardStep1Errors();
        if (errs.length) {
          applyFieldErrors(errs);
          return;
        }
        setWizardStep(2);
      }
      return;
    }
    if (wizardStep === 0) {
      const errs = collectWizardStep0Errors();
      if (errs.length) {
        applyFieldErrors(errs);
        return;
      }
      setFieldErrors(new Set());
      setWizardStep(1);
      return;
    }
    if (wizardStep === 1) {
      setWizardStep(2);
    }
  };

  const goWizardBack = () => {
    setWizardStep((s) => Math.max(0, s - 1));
  };

  const runSubmit = async (opts: { mode: 'mobile' | 'wizard' }) => {
    setSubmitting(true);
    setUploadProgress({});
    try {
      const uploadIds: string[] = [];
      for (let i = 0; i < attachments.length; i++) {
        const { file } = attachments[i];
        if (file.size <= BUG_BOUNTY_CHUNK_THRESHOLD) continue;
        try {
          const uploadId = await uploadFileInChunks(
            file,
            participantKey,
            ({ percent }) => {
              setUploadProgress((prev) => ({ ...prev, [i]: percent }));
            },
          );
          uploadIds.push(uploadId);
        } catch (e) {
          const msg = e instanceof Error ? e.message : 'Failed to upload file';
          toast.error(`Failed to load «${file.name}»: ${msg}`);
          return;
        }
      }

      const fd = new FormData();
      fd.append('participantKey', participantKey);
      fd.append('productSlug', productSlug);

      if (opts.mode === 'wizard') {
        const payload = {
          v: BUG_BOUNTY_QUESTIONNAIRE_VERSION,
          briefSummary,
          stepsToReproduce,
          expectedBehavior,
          actualBehavior,
          deviceAndOs,
          browserOrAppVersion,
          region,
          usesVpnOrProxy,
          occurredAtLocal,
        };
        const validated = validateQuestionnairePayloadForCreate(payload);
        if (!validated.ok) {
          toast.error(validated.error);
          return;
        }
        fd.append('questionnaire', JSON.stringify(validated.data));
      } else {
        const t = title.trim();
        const d = description.trim();
        if (!t || !d) {
          toast.error('Fill in title and description');
          return;
        }
        fd.append('title', t);
        fd.append('description', d);
      }

      for (const { file } of attachments) {
        if (file.size <= BUG_BOUNTY_CHUNK_THRESHOLD) {
          fd.append('files', file);
        }
      }
      for (const id of uploadIds) {
        fd.append('uploadIds', id);
      }

      const res = await fetch('/api/bug-bounty/reports', {
        method: 'POST',
        body: fd,
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; debugMessage?: string };
      if (!res.ok) {
        const base = data.error ?? 'Failed to send';
        toast.error(data.debugMessage ? `${base}\n${data.debugMessage}` : base);
        return;
      }
      reset();
      onOpenChange(false);
      onSuccess();
    } finally {
      setSubmitting(false);
      setUploadProgress({});
    }
  };

  const handleSubmit = async () => {
    if (desktopWizard) {
      if (wizardStep !== 2) {
        toast.error('Go to the attachments step to submit the report');
        return;
      }
      const errs = [...collectWizardStep0Errors(), ...collectWizardStep1Errors()];
      if (errs.length) {
        applyFieldErrors(errs);
        // Возatращаем на самый ранний шаг, где есть ошибка, to пользоatатель уatидел красные поля.
        const step0Names: WizardFieldName[] = [
          'briefSummary',
          'stepsToReproduce',
          'expectedBehavior',
          'actualBehavior',
        ];
        const hasStep0 = errs.some((n) => step0Names.includes(n));
        setWizardStep(hasStep0 ? 0 : 1);
        return;
      }
      await runSubmit({ mode: 'wizard' });
      return;
    }
    if (wizardStep !== 2) {
      toast.error('Go to the attachments step to submit the report');
      return;
    }
    const errs = collectWizardStep0Errors();
    if (errs.length) {
      applyFieldErrors(errs);
      toast.error('Fill in all required fields on the first step');
      setWizardStep(0);
      return;
    }
    await runSubmit({ mode: 'wizard' });
  };

  const desktopSingleLineInputClass = cn(
    bugBountyReportFieldTextClass,
    'min-h-0 min-w-0 flex-1 border-0 bg-transparent p-0 text-[13px] leading-[13px] outline-none',
  );

  const renderAttachmentList = () =>
    attachments.length > 0 ? (
      <ul className="flex w-full flex-col gap-3">
        {attachments.map((a, i) => {
          const isVideo = a.file.type.startsWith('video/');
          const isChunked = a.file.size > BUG_BOUNTY_CHUNK_THRESHOLD;
          const progress = uploadProgress[i];
          const showProgress =
            submitting && isChunked && typeof progress === 'number' && progress < 100;
          return (
            <li key={`${a.previewUrl}-${i}`} className={reportAttachmentRowClassName}>
              <div className="flex items-center gap-3">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-black/40">
                  {isVideo ? (
                    <div className="flex size-full items-center justify-center text-white/50">
                      <Film className="size-6" aria-hidden />
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
                    <img src={a.previewUrl} alt="" className="size-full object-cover" />
                  )}
                </div>
                <p className="min-w-0 flex-1 truncate text-xs text-white/70" title={a.file.name}>
                  {a.file.name}
                </p>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => removeAttachment(i)}
                  className="-mt-0.5 -mr-1 self-start shrink-0 rounded-sm p-1 text-white hover:bg-white/10 disabled:opacity-40"
                  aria-label="Remove file"
                >
                  <X className="size-4" />
                </button>
              </div>
              {showProgress ? (
                <div className="flex items-center gap-2 px-1">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-white/70 transition-[width] duration-200"
                      style={{ width: `${Math.max(2, Math.min(100, progress))}%` }}
                    />
                  </div>
                  <span className="shrink-0 text-[10px] tabular-nums text-white/55">
                    {Math.floor(progress)}%
                  </span>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    ) : null;

  const fileInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept={ACCEPT_ATTR}
      multiple
      className="sr-only"
      onChange={onFileInputChange}
    />
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        hideCloseButton
        overlayClassName="bg-black/55 backdrop-blur-[40px]"
        className={cn(
          bugBountyReportDialogShellContentClassName,
          bugBountyReportDialogDesktopWizardShellExtraClassName,
        )}
        style={getBugBountyBrandScopeStyle(productSlug)}
      >
        <DialogTitle className="sr-only">
          {desktopWizard
            ? 'New bug: three steps — description, environment, attachments. Submit for review.'
            : 'New bug: three-step mobile wizard — description, technical details, attachments.'}
        </DialogTitle>

        {desktopWizard ? (
          <div className="mt-1 flex w-full min-w-0 shrink-0 items-center gap-2">
            <div className="flex min-w-0 flex-1 items-center">
              <span className={reportDialogHeaderBadgeClassName}>New bug</span>
              {openedAt ? (
                <div className="ml-[var(--Spacing-spacing-12,12px)] flex min-w-0 items-center">
                  <span
                    className={cn(
                      reportDialogBodyFont,
                      'shrink-0 overflow-hidden text-right text-ellipsis font-normal leading-[var(--Font-Line-Height-16,16px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))] [font-size:var(--Font-Size-12,12px)]',
                    )}
                  >
                    {formatReportDialogDate(openedAt)}
                  </span>
                  <span
                    className={cn(
                      reportDialogBodyFont,
                      'mx-1 shrink-0 overflow-hidden text-ellipsis font-semibold leading-[var(--Font-Line-Height-16,16px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--Wrapper-A12,rgba(255,255,255,0.20))] [font-size:var(--Font-Size-12,12px)]',
                    )}
                    aria-hidden
                  >
                    ·
                  </span>
                  <span
                    className={cn(
                      reportDialogBodyFont,
                      'shrink-0 overflow-hidden text-ellipsis whitespace-nowrap font-normal leading-[var(--Font-Line-Height-16,16px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))] [font-size:var(--Font-Size-12,12px)]',
                    )}
                  >
                    {formatReportDialogTime(openedAt)}
                  </span>
                </div>
              ) : null}
            </div>
            <span
              className={cn(
                reportDialogBodyFont,
                'shrink-0 text-[12px] font-normal leading-[var(--Font-Line-Height-16,16px)] tracking-[var(--Font-Letter-Spacing-Tight-1,-0.2px)] text-[var(--text-icon-black-inverse-a-56,rgba(255,255,255,0.60))]',
              )}
            >
              {wizardStep + 1} of 3 steps
            </span>
          </div>
        ) : (
          <div className="mt-1 flex w-full min-w-0 shrink-0 flex-col gap-3">
            <div className="flex w-full min-w-0 items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className={reportDialogHeaderBadgeClassName}>New bug</span>
                {openedAt ? (
                  <span
                    className={cn(
                      reportDialogBodyFont,
                      'min-w-0 truncate text-[12px] font-normal leading-4 tracking-[-0.2px] text-[rgba(255,255,255,0.55)]',
                    )}
                  >
                    {formatReportDialogDate(openedAt)} • {formatReportDialogTime(openedAt)}
                  </span>
                ) : null}
              </div>
              <span
                className={cn(
                  reportDialogBodyFont,
                  'shrink-0 text-[12px] font-normal leading-4 tracking-[-0.2px] text-[rgba(255,255,255,0.55)]',
                )}
              >
                {wizardStep + 1} of 3 steps
              </span>
            </div>
            {wizardStep === 2 ? (
              <div className="flex w-full min-w-0 flex-col gap-1.5 pr-1">
                <h2 className={cn(wizardStep2TitleClass, 'w-full')}>Optional</h2>
                <p className={cn(wizardStep2SubtitleClass, 'w-full')}>
                  Add attachments (screenshots / video)
                </p>
              </div>
            ) : (
              <h2
                className={cn(
                  reportDialogBodyFont,
                  'w-full min-w-0 pr-1 text-left font-semibold tracking-[-0.3px] text-white',
                  'whitespace-nowrap text-[16px] leading-5 sm:text-[18px] sm:leading-6',
                )}
              >
                {WIZARD_STEP_HEADLINES[wizardStep]}
              </h2>
            )}
          </div>
        )}

        <div className="flex w-full min-w-0 flex-1 min-h-0 flex-col gap-[var(--Spacing-spacing-12,12px)] overflow-y-auto overflow-x-hidden overscroll-contain pt-[var(--Spacing-spacing-8,8px)]">
          {!desktopWizard ? (
            <>
              <div className={reportFieldOuterClass}>
                {wizardStep === 0 ? (
                  <>
                    <div className="flex w-full flex-col gap-1">
                      <WizardLabel>Briefly describe the issue</WizardLabel>
                      <label
                        className={cn(
                          wizardMobileFieldShellClass,
                          hasFieldError('briefSummary') && reportWizardStep0FieldErrorShellClass,
                        )}
                      >
                        <WizardStep0AutosizeTextarea
                          value={briefSummary}
                          onChange={(v) => {
                            setBriefSummary(v);
                            clearFieldError('briefSummary');
                          }}
                          disabled={submitting}
                          placeholder='Example: the "Pay" button does not work'
                          invalid={hasFieldError('briefSummary')}
                        />
                      </label>
                      {hasFieldError('briefSummary') ? (
                        <p className={wizardStep0FieldErrorTextClass}>This field is required</p>
                      ) : null}
                    </div>
                    <div className="flex w-full flex-col gap-1">
                      <WizardLabel>Steps to reproduce</WizardLabel>
                      <label
                        className={cn(
                          wizardMobileFieldShellClass,
                          hasFieldError('stepsToReproduce') && reportWizardStep0FieldErrorShellClass,
                        )}
                      >
                        <WizardStep0AutosizeTextarea
                          value={stepsToReproduce}
                          onChange={(v) => {
                            setStepsToReproduce(v);
                            clearFieldError('stepsToReproduce');
                          }}
                          disabled={submitting}
                          placeholder='Example: opened homepage -> clicked "Buy"'
                          invalid={hasFieldError('stepsToReproduce')}
                        />
                      </label>
                      {hasFieldError('stepsToReproduce') ? (
                        <p className={wizardStep0FieldErrorTextClass}>This field is required</p>
                      ) : null}
                    </div>
                    <div className="flex w-full flex-col gap-1">
                      <WizardLabel>What did you expect to see?</WizardLabel>
                      <label
                        className={cn(
                          wizardMobileFieldShellClass,
                          hasFieldError('expectedBehavior') && reportWizardStep0FieldErrorShellClass,
                        )}
                      >
                        <WizardStep0AutosizeTextarea
                          value={expectedBehavior}
                          onChange={(v) => {
                            setExpectedBehavior(v);
                            clearFieldError('expectedBehavior');
                          }}
                          disabled={submitting}
                          placeholder="Example: payment form opened"
                          invalid={hasFieldError('expectedBehavior')}
                        />
                      </label>
                      {hasFieldError('expectedBehavior') ? (
                        <p className={wizardStep0FieldErrorTextClass}>This field is required</p>
                      ) : null}
                    </div>
                    <div className="flex w-full flex-col gap-1">
                      <WizardLabel>What happened instead?</WizardLabel>
                      <label
                        className={cn(
                          wizardMobileFieldShellClass,
                          hasFieldError('actualBehavior') && reportWizardStep0FieldErrorShellClass,
                        )}
                      >
                        <WizardStep0AutosizeTextarea
                          value={actualBehavior}
                          onChange={(v) => {
                            setActualBehavior(v);
                            clearFieldError('actualBehavior');
                          }}
                          disabled={submitting}
                          placeholder="Example: the page reloaded"
                          invalid={hasFieldError('actualBehavior')}
                        />
                      </label>
                      {hasFieldError('actualBehavior') ? (
                        <p className={wizardStep0FieldErrorTextClass}>This field is required</p>
                      ) : null}
                    </div>
                  </>
                ) : null}

                {wizardStep === 1 ? (
                  <div className="flex w-full flex-col gap-[var(--Spacing-spacing-12,12px)]">
                    <div className="flex w-full flex-col gap-1">
                      <WizardLabel>Device and OS</WizardLabel>
                      <label className={wizardMobileFieldShellClass}>
                        <input
                          type="text"
                          value={deviceAndOs}
                          onChange={(e) => {
                            setDeviceAndOs(e.target.value);
                            clearFieldError('deviceAndOs');
                          }}
                          disabled={submitting}
                          className={wizardMobileTextInputClass}
                          placeholder="Example: MacBook Pro, macOS 14"
                        />
                      </label>
                    </div>
                    <div className="flex w-full flex-col gap-1">
                      <WizardLabel>Browser / app version</WizardLabel>
                      <label className={wizardMobileFieldShellClass}>
                        <input
                          type="text"
                          value={browserOrAppVersion}
                          onChange={(e) => {
                            setBrowserOrAppVersion(e.target.value);
                            clearFieldError('browserOrAppVersion');
                          }}
                          disabled={submitting}
                          className={wizardMobileTextInputClass}
                          placeholder="Example: Chrome 124"
                        />
                      </label>
                    </div>
                    <div className="flex w-full flex-col gap-1">
                      <WizardLabel>Region</WizardLabel>
                      <label className={wizardMobileFieldShellClass}>
                        <input
                          type="text"
                          value={region}
                          onChange={(e) => {
                            setRegion(e.target.value);
                            clearFieldError('region');
                          }}
                          disabled={submitting}
                          className={wizardMobileTextInputClass}
                          placeholder="City or country"
                        />
                      </label>
                    </div>
                    <div className="flex w-full flex-col gap-1">
                      <WizardLabel>Is VPN or proxy used?</WizardLabel>
                      <BugBountyVpnProxySelect
                        value={usesVpnOrProxy}
                        onChange={(v) => {
                          setUsesVpnOrProxy(v);
                          clearFieldError('usesVpnOrProxy');
                        }}
                        disabled={submitting}
                        compact
                        invalid={hasFieldError('usesVpnOrProxy')}
                        emptyHint="Select an option"
                      />
                    </div>
                    <div className="flex w-full flex-col gap-1">
                      <WizardLabel>When did this happen</WizardLabel>
                      <label className={wizardMobileFieldShellClass}>
                        <input
                          type="text"
                          value={occurredAtLocal}
                          onChange={(e) => {
                            setOccurredAtLocal(e.target.value);
                            clearFieldError('occurredAtLocal');
                          }}
                          disabled={submitting}
                          className={wizardMobileTextInputClass}
                          placeholder="Example: one hour ago or May 12 at 17:30"
                          aria-label="When did this happen"
                        />
                      </label>
                    </div>
                  </div>
                ) : null}

                {wizardStep === 2 ? (
                  <>
                    {fileInput}
                    {renderAttachmentList()}
                    <button
                      type="button"
                      disabled={submitting || attachments.length >= MAX_BUG_BOUNTY_FILES}
                      onClick={pickFiles}
                      className={cn(
                        reportDialogBodyFont,
                        'flex min-h-[52px] w-full min-w-0 items-stretch gap-3 rounded-[var(--Radius-radius-2,2px)] bg-[#2B2B2B] px-3 py-2.5 text-left font-normal leading-5 tracking-[-0.2px] text-white transition-opacity hover:opacity-95 disabled:pointer-events-none disabled:opacity-[var(--Opacity-stateDisabled,0.35)] [font-size:var(--Font-Size-14,14px)]',
                      )}
                    >
                      <span
                        className="flex size-11 shrink-0 items-center justify-center self-center rounded-[var(--Radius-radius-2,2px)] bg-[#3D3D3D]"
                        aria-hidden
                      >
                        <Paperclip className="size-4 text-white opacity-90" />
                      </span>
                      <span className="flex min-h-11 min-w-0 flex-1 items-center">
                        Attach image or video ({attachments.length}/{MAX_BUG_BOUNTY_FILES})
                      </span>
                    </button>
                  </>
                ) : null}

                <div className="mt-1 flex w-full shrink-0 flex-col gap-2">
                  {wizardStep === 1 ? (
                    <>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={goWizardNext}
                        className={cn(
                          reportDialogBodyFont,
                          'flex h-12 min-h-12 w-full items-center justify-center gap-2 rounded-[var(--Radius-radius-2,2px)] border-0 bb-btn-gradient px-4 py-0 text-[14px] font-normal leading-5 tracking-[-0.2px] text-[var(--bb-btn-text)]',
                          '[backdrop-filter:blur(12px)] [-webkit-backdrop-filter:blur(12px)]',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]',
                          'disabled:pointer-events-none disabled:opacity-50',
                        )}
                      >
                        Next
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={goWizardBack}
                        className={cn(
                          reportDialogBodyFont,
                          'flex h-12 min-h-12 w-full items-center justify-center rounded-[var(--Radius-radius-2,2px)] border-0 bg-white px-4 text-[14px] font-semibold leading-5 tracking-[-0.2px] text-[#040405]',
                          'transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30',
                          'disabled:pointer-events-none disabled:opacity-50',
                        )}
                      >
                        Back
                      </button>
                    </>
                  ) : (
                    <>
                      {wizardStep < 2 ? (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={goWizardNext}
                          className={cn(
                            reportDialogBodyFont,
                            'flex h-12 min-h-12 w-full items-center justify-center gap-2 rounded-[var(--Radius-radius-2,2px)] border-0 bb-btn-gradient px-4 py-0 text-[14px] font-normal leading-5 tracking-[-0.2px] text-[var(--bb-btn-text)]',
                            '[backdrop-filter:blur(12px)] [-webkit-backdrop-filter:blur(12px)]',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]',
                            'disabled:pointer-events-none disabled:opacity-50',
                          )}
                        >
                          Next
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => void handleSubmit()}
                          className={cn(
                            reportDialogBodyFont,
                            'flex h-12 min-h-12 w-full items-center justify-center gap-2 rounded-[var(--Radius-radius-2,2px)] border-0 bb-btn-gradient px-4 py-0 font-normal leading-5 tracking-[-0.2px] text-[var(--bb-btn-text)]',
                            '[backdrop-filter:blur(12px)] [-webkit-backdrop-filter:blur(12px)]',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]',
                            'disabled:pointer-events-none disabled:opacity-50',
                            '[font-size:var(--Font-Size-14,14px)]',
                          )}
                        >
                          <ArrowRight
                            className="size-5 shrink-0 opacity-[var(--Opacity-stateDefault,1)]"
                            strokeWidth={2}
                            aria-hidden
                          />
                          <span style={{ opacity: 'var(--Opacity-stateDefault, 1)' }}>
                            {submitting ? 'Submitting…' : 'Submit bug'}
                          </span>
                        </button>
                      )}
                    </>
                  )}
                  {wizardStep === 0 ? (
                    <DialogClose asChild>
                      <button
                        type="button"
                        className={cn(
                          reportDialogBodyFont,
                          'flex h-12 min-h-12 w-full items-center justify-center rounded-[var(--Radius-radius-2,2px)] border-0 bg-white px-4 text-[14px] font-semibold leading-5 tracking-[-0.2px] text-[#040405]',
                          'transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30',
                          'disabled:pointer-events-none disabled:opacity-50',
                        )}
                      >
                        Close
                      </button>
                    </DialogClose>
                  ) : wizardStep === 2 ? (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={goWizardBack}
                      className={cn(
                        reportDialogBodyFont,
                        'flex h-12 min-h-12 w-full items-center justify-center rounded-[var(--Radius-radius-2,2px)] border-0 bg-white px-4 text-[14px] font-semibold leading-5 tracking-[-0.2px] text-[#040405]',
                        'transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30',
                        'disabled:pointer-events-none disabled:opacity-50',
                      )}
                    >
                      Back
                    </button>
                  ) : null}
                </div>
              </div>
            </>
          ) : (
            <div className={reportFieldOuterClass}>
              {wizardStep === 0 ? (
                <>
                  <h3
                    className={cn(
                      reportDialogBodyFont,
                      'text-[14px] font-semibold leading-[20px] tracking-[-0.2px] text-white',
                    )}
                  >
                    Main information (required fields)
                  </h3>
                  <div className="flex flex-col gap-1">
                    <WizardLabel>Briefly describe the issue</WizardLabel>
                    <div
                      className={cn(
                        reportDesktopWizardSingleLineShellClass,
                        hasFieldError('briefSummary') && reportDesktopWizardFieldErrorShellClass,
                      )}
                    >
                      <input
                        type="text"
                        value={briefSummary}
                        onChange={(e) => {
                          setBriefSummary(e.target.value);
                          clearFieldError('briefSummary');
                        }}
                        disabled={submitting}
                        aria-invalid={hasFieldError('briefSummary')}
                        className={desktopSingleLineInputClass}
                        placeholder='Example: the "Pay" button does not work'
                      />
                    </div>
                    {hasFieldError('briefSummary') ? (
                      <p className={wizardStep0FieldErrorTextClass}>This field is required</p>
                    ) : null}
                  </div>
                  <div className="flex flex-col gap-1">
                    <WizardLabel>Steps to reproduce</WizardLabel>
                    <div
                      className={cn(
                        reportDesktopWizardSingleLineShellClass,
                        hasFieldError('stepsToReproduce') && reportDesktopWizardFieldErrorShellClass,
                      )}
                    >
                      <input
                        type="text"
                        value={stepsToReproduce}
                        onChange={(e) => {
                          setStepsToReproduce(e.target.value);
                          clearFieldError('stepsToReproduce');
                        }}
                        disabled={submitting}
                        aria-invalid={hasFieldError('stepsToReproduce')}
                        className={desktopSingleLineInputClass}
                        placeholder='Example: opened homepage -> clicked "Buy"'
                      />
                    </div>
                    {hasFieldError('stepsToReproduce') ? (
                      <p className={wizardStep0FieldErrorTextClass}>This field is required</p>
                    ) : null}
                  </div>
                  <div className="flex flex-col gap-1">
                    <WizardLabel>What did you expect to see?</WizardLabel>
                    <div
                      className={cn(
                        reportDesktopWizardSingleLineShellClass,
                        hasFieldError('expectedBehavior') && reportDesktopWizardFieldErrorShellClass,
                      )}
                    >
                      <input
                        type="text"
                        value={expectedBehavior}
                        onChange={(e) => {
                          setExpectedBehavior(e.target.value);
                          clearFieldError('expectedBehavior');
                        }}
                        disabled={submitting}
                        aria-invalid={hasFieldError('expectedBehavior')}
                        className={desktopSingleLineInputClass}
                        placeholder="Example: payment form opened"
                      />
                    </div>
                    {hasFieldError('expectedBehavior') ? (
                      <p className={wizardStep0FieldErrorTextClass}>This field is required</p>
                    ) : null}
                  </div>
                  <div className="flex flex-col gap-1">
                    <WizardLabel>What happened instead?</WizardLabel>
                    <div
                      className={cn(
                        reportDesktopWizardSingleLineShellClass,
                        hasFieldError('actualBehavior') && reportDesktopWizardFieldErrorShellClass,
                      )}
                    >
                      <input
                        type="text"
                        value={actualBehavior}
                        onChange={(e) => {
                          setActualBehavior(e.target.value);
                          clearFieldError('actualBehavior');
                        }}
                        disabled={submitting}
                        aria-invalid={hasFieldError('actualBehavior')}
                        className={desktopSingleLineInputClass}
                        placeholder="Example: the page reloaded"
                      />
                    </div>
                    {hasFieldError('actualBehavior') ? (
                      <p className={wizardStep0FieldErrorTextClass}>This field is required</p>
                    ) : null}
                  </div>
                </>
              ) : null}

              {wizardStep === 1 ? (
                <>
                  <h3
                    className={cn(
                      reportDialogBodyFont,
                      'text-[14px] font-semibold leading-[20px] tracking-[-0.2px] text-white',
                    )}
                  >
                    Additional information (optional)
                  </h3>
                  <div className="flex flex-col">
                    <WizardLabel>Device and OS</WizardLabel>
                    <div
                      className={cn(
                        reportDesktopWizardSingleLineShellClass,
                        hasFieldError('deviceAndOs') && reportDesktopWizardFieldErrorShellClass,
                      )}
                    >
                      <input
                        type="text"
                        value={deviceAndOs}
                        onChange={(e) => {
                          setDeviceAndOs(e.target.value);
                          clearFieldError('deviceAndOs');
                        }}
                        disabled={submitting}
                        aria-invalid={hasFieldError('deviceAndOs')}
                        className={desktopSingleLineInputClass}
                        placeholder="Example: MacBook Pro, macOS 14"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <WizardLabel>Browser / app version</WizardLabel>
                    <div
                      className={cn(
                        reportDesktopWizardSingleLineShellClass,
                        hasFieldError('browserOrAppVersion') && reportDesktopWizardFieldErrorShellClass,
                      )}
                    >
                      <input
                        type="text"
                        value={browserOrAppVersion}
                        onChange={(e) => {
                          setBrowserOrAppVersion(e.target.value);
                          clearFieldError('browserOrAppVersion');
                        }}
                        disabled={submitting}
                        aria-invalid={hasFieldError('browserOrAppVersion')}
                        className={desktopSingleLineInputClass}
                        placeholder="Example: Chrome 124"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <WizardLabel>Region</WizardLabel>
                    <div
                      className={cn(
                        reportDesktopWizardSingleLineShellClass,
                        hasFieldError('region') && reportDesktopWizardFieldErrorShellClass,
                      )}
                    >
                      <input
                        type="text"
                        value={region}
                        onChange={(e) => {
                          setRegion(e.target.value);
                          clearFieldError('region');
                        }}
                        disabled={submitting}
                        aria-invalid={hasFieldError('region')}
                        className={desktopSingleLineInputClass}
                        placeholder="City or country"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <WizardLabel>Is VPN or proxy used?</WizardLabel>
                    <BugBountyVpnProxySelect
                      value={usesVpnOrProxy}
                      onChange={(v) => {
                        setUsesVpnOrProxy(v);
                        clearFieldError('usesVpnOrProxy');
                      }}
                      disabled={submitting}
                      invalid={hasFieldError('usesVpnOrProxy')}
                    />
                  </div>
                  <div className="flex flex-col">
                    <WizardLabel>When did this happen</WizardLabel>
                    <div
                      className={cn(
                        reportDesktopWizardSingleLineShellClass,
                        hasFieldError('occurredAtLocal') && reportDesktopWizardFieldErrorShellClass,
                      )}
                    >
                      <input
                        type="text"
                        value={occurredAtLocal}
                        onChange={(e) => {
                          setOccurredAtLocal(e.target.value);
                          clearFieldError('occurredAtLocal');
                        }}
                        disabled={submitting}
                        aria-invalid={hasFieldError('occurredAtLocal')}
                        className={desktopSingleLineInputClass}
                        placeholder="Example: one hour ago or May 12 at 17:30"
                      />
                    </div>
                  </div>
                </>
              ) : null}

              {wizardStep === 2 ? (
                <>
                  <div className="flex w-full flex-col gap-1.5">
                    <h3 className={cn(wizardStep2TitleClass)}>Optional</h3>
                    <p className={cn(wizardStep2SubtitleClass)}>
                      Add attachments (screenshots / video)
                    </p>
                  </div>
                  {fileInput}
                  {renderAttachmentList()}
                  <button
                    type="button"
                    disabled={submitting || attachments.length >= MAX_BUG_BOUNTY_FILES}
                    onClick={pickFiles}
                    className={cn(
                      reportDialogBodyFont,
                      'flex min-h-[52px] w-full min-w-0 items-stretch gap-3 rounded-[var(--Radius-radius-2,2px)] bg-[#2B2B2B] px-3 py-2.5 text-left font-normal leading-5 tracking-[-0.2px] text-white transition-opacity hover:opacity-95 disabled:pointer-events-none disabled:opacity-[var(--Opacity-stateDisabled,0.35)] [font-size:var(--Font-Size-14,14px)]',
                    )}
                  >
                    <span
                      className="flex size-11 shrink-0 items-center justify-center self-center rounded-[var(--Radius-radius-2,2px)] bg-[#3D3D3D]"
                      aria-hidden
                    >
                      <Paperclip className="size-4 text-white opacity-90" />
                    </span>
                    <span className="flex min-h-11 min-w-0 flex-1 items-center">
                      Attach image or video ({attachments.length}/{MAX_BUG_BOUNTY_FILES})
                    </span>
                  </button>
                </>
              ) : null}

              <div className="mt-1 flex w-full shrink-0 flex-col gap-2">
                {wizardStep < 2 ? (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={goWizardNext}
                    className={cn(
                      reportDialogBodyFont,
                      'flex h-12 min-h-12 w-full items-center justify-center gap-2 rounded-[var(--Radius-radius-2,2px)] border-0 bb-btn-gradient px-4 py-0 text-[14px] font-normal leading-5 tracking-[-0.2px] text-[var(--bb-btn-text)]',
                      '[backdrop-filter:blur(12px)] [-webkit-backdrop-filter:blur(12px)]',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]',
                      'disabled:pointer-events-none disabled:opacity-50',
                    )}
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleSubmit()}
                    className={cn(
                      reportDialogBodyFont,
                      'flex h-12 min-h-12 w-full items-center justify-center gap-2 rounded-[var(--Radius-radius-2,2px)] border-0 bb-btn-gradient px-4 py-0 font-normal leading-5 tracking-[-0.2px] text-[var(--bb-btn-text)]',
                      '[backdrop-filter:blur(12px)] [-webkit-backdrop-filter:blur(12px)]',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bb-ring-focus)]',
                      'disabled:pointer-events-none disabled:opacity-50',
                      '[font-size:var(--Font-Size-14,14px)]',
                    )}
                  >
                    <ArrowRight
                      className="size-5 shrink-0 opacity-[var(--Opacity-stateDefault,1)]"
                      strokeWidth={2}
                      aria-hidden
                    />
                    <span style={{ opacity: 'var(--Opacity-stateDefault, 1)' }}>
                      {submitting ? 'Submitting…' : 'Submit bug'}
                    </span>
                  </button>
                )}
                {wizardStep === 0 ? (
                  <DialogClose asChild>
                    <button
                      type="button"
                      disabled={submitting}
                      className={cn(
                        reportDialogBodyFont,
                        'flex h-12 min-h-12 w-full items-center justify-center gap-2 rounded-[var(--Radius-radius-2,2px)] border-0 bg-white px-4 py-0 text-[14px] font-normal leading-5 tracking-[-0.2px] text-black transition-opacity hover:opacity-95',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40',
                        'disabled:pointer-events-none disabled:opacity-50',
                      )}
                    >
                      Close
                    </button>
                  </DialogClose>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={goWizardBack}
                    className={cn(
                      reportDialogBodyFont,
                      'flex h-12 min-h-12 w-full items-center justify-center gap-2 rounded-[var(--Radius-radius-2,2px)] border-0 bg-white px-4 py-0 text-[14px] font-semibold leading-5 tracking-[-0.2px] text-black transition-opacity hover:opacity-95',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40',
                      'disabled:pointer-events-none disabled:opacity-50',
                    )}
                  >
                    Back
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
