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
  email?: string;
  nickname?: string;
  deviceId: string;
  isGuest: boolean;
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
  bindEmail: (input: { email: string; password: string; nickname?: string }) => Promise<void>;
  setVIP: (value: boolean) => Promise<void>;
  setParticipant: (value: boolean) => Promise<void>;
  setChallengeProgress: (p: ChallengeProgress) => Promise<void>;
  /** 开发用：清空本地会话、进度并生成全新设备账号（连点版本号触发） */
  devFactoryReset: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

function generateDeviceId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let id = "";
  for (let i = 0; i < 6; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return `DEV-${id}`;
}

function parseUser(raw: string | null): SessionUser | null {
  if (!raw || raw.trim() === "") return null;
  try {
    const o = JSON.parse(raw) as SessionUser;
    if (o && typeof o.deviceId === "string" && o.deviceId.length > 0) return o;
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
    checkIns: [],
    makeUpCards: 0,
    iconPurchasedMakeUpCards: 0,
  });

  const hydrate = useCallback(async () => {
    const [rawUser, rawVip, rawPart, progress] = await Promise.all([
      storage.getItem(SESSION_STORAGE_KEYS.USER_JSON),
      storage.getItem(SESSION_STORAGE_KEYS.IS_VIP),
      storage.getItem(SESSION_STORAGE_KEYS.IS_PARTICIPANT),
      storage.getChallengeProgress(),
    ]);
    const parsedUser = parseUser(rawUser);

    if (parsedUser) {
      setUser(parsedUser);
    } else {
      // Auto-create device guest account
      const deviceId = generateDeviceId();
      const guestUser: SessionUser = {
        deviceId,
        isGuest: true,
      };
      await storage.setItem(SESSION_STORAGE_KEYS.USER_JSON, JSON.stringify(guestUser));
      setUser(guestUser);
    }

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

  const persistUser = useCallback(async (u: SessionUser) => {
    await storage.setItem(SESSION_STORAGE_KEYS.USER_JSON, JSON.stringify(u));
  }, []);

  const resetAfterAuth = useCallback(async (u: SessionUser) => {
    await persistUser(u);
    await storage.setItem(SESSION_STORAGE_KEYS.IS_VIP, "false");
    await storage.setItem(SESSION_STORAGE_KEYS.IS_PARTICIPANT, "false");
    await storage.resetProgressForNewSession();
    setUser(u);
    setIsVIPState(false);
    setIsParticipantState(false);
    setChallengeProgressState({
      currentDay: 1,
      lastCheckInDay: 0,
      checkIns: [],
      makeUpCards: 0,
      iconPurchasedMakeUpCards: 0,
    });
  }, [persistUser]);

  const login = useCallback(
    async ({ email, password }: { email: string; password: string }) => {
      const e = email.trim();
      if (!e || !password.trim()) {
        throw new Error("AUTH_EMPTY_FIELDS");
      }
      const current = user;
      await resetAfterAuth({
        email: e,
        deviceId: current?.deviceId ?? generateDeviceId(),
        isGuest: false,
      });
    },
    [resetAfterAuth, user],
  );

  const register = useCallback(
    async ({ email, password, nickname }: { email: string; password: string; nickname?: string }) => {
      const e = email.trim();
      if (!e || !password.trim()) {
        throw new Error("AUTH_EMPTY_FIELDS");
      }
      const current = user;
      const nick = nickname?.trim();
      await resetAfterAuth({
        email: e,
        ...(nick ? { nickname: nick } : {}),
        deviceId: current?.deviceId ?? generateDeviceId(),
        isGuest: false,
      });
    },
    [resetAfterAuth, user],
  );

  const bindEmail = useCallback(
    async ({ email, password, nickname }: { email: string; password: string; nickname?: string }) => {
      const e = email.trim();
      if (!e || !password.trim()) {
        throw new Error("AUTH_EMPTY_FIELDS");
      }
      const current = user;
      if (!current) throw new Error("No current user");
      const nick = nickname?.trim();
      const boundUser: SessionUser = {
        deviceId: current.deviceId,
        email: e,
        ...(nick ? { nickname: nick } : {}),
        isGuest: false,
      };
      await persistUser(boundUser);
      setUser(boundUser);
    },
    [user, persistUser],
  );

  const logout = useCallback(async () => {
    const current = user;
    if (!current) return;
    if (current.isGuest) {
      // Guest account: just regenerate a new device ID (clear progress, keep a fresh guest)
      const deviceId = generateDeviceId();
      const newGuest: SessionUser = { deviceId, isGuest: true };
      await persistUser(newGuest);
      await storage.resetProgressForNewSession();
      setUser(newGuest);
    } else {
      // Email account: convert back to guest on this device
      const deviceId = current.deviceId;
      const newGuest: SessionUser = { deviceId, isGuest: true };
      await persistUser(newGuest);
      await storage.resetProgressForNewSession();
      setUser(newGuest);
    }
    setIsVIPState(false);
    setIsParticipantState(false);
    setChallengeProgressState({
      currentDay: 1,
      lastCheckInDay: 0,
      checkIns: [],
      makeUpCards: 0,
      iconPurchasedMakeUpCards: 0,
    });
  }, [user, persistUser]);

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

  const devFactoryReset = useCallback(async () => {
    await storage.clearSessionStorageAndProgress();
    const deviceId = generateDeviceId();
    const guestUser: SessionUser = { deviceId, isGuest: true };
    await persistUser(guestUser);
    setUser(guestUser);
    setIsVIPState(false);
    setIsParticipantState(false);
    setChallengeProgressState({
      currentDay: 1,
      lastCheckInDay: 0,
      checkIns: [],
      makeUpCards: 0,
      iconPurchasedMakeUpCards: 0,
    });
  }, [persistUser]);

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
      bindEmail,
      setVIP,
      setParticipant,
      setChallengeProgress,
      devFactoryReset,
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
      bindEmail,
      setVIP,
      setParticipant,
      setChallengeProgress,
      devFactoryReset,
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
