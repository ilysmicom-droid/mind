import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  storage,
  SESSION_STORAGE_KEYS,
  type ChallengeProgress,
} from "../utils/storage";

export type SessionUser = {
  email: string;
  nickname?: string;
};

type SessionContextValue = {
  ready: boolean;
  user: SessionUser | null;
  isVIP: boolean;
  isParticipant: boolean;
  challengeProgress: ChallengeProgress;
  login: (input: { email: string; password: string }) => Promise<void>;
  register: (input: { email: string; password: string; nickname?: string }) => Promise<void>;
  logout: () => Promise<void>;
  setVIP: (value: boolean) => Promise<void>;
  setParticipant: (value: boolean) => Promise<void>;
  setChallengeProgress: (p: ChallengeProgress) => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

function parseUser(raw: string | null): SessionUser | null {
  if (!raw || raw.trim() === "") return null;
  try {
    const o = JSON.parse(raw) as SessionUser;
    if (o && typeof o.email === "string" && o.email.length > 0) return o;
    return null;
  } catch {
    return null;
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isVIP, setIsVIPState] = useState(false);
  const [isParticipant, setIsParticipantState] = useState(false);
  const [challengeProgress, setChallengeProgressState] = useState<ChallengeProgress>({
    currentDay: 1,
    lastCheckInDay: 0,
  });

  const hydrate = useCallback(async () => {
    const [rawUser, rawVip, rawPart, progress] = await Promise.all([
      storage.getItem(SESSION_STORAGE_KEYS.USER_JSON),
      storage.getItem(SESSION_STORAGE_KEYS.IS_VIP),
      storage.getItem(SESSION_STORAGE_KEYS.IS_PARTICIPANT),
      storage.getChallengeProgress(),
    ]);
    setUser(parseUser(rawUser));
    setIsVIPState(rawVip === "true");
    setIsParticipantState(rawPart === "true");
    setChallengeProgressState(progress);
    setReady(true);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void hydrate();
    }, 0);
    return () => clearTimeout(t);
  }, [hydrate]);

  const persistUser = useCallback(async (u: SessionUser | null) => {
    if (u) {
      await storage.setItem(SESSION_STORAGE_KEYS.USER_JSON, JSON.stringify(u));
    } else {
      await storage.setItem(SESSION_STORAGE_KEYS.USER_JSON, "");
    }
  }, []);

  const resetAfterAuth = useCallback(async (u: SessionUser) => {
    await persistUser(u);
    await storage.setItem(SESSION_STORAGE_KEYS.IS_VIP, "false");
    await storage.setItem(SESSION_STORAGE_KEYS.IS_PARTICIPANT, "false");
    await storage.resetProgressForNewSession();
    setUser(u);
    setIsVIPState(false);
    setIsParticipantState(false);
    setChallengeProgressState({ currentDay: 1, lastCheckInDay: 0 });
  }, [persistUser]);

  const login = useCallback(
    async ({ email, password }: { email: string; password: string }) => {
      const e = email.trim();
      if (!e || !password.trim()) {
        throw new Error("AUTH_EMPTY_FIELDS");
      }
      await resetAfterAuth({ email: e });
    },
    [resetAfterAuth],
  );

  const register = useCallback(
    async ({ email, password, nickname }: { email: string; password: string; nickname?: string }) => {
      const e = email.trim();
      if (!e || !password.trim()) {
        throw new Error("AUTH_EMPTY_FIELDS");
      }
      const nick = nickname?.trim();
      await resetAfterAuth({ email: e, ...(nick ? { nickname: nick } : {}) });
    },
    [resetAfterAuth],
  );

  const logout = useCallback(async () => {
    await storage.clearSessionStorageAndProgress();
    setUser(null);
    setIsVIPState(false);
    setIsParticipantState(false);
    setChallengeProgressState({ currentDay: 1, lastCheckInDay: 0 });
  }, []);

  const setVIP = useCallback(async (value: boolean) => {
    await storage.setItem(SESSION_STORAGE_KEYS.IS_VIP, value ? "true" : "false");
    setIsVIPState(value);
  }, []);

  const setParticipant = useCallback(async (value: boolean) => {
    await storage.setItem(SESSION_STORAGE_KEYS.IS_PARTICIPANT, value ? "true" : "false");
    setIsParticipantState(value);
  }, []);

  const setChallengeProgress = useCallback(async (p: ChallengeProgress) => {
    await storage.setChallengeProgress(p);
    setChallengeProgressState(p);
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({
      ready,
      user,
      isVIP,
      isParticipant,
      challengeProgress,
      login,
      register,
      logout,
      setVIP,
      setParticipant,
      setChallengeProgress,
    }),
    [
      ready,
      user,
      isVIP,
      isParticipant,
      challengeProgress,
      login,
      register,
      logout,
      setVIP,
      setParticipant,
      setChallengeProgress,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession must be used within SessionProvider");
  }
  return ctx;
}
