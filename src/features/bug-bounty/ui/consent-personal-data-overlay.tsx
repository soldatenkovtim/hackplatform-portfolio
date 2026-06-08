'use client';

import { ChevronLeft } from 'lucide-react';
import { PLATFORM_GRADIENT_BTN } from './bug-bounty-brand-scope';
import { ConsentPersonalDataBody } from './consent-personal-data-body';

const glowBackground = PLATFORM_GRADIENT_BTN;

type Props = {
  onClose: () => void;
};

export function ConsentPersonalDataOverlay({ onClose }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black text-white"
      style={{ WebkitOverflowScrolling: 'touch', overscrollBehavior: 'none' }}
    >
      <div className="relative min-h-full">
        <div
          className="pointer-events-none absolute right-[105px] top-[-66px] z-0 h-[260px] w-[375px] rounded-[375px] opacity-[0.16] blur-[50px]"
          style={{ background: glowBackground }}
          aria-hidden
        />

        <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col pb-[calc(3rem+env(safe-area-inset-bottom,0px))] md:pb-20">
          <div className="px-5 pt-10 md:px-8 md:pt-16 lg:px-12">
            <button
              type="button"
              onClick={onClose}
              className="flex size-11 items-center justify-center rounded-xl bg-white/[0.08] text-white/80 active:scale-95 active:bg-white/[0.15] transition-all hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25"
              style={{ touchAction: 'manipulation' }}
              aria-label="Back"
            >
              <ChevronLeft className="size-5" strokeWidth={2.5} />
            </button>
          </div>

          <h1 className="mt-6 px-5 font-[family-name:var(--font-inter-tight)] text-[30px] font-normal leading-[1.1] tracking-[-0.6px] md:px-8 md:text-4xl md:leading-[1.15] md:tracking-[-0.8px] lg:px-12">
            Personal data processing consent
          </h1>

          <div className="mt-8 px-5 md:px-8 lg:px-12">
            <div className="max-w-[353px] text-[16px] leading-normal text-white/[0.85] md:max-w-none md:text-[17px] md:leading-relaxed">
              <ConsentPersonalDataBody variant="dark" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
