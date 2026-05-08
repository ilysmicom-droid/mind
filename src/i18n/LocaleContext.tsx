import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AppLocale } from "./strings";
import { profileStrings, statsStrings, tabStrings } from "./strings";

type LocaleValue = {
  locale: AppLocale;
  setLocale: (l: AppLocale) => void;
  toggleLocale: () => void;
  tab: (typeof tabStrings)[AppLocale];
  stats: (typeof statsStrings)[AppLocale];
  profile: (typeof profileStrings)[AppLocale];
};

const LocaleContext = createContext<LocaleValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<AppLocale>("en");

  const toggleLocale = useCallback(() => {
    setLocale((prev) => (prev === "en" ? "zh" : "en"));
  }, []);

  const value = useMemo<LocaleValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      tab: tabStrings[locale],
      stats: statsStrings[locale],
      profile: profileStrings[locale],
    }),
    [locale, toggleLocale],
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
