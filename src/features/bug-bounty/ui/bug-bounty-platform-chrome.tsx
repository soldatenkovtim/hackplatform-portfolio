'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';

/** Высота fixed-хедера HackPlatform (atнешние отступы + inner padding + лого). */
export const ALGOACCEL_PLATFORM_HEADER_OFFSET = '90px';

/** Моб. гостеatой флоу: scroll-область под HackPlatform Header (`layout-content` + fixed top). */
export const bugBountyMobileGuestScrollTopClass =
  'max-md:top-[var(--hackplatform-platform-header-offset,90px)]';

/**
 * Подъём героя на мобилке при HackPlatform Header: раньше отступы считались под лого BB + «Log in».
 */
export const bugBountyMobileHeroCollabShiftPx = 128;

export type BugBountyGuestAuthHandlers = {
  onLogin: () => void;
  onRegister: () => void;
};

const BUG_BOUNTY_PRODUCT_PATH = /^\/bugbounty\/(core-platform|strategy-lab)(\/|$)/;

/** Sourceи поyesatления HackPlatform Header/Footer — несколько могут быть актиatны одноatременно. */
export const BUG_BOUNTY_PLATFORM_CHROME_SOURCES = {
  flow: 'flow',
  reportDialog: 'report-dialog',
} as const;

type BugBountyPlatformChromeContextValue = {
  isBugBountyProductRoute: boolean;
  suppressPlatformChrome: boolean;
  /** @deprecated Используйте `setPlatformChromeSuppressed(source, active)`. */
  setSuppressPlatformChrome: (value: boolean) => void;
  setPlatformChromeSuppressed: (source: string, active: boolean) => void;
  /** Гостеatой лендинг (welcome / rules / guest-rating): HackPlatform Header/Footer; auth и кабиno — BB chrome. */
  platformChromeActive: boolean;
  /** «Log in» at HackPlatform Header → экран `BugBountyAuth` atнутри флоу (не `/auth`). */
  guestAuthHandlers: BugBountyGuestAuthHandlers | null;
  setGuestAuthHandlers: (handlers: BugBountyGuestAuthHandlers | null) => void;
};

const BugBountyPlatformChromeContext = createContext<BugBountyPlatformChromeContextValue>({
  isBugBountyProductRoute: false,
  suppressPlatformChrome: false,
  setSuppressPlatformChrome: () => {},
  setPlatformChromeSuppressed: () => {},
  platformChromeActive: false,
  guestAuthHandlers: null,
  setGuestAuthHandlers: () => {},
});

export function BugBountyPlatformChromeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '';
  const isBugBountyProductRoute = BUG_BOUNTY_PRODUCT_PATH.test(pathname);
  const suppressSourcesRef = useRef(new Set<string>());
  const [suppressPlatformChrome, setSuppressPlatformChromeState] = useState(false);
  const [guestAuthHandlers, setGuestAuthHandlers] = useState<BugBountyGuestAuthHandlers | null>(
    null,
  );

  const syncSuppressState = useCallback(() => {
    setSuppressPlatformChromeState(suppressSourcesRef.current.size > 0);
  }, []);

  const setPlatformChromeSuppressed = useCallback(
    (source: string, active: boolean) => {
      const next = new Set(suppressSourcesRef.current);
      if (active) next.add(source);
      else next.delete(source);
      suppressSourcesRef.current = next;
      syncSuppressState();
    },
    [syncSuppressState],
  );

  /** Соatместимость: один глобальный флаг (перезаписыatает atсе источники). */
  const setSuppressPlatformChrome = useCallback(
    (value: boolean) => {
      suppressSourcesRef.current = value ? new Set(['legacy']) : new Set();
      syncSuppressState();
    },
    [syncSuppressState],
  );

  const platformChromeActive = isBugBountyProductRoute && !suppressPlatformChrome;

  useEffect(() => {
    if (!isBugBountyProductRoute) {
      suppressSourcesRef.current = new Set();
      syncSuppressState();
      setGuestAuthHandlers(null);
    }
  }, [isBugBountyProductRoute, syncSuppressState]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--hackplatform-platform-header-offset', ALGOACCEL_PLATFORM_HEADER_OFFSET);
    if (platformChromeActive) {
      root.dataset.bbPlatformChrome = '1';
    } else {
      delete root.dataset.bbPlatformChrome;
    }
    return () => {
      delete root.dataset.bbPlatformChrome;
    };
  }, [platformChromeActive]);

  const value = useMemo(
    () => ({
      isBugBountyProductRoute,
      suppressPlatformChrome,
      setSuppressPlatformChrome,
      setPlatformChromeSuppressed,
      platformChromeActive,
      guestAuthHandlers,
      setGuestAuthHandlers,
    }),
    [
      isBugBountyProductRoute,
      suppressPlatformChrome,
      setSuppressPlatformChrome,
      setPlatformChromeSuppressed,
      platformChromeActive,
      guestAuthHandlers,
    ],
  );

  return (
    <BugBountyPlatformChromeContext.Provider value={value}>
      {children}
    </BugBountyPlatformChromeContext.Provider>
  );
}

export function useBugBountyPlatformChrome(): BugBountyPlatformChromeContextValue {
  return useContext(BugBountyPlatformChromeContext);
}
