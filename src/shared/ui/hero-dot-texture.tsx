import React from 'react';
import { cn } from '@/shared/lib/utils';

/** Точечная текстура героя (Figma node 117:7518): шаг 18.6px, точка ~1px. */
const heroDotPatternStyle: React.CSSProperties = {
  backgroundImage:
    'radial-gradient(circle, rgba(255,255,255,0.16) 0.9px, transparent 1.4px)',
  backgroundSize: '18.6px 18.6px',
  backgroundPosition: '0 0',
};

const heroDotFadeMaskStyle: React.CSSProperties = {
  WebkitMaskImage:
    'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.55) 35%, rgba(0,0,0,0) 62%)',
  maskImage:
    'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.55) 35%, rgba(0,0,0,0) 62%)',
};

/**
 * Текстура точек для геройской секции (`/collab/home`, competition, diary и т.д.)
 * или через `HeroDotTextureFill` на весь родительский контейнер (модалки).
 *
 * CSS `radial-gradient` на всех вьюпортах: прежний `/assets/webinar/hero-gradient.svg`
 * в репозитории отсутствовал (404 → иконка битой картинки на моб. багбаунти).
 */
export const HeroDotTexture: React.FC<{ className?: string; mobileOnly?: boolean }> = ({
  className,
  mobileOnly = false,
}) => {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-x-0 top-0 z-0 h-[560px] w-full',
        mobileOnly ? 'block md:hidden' : 'block',
        className,
      )}
      style={{ ...heroDotPatternStyle, ...heroDotFadeMaskStyle }}
    />
  );
};

export type HeroDotTextureFillProps = {
  className?: string;
  /** Равномерная сетка на всю площадь без вертикального затухания (чёрные панели кабинета и т.д.). */
  uniform?: boolean;
};

/**
 * Та же точечная текстура, что на героях (`HeroDotTexture`), на весь родительский
 * контейнер — например карточка модалки с `position: relative` и скруглением.
 */
export const HeroDotTextureFill: React.FC<HeroDotTextureFillProps> = ({
  className,
  uniform = false,
}) => {
  const fillStyle: React.CSSProperties = {
    ...heroDotPatternStyle,
    ...(uniform ? {} : heroDotFadeMaskStyle),
  };

  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]',
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={fillStyle}
      />
    </div>
  );
};
