import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AppLocale } from "./strings";
import { homeStrings, profileStrings, statsStrings, tabStrings } from "./strings";
import { storage, STORAGE_KEYS } from "../utils/storage";

type LocaleValue = {
  locale: AppLocale;
  setLocale: (l: AppLocale) => void;
  toggleLocale: () => void;
  tab: (typeof tabStrings)[AppLocale];
  home: (typeof homeStrings)[AppLocale];
  stats: (typeof statsStrings)[AppLocale];
  profile: (typeof profileStrings)[AppLocale];
};

const LocaleContext = createContext<LocaleValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>("en");

  useEffect(() => {
    const t = setTimeout(() => {
      void (async () => {
        const raw = await storage.getItem(STORAGE_KEYS.APP_LOCALE);
        if (raw === "en" || raw === "zh") {
          setLocaleState(raw);
        }
      })();
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const setLocale = useCallback((l: AppLocale) => {
    setLocaleState(l);
    void storage.setItem(STORAGE_KEYS.APP_LOCALE, l);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const next: AppLocale = prev === "en" ? "zh" : "en";
      void storage.setItem(STORAGE_KEYS.APP_LOCALE, next);
      return next;
    });
  }, []);

  const value = useMemo<LocaleValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      tab: tabStrings[locale],
      home: homeStrings[locale],
      stats: statsStrings[locale],
      profile: profileStrings[locale],
    }),
    [locale, setLocale, toggleLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within LocaleProvider");
  }
  return ctx;
}
