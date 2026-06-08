'use client';

import { cn } from '@/shared/lib/utils';
import { useAppStore } from '@/shared/store/app-store';
import type { BugBountyCabinetTab } from './bug-bounty-welcome-desktop-header';

type Props = {
  cabinetTab: BugBountyCabinetTab;
  onChange: (tab: BugBountyCabinetTab) => void;
  /** Hide при полноэкранных моyesлках кабиnoа */
  hidden?: boolean;
};

const TABS: { id: BugBountyCabinetTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'rating', label: 'Rating' },
  { id: 'rules', label: 'Rules' },
];

/** Иконки of Figma (node 706:10952): dot-icon/regular/home, earth, page-text — файлы at public. */
const ICON: Record<BugBountyCabinetTab, { active: string; inactive: string }> = {
  home: {
    active: '/assets/icons/dot-icon/regular/bb-cabinet-tab-home-active.svg',
    inactive: '/assets/icons/dot-icon/regular/bb-cabinet-tab-home-inactive.svg',
  },
  rating: {
    active: '/assets/icons/dot-icon/regular/bb-cabinet-tab-earth-active.svg',
    inactive: '/assets/icons/dot-icon/regular/bb-cabinet-tab-earth-inactive.svg',
  },
  rules: {
    active: '/assets/icons/dot-icon/Frame 73612.svg',
    inactive: '/assets/icons/dot-icon/Frame 73612.svg',
  },
};

/** Подгонка atизуального размера под общий силуэт at таб-баре. */
const TAB_ICON_PX: Record<BugBountyCabinetTab, number> = {
  home: 28,
  rating: 28,
  rules: 48,
};

/**
 * Нижний таббар кабиnoа багбаунти (мобилка), макет Figma node 618:116074.
 * Три раздела — те же, что `cabinetTab` на десктопе: глаatная / рейтинг / праatила.
 */
export function BugBountyCabinetMobileTabBar({ cabinetTab, onChange, hidden }: Props) {
  const { isScheduleModalOpen, showQRScanner, isChatInputFocused } = useAppStore();
  if (hidden || isScheduleModalOpen || showQRScanner || isChatInputFocused) {
    return null;
  }

  return (
    <nav
      className="bottom-navigation z-50 flex w-full justify-center px-3 md:hidden"
      aria-label="Bug bounty sections"
    >
      <div className="flex h-[69px] w-full max-w-[353px] flex-col overflow-hidden rounded-[2px] bg-[#232323] px-3">
        <div className="mt-[2px] flex h-[57px] min-h-0 w-full items-center justify-between">
          {TABS.map((t) => {
            const active = cabinetTab === t.id;
            const src = active ? ICON[t.id].active : ICON[t.id].inactive;
            const iconPx = TAB_ICON_PX[t.id];
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChange(t.id)}
                className="flex h-[57px] min-h-0 w-[50px] shrink-0 flex-col items-center justify-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25"
              >
                <span className="mb-[-5px] flex h-[50px] w-full shrink-0 items-center justify-center">
                  <img
                    src={src}
                    alt=""
                    width={iconPx}
                    height={iconPx}
                    className="block max-h-[50px] max-w-[50px] object-contain"
                    decoding="async"
                  />
                </span>
                <span
                  className={cn(
                    'whitespace-nowrap text-center font-[family-name:var(--font-inter)] text-[8px] font-semibold uppercase leading-[12px] tracking-[-0.2px]',
                    active ? 'text-[#F8F8F8]' : 'text-[rgba(248,248,248,0.56)]',
                  )}
                >
                  {t.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
