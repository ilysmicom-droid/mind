/**
 * Storage utility with JS-only fallback for Expo compatibility.
 * Uses AsyncStorage when available, falls back to in-memory storage.
 */

export const STORAGE_KEYS = {
  FIRST_OPEN_TIME: "first_open_time",
  CHECKINS: "checkins",
  SLEEP_RECORDS: "sleep_records",
  CHALLENGE_PROGRESS: "challenge_progress",
  APP_LOCALE: "app_locale",
  /** JSON number[]: demo notification rows marked read (by index). */
  NOTIFICATIONS_READ_INDICES: "notifications_read_indices",
} as const;

/** Keys read/written by SessionContext (user blob + flags). */
export const SESSION_STORAGE_KEYS = {
  USER_JSON: "session_user",
  IS_VIP: "session_is_vip",
  IS_PARTICIPANT: "session_is_participant",
  DEVICE_ID: "session_device_id",
} as const;

export type ChallengeProgress = {
  currentDay: number;
  lastCheckInDay: number;
  checkIns: string[];
  /** Total make-up cards owned (package + icon purchases). */
  makeUpCards: number;
  /** Cards bought via the floating icon only; capped at 3 per challenge. */
  iconPurchasedMakeUpCards: number;
};

const DEFAULT_CHALLENGE_PROGRESS: ChallengeProgress = {
  currentDay: 1,
  lastCheckInDay: 0,
  checkIns: [],
  makeUpCards: 0,
  iconPurchasedMakeUpCards: 0,
};

// JS-only in-memory fallback for environments where AsyncStorage native module is unavailable
const memoryStorage: Map<string, string> = new Map();

let asyncStorageAvailable = true;

export const storage = {
  async setItem(key: string, value: string): Promise<void> {
    if (!asyncStorageAvailable) {
      memoryStorage.set(key, value);
      return;
    }
    try {
      const AsyncStorage = require("@react-native-async-storage/async-storage").default;
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      console.warn("AsyncStorage not available, using memory fallback:", error);
      asyncStorageAvailable = false;
      memoryStorage.set(key, value);
    }
  },

  async getItem(key: string): Promise<string | null> {
    if (!asyncStorageAvailable) {
      return memoryStorage.get(key) ?? null;
    }
    try {
      const AsyncStorage = require("@react-native-async-storage/async-storage").default;
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.warn("AsyncStorage not available, using memory fallback:", error);
      asyncStorageAvailable = false;
      return memoryStorage.get(key) ?? null;
    }
  },

  async setFirstOpenTime(timestamp: number): Promise<void> {
    try {
      await this.setItem(STORAGE_KEYS.FIRST_OPEN_TIME, timestamp.toString());
    } catch (error) {
      console.error("Failed to save first open time:", error);
    }
  },

  async getFirstOpenTime(): Promise<number | null> {
    try {
      const value = await this.getItem(STORAGE_KEYS.FIRST_OPEN_TIME);
      return value ? parseInt(value, 10) : null;
    } catch (error) {
      console.error("Failed to get first open time:", error);
      return null;
    }
  },

  async initFirstOpenTime(): Promise<number> {
    let firstOpenTime = await this.getFirstOpenTime();
    if (!firstOpenTime) {
      firstOpenTime = Date.now();
      await this.setFirstOpenTime(firstOpenTime);
    }
    return firstOpenTime;
  },

  async getCheckins(): Promise<string[]> {
    try {
      const raw = await this.getItem(STORAGE_KEYS.CHECKINS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  async addCheckin(dateStr: string): Promise<void> {
    const checkins = await this.getCheckins();
    if (!checkins.includes(dateStr)) {
      checkins.push(dateStr);
      checkins.sort();
      await this.setItem(STORAGE_KEYS.CHECKINS, JSON.stringify(checkins));
    }
  },

  async getSleepRecords(): Promise<Record<string, { bedTime: string; wakeTime: string; duration: number }>> {
    try {
      const raw = await this.getItem(STORAGE_KEYS.SLEEP_RECORDS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  },

  async setSleepRecord(
    dateStr: string,
    data: { bedTime: string; wakeTime: string; duration: number }
  ): Promise<void> {
    const records = await this.getSleepRecords();
    records[dateStr] = data;
    await this.setItem(STORAGE_KEYS.SLEEP_RECORDS, JSON.stringify(records));
  },

  async setCheckins(checkins: string[]): Promise<void> {
    await this.setItem(STORAGE_KEYS.CHECKINS, JSON.stringify(checkins));
  },

  async clearSleepRecords(): Promise<void> {
    await this.setItem(STORAGE_KEYS.SLEEP_RECORDS, "{}");
  },

  async getChallengeProgress(): Promise<ChallengeProgress> {
    try {
      const raw = await this.getItem(STORAGE_KEYS.CHALLENGE_PROGRESS);
      if (!raw) return { ...DEFAULT_CHALLENGE_PROGRESS };
      const parsed = JSON.parse(raw) as Partial<ChallengeProgress>;
      return {
        currentDay: typeof parsed.currentDay === "number" ? parsed.currentDay : DEFAULT_CHALLENGE_PROGRESS.currentDay,
        lastCheckInDay:
          typeof parsed.lastCheckInDay === "number"
            ? parsed.lastCheckInDay
            : DEFAULT_CHALLENGE_PROGRESS.lastCheckInDay,
        checkIns: Array.isArray(parsed.checkIns) ? parsed.checkIns : DEFAULT_CHALLENGE_PROGRESS.checkIns,
        makeUpCards: typeof parsed.makeUpCards === "number" ? parsed.makeUpCards : DEFAULT_CHALLENGE_PROGRESS.makeUpCards,
        iconPurchasedMakeUpCards:
          typeof parsed.iconPurchasedMakeUpCards === "number"
            ? parsed.iconPurchasedMakeUpCards
            : DEFAULT_CHALLENGE_PROGRESS.iconPurchasedMakeUpCards,
      };
    } catch {
      return { ...DEFAULT_CHALLENGE_PROGRESS };
    }
  },

  async setChallengeProgress(progress: ChallengeProgress): Promise<void> {
    await this.setItem(STORAGE_KEYS.CHALLENGE_PROGRESS, JSON.stringify(progress));
  },

  /** 登录/注册新会话：清空打卡与睡眠、重置限时起点与挑战天数。 */
  async resetProgressForNewSession(): Promise<void> {
    await this.setItem(STORAGE_KEYS.CHECKINS, "[]");
    await this.clearSleepRecords();
    await this.setFirstOpenTime(Date.now());
    await this.setChallengeProgress({ ...DEFAULT_CHALLENGE_PROGRESS });
  },

  /** 退出登录：清空会话键与业务进度（与计划一致）。 */
  async clearSessionStorageAndProgress(): Promise<void> {
    await this.setItem(SESSION_STORAGE_KEYS.USER_JSON, "");
    await this.setItem(SESSION_STORAGE_KEYS.IS_VIP, "false");
    await this.setItem(SESSION_STORAGE_KEYS.IS_PARTICIPANT, "false");
    await this.setItem(STORAGE_KEYS.NOTIFICATIONS_READ_INDICES, "[]");
    await this.resetProgressForNewSession();
  },
};
