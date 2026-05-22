import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLocale } from "../i18n/LocaleContext";
import { extraScreensStrings } from "../i18n/strings";
import { storage, STORAGE_KEYS } from "../utils/storage";

type NotificationsInboxValue = {
  ready: boolean;
  /** Demo inbox: count of rows not yet marked read. */
  unreadCount: number;
  totalCount: number;
  isItemRead: (index: number) => boolean;
  markItemRead: (index: number) => void;
  markAllRead: () => void;
};

const NotificationsInboxContext = createContext<NotificationsInboxValue | null>(null);

function parseReadIndices(raw: string | null): number[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is number => typeof x === "number" && Number.isInteger(x) && x >= 0);
  } catch {
    return [];
  }
}

export function NotificationsInboxProvider({ children }: { children: ReactNode }) {
  const { locale } = useLocale();
  const totalCount = extraScreensStrings[locale].notifications.items.length;
  const [readIndices, setReadIndices] = useState<Set<number>>(new Set());
  const [ready, setReady] = useState(false);

  const persist = useCallback(async (next: Set<number>) => {
    const sorted = [...next].sort((a, b) => a - b);
    await storage.setItem(STORAGE_KEYS.NOTIFICATIONS_READ_INDICES, JSON.stringify(sorted));
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const raw = await storage.getItem(STORAGE_KEYS.NOTIFICATIONS_READ_INDICES);
      if (cancelled) return;
      const arr = parseReadIndices(raw).filter((i) => i < totalCount);
      setReadIndices(new Set(arr));
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [totalCount]);

  const effectiveReadCount = useMemo(() => {
    let n = 0;
    readIndices.forEach((i) => {
      if (i >= 0 && i < totalCount) n += 1;
    });
    return n;
  }, [readIndices, totalCount]);

  const unreadCount = ready ? Math.max(0, totalCount - effectiveReadCount) : 0;

  const isItemRead = useCallback(
    (index: number) => index >= 0 && index < totalCount && readIndices.has(index),
    [readIndices, totalCount],
  );

  const markItemRead = useCallback(
    (index: number) => {
      if (index < 0 || index >= totalCount) return;
      setReadIndices((prev) => {
        if (prev.has(index)) return prev;
        const next = new Set(prev);
        next.add(index);
        void persist(next);
        return next;
      });
    },
    [persist, totalCount],
  );

  const markAllRead = useCallback(() => {
    const next = new Set<number>();
    for (let i = 0; i < totalCount; i += 1) next.add(i);
    setReadIndices(next);
    void persist(next);
  }, [persist, totalCount]);

  const value = useMemo<NotificationsInboxValue>(
    () => ({
      ready,
      unreadCount,
      totalCount,
      isItemRead,
      markItemRead,
      markAllRead,
    }),
    [ready, unreadCount, totalCount, isItemRead, markItemRead, markAllRead],
  );

  return (
    <NotificationsInboxContext.Provider value={value}>{children}</NotificationsInboxContext.Provider>
  );
}

export function useNotificationsInbox() {
  const ctx = useContext(NotificationsInboxContext);
  if (!ctx) {
    throw new Error("useNotificationsInbox must be used within NotificationsInboxProvider");
  }
  return ctx;
}
