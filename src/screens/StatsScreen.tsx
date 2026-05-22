import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Dimensions,
  Animated,
  Easing,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import {
  Check,
  Flame,
  Zap,
  Star,
  Heart,
  Moon,
  Sun,
  TrendingUp,
  TrendingDown,
  Battery,
  AlertCircle,
  Droplets,
  Brain,
  Wind,
  Eye,
  Activity,
} from "lucide-react-native";
import type { MainTabParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { gradients } from "../theme/tokens";
import { useLocale } from "../i18n/LocaleContext";
import { useSession } from "../context/SessionContext";
import { storage, STORAGE_KEYS } from "../utils/storage";
import type { AppLocale } from "../i18n/strings";
import { statsStrings } from "../i18n/strings";

type StatsT = (typeof statsStrings)[AppLocale];

const { width: SCREEN_W } = Dimensions.get("window");

/** 睡眠页强调色 — 与首页暖橙 / 金黄呼应 */
const sleepBed = colors.accentDark;
const sleepWake = colors.gold;
const NOW = new Date();
const TODAY_STR = `${NOW.getFullYear()}-${String(NOW.getMonth() + 1).padStart(2, "0")}-${String(NOW.getDate()).padStart(2, "0")}`;

const toDateStr = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function formatClockLabel(t: string, locale: AppLocale): string {
  const [h, m] = t.split(":").map(Number);
  if (locale === "zh") {
    const period = h < 12 ? "上午" : h < 18 ? "下午" : "晚上";
    const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${period}${displayH}:${String(m).padStart(2, "0")}`;
  }
  const displayH = h % 12 === 0 ? 12 : h % 12;
  const suffix = h < 12 ? "AM" : "PM";
  return `${displayH}:${String(m).padStart(2, "0")} ${suffix}`;
}

// ── Sparkle star decorations ──────────────────────────────────────────────────
function SparkleStar({ size, top, left, right, bottom, delay = 0 }: {
  size: number;
  top?: number;
  left?: number;
  right?: number;
  bottom?: number;
  delay?: number;
}) {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = () => {
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(scale, { toValue: 1, duration: 400, easing: Easing.out(Easing.back(2)), useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        ]),
        Animated.timing(scale, { toValue: 0.4, duration: 400, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 300, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 500, easing: Easing.out(Easing.back(1.5)), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 0, duration: 300, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start(loop);
    };
    loop();
    return () => scale.setValue(0);
  }, []);

  return (
    <Animated.View
      style={[
        sparkleStyles.star,
        {
          width: size,
          height: size,
          top,
          left,
          right,
          bottom,
          transform: [{ scale }],
          opacity,
        },
      ]}
    >
      <Star color={colors.goldLight} size={size} fill={colors.gold} />
    </Animated.View>
  );
}

const sparkleStyles = StyleSheet.create({
  star: { position: "absolute" },
});

// ── Sleep tracker ─────────────────────────────────────────────────────────────

type SleepRecord = {
  bedTime: string;
  wakeTime: string;
  duration: number;
};

const SLEEP_TIMES_WITH_HALF = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2);
  const m = i % 2 === 0 ? "00" : "30";
  return `${String(h).padStart(2, "0")}:${m}`;
});

function snapToHalfHour(t: string): string {
  const parts = t.split(":").map(Number);
  if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return "22:00";
  const [h, m] = parts;
  const total = ((h % 24) * 60 + m + 24 * 60) % (24 * 60);
  const snapped = Math.round(total / 30) * 30;
  const norm = snapped % (24 * 60);
  const nh = Math.floor(norm / 60);
  const nm = norm % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

function calcDuration(bedTime: string, wakeTime: string): number {
  const [bh, bm] = bedTime.split(":").map(Number);
  const [wh, wm] = wakeTime.split(":").map(Number);
  let mins = (wh * 60 + wm) - (bh * 60 + bm);
  if (mins < 0) mins += 24 * 60;
  return Math.round((mins / 60) * 10) / 10;
}

// Wheel Picker Component
function WheelPicker({
  data,
  selectedValue,
  onValueChange,
  accentColor,
  locale,
}: {
  data: string[];
  selectedValue: string;
  onValueChange: (v: string) => void;
  accentColor: string;
  locale: AppLocale;
}) {
  const scrollRef = useRef<ScrollView>(null);
  const itemHeight = 44;

  useEffect(() => {
    const index = data.indexOf(selectedValue);
    if (index === -1 || !scrollRef.current) return;
    scrollRef.current.scrollTo({ y: index * itemHeight, animated: false });
  }, []);

  const applyOffsetY = (y: number) => {
    const index = Math.round(y / itemHeight);
    const clampedIndex = Math.max(0, Math.min(data.length - 1, index));
    onValueChange(data[clampedIndex]);
  };

  return (
    <View style={wheelStyles.container}>
      <View style={wheelStyles.selector} />
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={itemHeight}
        decelerationRate="fast"
        onMomentumScrollEnd={(e: NativeSyntheticEvent<NativeScrollEvent>) => applyOffsetY(e.nativeEvent.contentOffset.y)}
        onScrollEndDrag={(e: NativeSyntheticEvent<NativeScrollEvent>) => applyOffsetY(e.nativeEvent.contentOffset.y)}
        contentContainerStyle={{ paddingVertical: 2 * itemHeight }}
        scrollEventThrottle={16}
        overScrollMode="never"
        nestedScrollEnabled
      >
        {data.map((item, index) => (
          <Pressable
            key={item}
            style={wheelStyles.item}
            onPress={() => {
              scrollRef.current?.scrollTo({ y: index * itemHeight, animated: true });
              onValueChange(item);
            }}
          >
            <Text
              style={[
                wheelStyles.itemText,
                item === selectedValue && { color: accentColor, fontWeight: "800" },
              ]}
            >
              {formatClockLabel(item, locale)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const wheelStyles = StyleSheet.create({
  container: {
    height: 220,
    overflow: "hidden",
    position: "relative",
  },
  selector: {
    position: "absolute",
    top: "50%",
    left: 0,
    right: 0,
    height: 44,
    marginTop: -22,
    backgroundColor: "rgba(255, 140, 0, 0.1)",
    borderRadius: 12,
    zIndex: -1,
  },
  item: {
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  itemText: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.mutedForeground,
  },
});

// Time Picker Modal
function TimePickerModal({
  visible,
  title,
  value,
  onChange,
  onClose,
  accentColor,
  locale,
  cancelLabel,
  confirmLabel,
}: {
  visible: boolean;
  title: string;
  value: string;
  onChange: (v: string) => void;
  onClose: () => void;
  accentColor: string;
  locale: AppLocale;
  cancelLabel: string;
  confirmLabel: string;
}) {
  const [draft, setDraft] = useState(snapToHalfHour(value));

  useEffect(() => {
    if (visible) setDraft(snapToHalfHour(value));
  }, [visible, value]);

  const handleConfirm = () => {
    onChange(snapToHalfHour(draft));
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={tpModalStyles.root}>
        <Pressable style={tpModalStyles.backdrop} onPress={onClose} />
        <View style={tpModalStyles.sheet}>
          <View style={tpModalStyles.handle} />
          <Text style={tpModalStyles.title}>{title}</Text>
          <View style={tpModalStyles.wheelWrap}>
            <WheelPicker
              data={SLEEP_TIMES_WITH_HALF}
              selectedValue={draft}
              onValueChange={setDraft}
              accentColor={accentColor}
              locale={locale}
            />
          </View>
          <View style={tpModalStyles.actions}>
            <Pressable style={tpModalStyles.cancelBtn} onPress={onClose}>
              <Text style={tpModalStyles.cancelText}>{cancelLabel}</Text>
            </Pressable>
            <Pressable style={[tpModalStyles.confirmBtn, { backgroundColor: accentColor }]} onPress={handleConfirm}>
              <Text style={tpModalStyles.confirmText}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const tpModalStyles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.4)" },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 32,
  },
  handle: {
    width: 36, height: 4, backgroundColor: "#E0E0E0", borderRadius: 2,
    alignSelf: "center", marginTop: 10, marginBottom: 12,
  },
  title: {
    fontSize: 15, fontWeight: "800", color: colors.foreground,
    textAlign: "center", marginBottom: 10,
  },
  wheelWrap: { paddingHorizontal: 20 },
  actions: {
    flexDirection: "row", gap: 12, paddingHorizontal: 20,
    marginTop: 4, paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "rgba(0,0,0,0.08)",
  },
  cancelBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 14,
    backgroundColor: colors.surfaceMuted, alignItems: "center", justifyContent: "center",
  },
  cancelText: { fontSize: 16, fontWeight: "700", color: colors.foreground },
  confirmBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  confirmText: { fontSize: 16, fontWeight: "800", color: "#fff" },
});

// ── Weekly bar chart ─────────────────────────────────────────────────────────

function WeeklySleepChart({
  sleepRecords,
  weekDays,
  avgLabel,
  chartTitle,
  trendGoodLabel,
  trendNeedsWorkLabel,
}: {
  sleepRecords: Record<string, SleepRecord>;
  weekDays: readonly string[];
  avgLabel: string;
  chartTitle: string;
  trendGoodLabel: string;
  trendNeedsWorkLabel: string;
}) {
  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(NOW);
      d.setDate(d.getDate() - (6 - i));
      return toDateStr(d);
    });
  }, []);

  const maxDur = 10;

  const bars = days.map((dateStr: string) => {
    const rec = sleepRecords[dateStr];
    const dur = rec?.duration ?? 0;
    const isToday = dateStr === TODAY_STR;
    const color =
      dur >= 7.5 ? colors.msSuccess :
      dur >= 6 ? colors.gold :
      dur >= 4 ? colors.luckyOrange :
      dur > 0 ? colors.luckyRed :
      "rgba(0,0,0,0.08)";
    return { dateStr, dur, isToday, color };
  });

  const avgDur = useMemo(() => {
    const valid = bars.filter((b: { dur: number }) => b.dur > 0);
    if (valid.length === 0) return 0;
    return valid.reduce((a: number, b: { dur: number }) => a + b.dur, 0) / valid.length;
  }, [bars]);

  const barW = (SCREEN_W - 40 - 60) / 7;

  return (
    <View style={chartStyles.root}>
      <View style={chartStyles.header}>
        <View>
          <Text style={chartStyles.title}>{chartTitle}</Text>
          <Text style={chartStyles.avgLabel}>{avgLabel.replace("{h}", avgDur.toFixed(1))}</Text>
        </View>
        {avgDur >= 7 ? (
          <View style={chartStyles.trendBadgeGood}>
            <TrendingUp color="#fff" size={12} />
            <Text style={chartStyles.trendText}>{trendGoodLabel}</Text>
          </View>
        ) : (
          <View style={chartStyles.trendBadgeWarn}>
            <TrendingDown color="#fff" size={12} />
            <Text style={chartStyles.trendText}>{trendNeedsWorkLabel}</Text>
          </View>
        )}
      </View>

      {/* Bar chart */}
      <View style={chartStyles.barsRow}>
        {bars.map((bar, i) => {
          const barH = bar.dur > 0 ? (bar.dur / maxDur) * 120 : 0;
          return (
            <View key={bar.dateStr} style={chartStyles.barCol}>
              {/* Hour label */}
              {bar.dur > 0 && (
                <Text style={chartStyles.hourLabel}>{bar.dur.toFixed(1)}h</Text>
              )}
              {/* Bar */}
              <View style={chartStyles.barTrack}>
                <View
                  style={[
                    chartStyles.bar,
                    {
                      height: Math.max(barH, 4),
                      backgroundColor: bar.color,
                      borderRadius: bar.dur >= 7.5 ? 6 : bar.dur > 0 ? 4 : 2,
                    },
                  ]}
                />
              </View>
              {/* Day label */}
              <Text style={[chartStyles.dayLabel, bar.isToday && chartStyles.dayLabelToday]}>
                {weekDays[i]}
              </Text>
              {/* Today dot */}
              {bar.isToday && <View style={chartStyles.todayDot} />}
            </View>
          );
        })}
      </View>

      {/* Legend */}
      <View style={chartStyles.legend}>
        <View style={chartStyles.legendItem}>
          <View style={[chartStyles.legendDot, { backgroundColor: colors.msSuccess }]} />
          <Text style={chartStyles.legendText}>7.5h+</Text>
        </View>
        <View style={chartStyles.legendItem}>
          <View style={[chartStyles.legendDot, { backgroundColor: colors.gold }]} />
          <Text style={chartStyles.legendText}>6-7.5h</Text>
        </View>
        <View style={chartStyles.legendItem}>
          <View style={[chartStyles.legendDot, { backgroundColor: colors.luckyOrange }]} />
          <Text style={chartStyles.legendText}>4-6h</Text>
        </View>
        <View style={chartStyles.legendItem}>
          <View style={[chartStyles.legendDot, { backgroundColor: colors.luckyRed }]} />
          <Text style={chartStyles.legendText}>{"<4h"}</Text>
        </View>
      </View>
    </View>
  );
}

const chartStyles = StyleSheet.create({
  root: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.goldLight,
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  title: { fontSize: 16, fontWeight: "800", color: colors.foreground },
  avgLabel: { fontSize: 12, fontWeight: "600", color: colors.mutedForeground, marginTop: 2 },
  trendBadgeGood: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: colors.msSuccess, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
  },
  trendBadgeWarn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: colors.luckyOrange, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
  },
  trendText: { color: "#fff", fontSize: 11, fontWeight: "800" },
  barsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 150,
    marginBottom: 8,
  },
  barCol: { alignItems: "center", flex: 1 },
  hourLabel: { fontSize: 10, fontWeight: "700", color: colors.mutedForeground, marginBottom: 4 },
  barTrack: {
    height: 120,
    justifyContent: "flex-end",
    width: 28,
  },
  bar: { width: "100%", minHeight: 4 },
  dayLabel: { fontSize: 11, fontWeight: "700", color: colors.mutedForeground, marginTop: 4 },
  dayLabelToday: { color: colors.accentDark, fontWeight: "900" },
  todayDot: {
    width: 5, height: 5, borderRadius: 3,
    backgroundColor: colors.accentDark, marginTop: 2,
  },
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(0,0,0,0.06)",
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 10, fontWeight: "600", color: colors.mutedForeground },
});

// ── Sleep quality score card ─────────────────────────────────────────────────

function SleepScoreCard({
  sleepRecords,
  qualityTitle,
  avgLabel,
  t,
}: {
  sleepRecords: Record<string, SleepRecord>;
  qualityTitle: string;
  avgLabel: string;
  t: StatsT;
}) {
  const allSleep = useMemo(() => Object.values(sleepRecords), [sleepRecords]);
  const avgDur = allSleep.length ? allSleep.reduce((a, b) => a + b.duration, 0) / allSleep.length : 0;

  const score = useMemo(() => {
    if (avgDur >= 8) return { num: 95, label: "Excellent", color: colors.msSuccess, grade: "A+" };
    if (avgDur >= 7) return { num: 85, label: "Great", color: "#4CAF50", grade: "A" };
    if (avgDur >= 6) return { num: 72, label: "Good", color: colors.gold, grade: "B" };
    if (avgDur >= 5) return { num: 58, label: "Fair", color: colors.luckyOrange, grade: "C" };
    if (avgDur >= 4) return { num: 40, label: "Poor", color: colors.luckyRed, grade: "D" };
    return { num: 20, label: "Critical", color: "#B71C1C", grade: "F" };
  }, [avgDur]);

  const metrics = [
    { icon: <Moon color={sleepBed} size={14} />, label: t.metricAvgDuration, value: `${avgDur.toFixed(1)}h`, good: avgDur >= 7 },
    { icon: <Activity color={colors.luckyRed} size={14} />, label: t.metricWeekRecords, value: t.metricDaysCount.replace("{n}", String(allSleep.length)), good: allSleep.length >= 5 },
    { icon: <Battery color={colors.msSuccess} size={14} />, label: t.metricRecommended, value: "7-9h", good: true },
  ];

  return (
    <View style={scoreStyles.root}>
      <View style={scoreStyles.header}>
        <View style={[scoreStyles.headerIconWrap, { backgroundColor: score.color + "18" }]}>
          <Moon color={score.color} size={18} />
        </View>
        <Text style={scoreStyles.title}>{qualityTitle}</Text>
      </View>

      <View style={scoreStyles.scoreRow}>
        <View style={[scoreStyles.scoreCircle, { borderColor: score.color }]}>
          <Text style={[scoreStyles.scoreNum, { color: score.color }]}>{score.num}</Text>
          <Text style={[scoreStyles.scoreGrade, { color: score.color }]}>{score.grade}</Text>
        </View>
        <View style={scoreStyles.scoreMeta}>
          <Text style={[scoreStyles.scoreLabel, { color: score.color }]}>{score.label}</Text>
          <Text style={scoreStyles.avgText}>{avgLabel.replace("{h}", avgDur.toFixed(1))}</Text>
        </View>
      </View>

      <View style={scoreStyles.metricsRow}>
        {metrics.map((m, i) => (
          <View key={i} style={scoreStyles.metricItem}>
            {m.icon}
            <Text style={scoreStyles.metricLabel}>{m.label}</Text>
            <Text style={scoreStyles.metricValue}>{m.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const scoreStyles = StyleSheet.create({
  root: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.goldLight,
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
    gap: 14,
  },
  header: { flexDirection: "row", alignItems: "center", gap: 10 },
  headerIconWrap: {
    width: 36, height: 36, borderRadius: 11,
    alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 16, fontWeight: "800", color: colors.foreground },
  scoreRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  scoreCircle: {
    width: 80, height: 80, borderRadius: 40,
    borderWidth: 4, alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.03)",
  },
  scoreNum: { fontSize: 32, fontWeight: "900", lineHeight: 36 },
  scoreGrade: { fontSize: 14, fontWeight: "800", marginTop: -2 },
  scoreMeta: { flex: 1 },
  scoreLabel: { fontSize: 20, fontWeight: "900" },
  avgText: { fontSize: 12, fontWeight: "600", color: colors.mutedForeground, marginTop: 4 },
  metricsRow: {
    flexDirection: "row",
    backgroundColor: colors.surfaceMuted,
    borderRadius: 14,
    padding: 12,
    gap: 0,
  },
  metricItem: {
    flex: 1, alignItems: "center", gap: 4,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: "rgba(0,0,0,0.08)",
  },
  metricLabel: { fontSize: 10, fontWeight: "600", color: colors.mutedForeground, marginTop: 2 },
  metricValue: { fontSize: 14, fontWeight: "800", color: colors.foreground },
});

// ── Today's sleep input ───────────────────────────────────────────────────────

function TodaySleepCard({
  record,
  onChange,
  locale,
  t,
}: {
  record: SleepRecord | null;
  onChange: (r: SleepRecord) => void;
  locale: AppLocale;
  t: StatsT;
}) {
  const bedTime = record?.bedTime ?? "23:00";
  const wakeTime = record?.wakeTime ?? "07:00";
  const duration = record?.duration ?? calcDuration(bedTime, wakeTime);
  const [bedPickerOpen, setBedPickerOpen] = useState(false);
  const [wakePickerOpen, setWakePickerOpen] = useState(false);

  const setBed = (v: string) => {
    const dur = calcDuration(v, wakeTime);
    onChange({ bedTime: v, wakeTime, duration: dur });
  };
  const setWake = (v: string) => {
    const dur = calcDuration(bedTime, v);
    onChange({ bedTime, wakeTime: v, duration: dur });
  };

  const durColor =
    duration >= 7.5 ? colors.msSuccess :
    duration >= 6 ? colors.gold :
    duration >= 5 ? colors.luckyOrange :
    colors.luckyRed;

  const durLabel =
    duration >= 7.5 ? t.durationAmazing :
    duration >= 6 ? t.durationGood :
    duration >= 5 ? t.durationOk :
    t.durationLow;

  return (
    <View style={todayStyles.root}>
      <View style={todayStyles.header}>
        <View style={[todayStyles.headerIconWrap, { backgroundColor: sleepWake + "22" }]}>
          <Sun color={sleepWake} size={18} />
        </View>
        <Text style={todayStyles.title}>{t.todaySleepTitle}</Text>
        <View style={[todayStyles.durBadge, { backgroundColor: durColor + "18", borderColor: durColor }]}>
          <Text style={[todayStyles.durBadgeText, { color: durColor }]}>{durLabel}</Text>
        </View>
      </View>

      <View style={todayStyles.row}>
        {/* Bed time */}
        <Pressable style={todayStyles.timeBlock} onPress={() => setBedPickerOpen(true)}>
          <View style={[todayStyles.timeIconWrap, { backgroundColor: sleepBed + "18" }]}>
            <Moon color={sleepBed} size={16} />
          </View>
          <Text style={todayStyles.timeLabel}>{t.sleepBedLabel}</Text>
          <Text style={[todayStyles.timeValue, { color: sleepBed }]}>{formatClockLabel(bedTime, locale)}</Text>
        </Pressable>

        <View style={todayStyles.arrow}>
          <Wind color={colors.mutedForeground} size={16} />
        </View>

        {/* Wake time */}
        <Pressable style={todayStyles.timeBlock} onPress={() => setWakePickerOpen(true)}>
          <View style={[todayStyles.timeIconWrap, { backgroundColor: colors.gold + "18" }]}>
            <Sun color={colors.gold} size={16} />
          </View>
          <Text style={todayStyles.timeLabel}>{t.sleepWakeLabel}</Text>
          <Text style={[todayStyles.timeValue, { color: colors.gold }]}>{formatClockLabel(wakeTime, locale)}</Text>
        </Pressable>
      </View>

      {/* Duration display */}
      <View style={todayStyles.durRow}>
        <Battery color={durColor} size={18} />
        <Text style={[todayStyles.durNum, { color: durColor }]}>{duration.toFixed(1)}</Text>
        <Text style={todayStyles.durUnit}>{t.sleepHours}</Text>
        {duration < 6 && (
          <View style={todayStyles.warnRow}>
            <AlertCircle color={colors.luckyRed} size={14} />
            <Text style={todayStyles.warnText}>{t.sleepWarnRange}</Text>
          </View>
        )}
      </View>

      <TimePickerModal
        visible={bedPickerOpen}
        title={t.sleepBedLabel}
        value={bedTime}
        onChange={setBed}
        onClose={() => setBedPickerOpen(false)}
        accentColor={sleepBed}
        locale={locale}
        cancelLabel={t.pickerCancel}
        confirmLabel={t.pickerConfirm}
      />
      <TimePickerModal
        visible={wakePickerOpen}
        title={t.sleepWakeLabel}
        value={wakeTime}
        onChange={setWake}
        onClose={() => setWakePickerOpen(false)}
        accentColor={colors.gold}
        locale={locale}
        cancelLabel={t.pickerCancel}
        confirmLabel={t.pickerConfirm}
      />
    </View>
  );
}

const todayStyles = StyleSheet.create({
  root: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.goldLight,
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
    gap: 14,
  },
  header: { flexDirection: "row", alignItems: "center", gap: 10 },
  headerIconWrap: {
    width: 36, height: 36, borderRadius: 11,
    alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 16, fontWeight: "800", color: colors.foreground, flex: 1 },
  durBadge: {
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
    borderWidth: 1.5,
  },
  durBadgeText: { fontSize: 11, fontWeight: "800" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  timeBlock: {
    flex: 1, backgroundColor: colors.surfaceMuted,
    borderRadius: 14, padding: 12, alignItems: "center", gap: 4,
  },
  timeIconWrap: {
    width: 32, height: 32, borderRadius: 9,
    alignItems: "center", justifyContent: "center",
  },
  timeLabel: { fontSize: 10, fontWeight: "600", color: colors.mutedForeground },
  timeValue: { fontSize: 16, fontWeight: "800" },
  arrow: { paddingHorizontal: 4 },
  durRow: {
    flexDirection: "row", alignItems: "center", gap: 6,
    backgroundColor: colors.surfaceMuted, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  durNum: { fontSize: 28, fontWeight: "900" },
  durUnit: { fontSize: 13, fontWeight: "600", color: colors.mutedForeground, flex: 1 },
  warnRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  warnText: { fontSize: 11, fontWeight: "600", color: colors.luckyRed },
});

// ── Sleep tips ───────────────────────────────────────────────────────────────

const SLEEP_TIPS_ZH = [
  { icon: <Moon color={sleepBed} size={16} />, text: "固定作息时间，每天同一时间入睡和起床" },
  { icon: <Brain color={colors.msDanger} size={16} />, text: "睡前冥想10分钟，有效提升睡眠深度" },
  { icon: <Eye color={colors.luckyOrange} size={16} />, text: "睡前30分钟远离手机屏幕，蓝光影响入睡" },
  { icon: <Droplets color={colors.goldDark} size={16} />, text: "保持卧室温度在18-22°C，最适合睡眠" },
  { icon: <Wind color={colors.primary} size={16} />, text: "腹式呼吸4-7-8法则：吸气4秒，屏息7秒，呼气8秒" },
  { icon: <Activity color={colors.gold} size={16} />, text: "白天适量运动，但避免睡前2小时剧烈运动" },
];

const SLEEP_TIPS_EN = [
  { icon: <Moon color={sleepBed} size={16} />, text: "Keep a consistent sleep schedule daily" },
  { icon: <Brain color={colors.msDanger} size={16} />, text: "10-min meditation before bed deepens rest" },
  { icon: <Eye color={colors.luckyOrange} size={16} />, text: "Avoid screens 30 min before sleep" },
  { icon: <Droplets color={colors.goldDark} size={16} />, text: "Keep bedroom temp between 18-22°C" },
  { icon: <Wind color={colors.primary} size={16} />, text: "4-7-8 breathing: inhale 4s, hold 7s, exhale 8s" },
  { icon: <Activity color={colors.gold} size={16} />, text: "Exercise regularly, but not within 2h of bed" },
];

function SleepTipsCard({ tipsTitle, isZh }: { tipsTitle: string; isZh: boolean }) {
  const tips = isZh ? SLEEP_TIPS_ZH : SLEEP_TIPS_EN;

  return (
    <View style={tipsStyles.root}>
      <View style={tipsStyles.header}>
        <View style={[tipsStyles.headerIconWrap, { backgroundColor: colors.gold + "22" }]}>
          <Star color={colors.goldDark} size={16} fill={colors.goldLight} />
        </View>
        <Text style={tipsStyles.title}>{tipsTitle}</Text>
      </View>
      <View style={tipsStyles.list}>
        {tips.map((tip, i) => (
          <View key={i} style={tipsStyles.tipRow}>
            <View style={tipsStyles.tipIcon}>{tip.icon}</View>
            <Text style={tipsStyles.tipText}>{tip.text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const tipsStyles = StyleSheet.create({
  root: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.goldLight,
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
    gap: 12,
  },
  header: { flexDirection: "row", alignItems: "center", gap: 10 },
  headerIconWrap: {
    width: 36, height: 36, borderRadius: 11,
    alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 16, fontWeight: "800", color: colors.foreground },
  list: { gap: 10 },
  tipRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  tipIcon: {
    width: 32, height: 32, borderRadius: 9,
    backgroundColor: colors.accentLight,
    alignItems: "center", justifyContent: "center",
    flexShrink: 0,
  },
  tipText: {
    flex: 1, fontSize: 13, fontWeight: "600",
    color: colors.foreground, lineHeight: 20,
  },
});

// ── Main screen ───────────────────────────────────────────────────────────────

function buildMockSleepRecords(): Record<string, SleepRecord> {
  const records: Record<string, SleepRecord> = {};
  const configs = [
    { bed: "23:00", wake: "06:30", dur: 7.5 },
    { bed: "00:00", wake: "06:30", dur: 6.5 },
    { bed: "22:30", wake: "06:00", dur: 7.5 },
    { bed: "01:00", wake: "06:00", dur: 5 },
    { bed: "23:30", wake: "07:00", dur: 7.5 },
    { bed: "22:00", wake: "06:30", dur: 8.5 },
    { bed: "00:30", wake: "06:30", dur: 6 },
  ];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(NOW);
    d.setDate(d.getDate() - i);
    const cfg = configs[6 - i];
    records[toDateStr(d)] = { bedTime: cfg.bed, wakeTime: cfg.wake, duration: cfg.dur };
  }
  return records;
}

export default function StatsScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const { locale, stats: t } = useLocale();
  const { user, ready: sessionReady } = useSession();
  const isZh = locale === "zh"; // sleep tips list only

  const [sleepRecords, setSleepRecords] = useState<Record<string, SleepRecord>>({});
  const [loaded, setLoaded] = useState(false);

  const todaySleepRecord = sleepRecords[TODAY_STR] ?? null;

  useEffect(() => {
    if (!sessionReady) return;
    setLoaded(false);

    const load = async () => {
      const savedSleep = await storage.getSleepRecords();
      const signedIn = user !== null;
      let initSleep: Record<string, SleepRecord>;

      if (signedIn) {
        initSleep = Object.keys(savedSleep).length > 0 ? savedSleep : {};
      } else {
        initSleep = Object.keys(savedSleep).length > 0 ? savedSleep : buildMockSleepRecords();
      }

      if (!signedIn && Object.keys(savedSleep).length === 0) {
        await storage.setItem(STORAGE_KEYS.SLEEP_RECORDS, JSON.stringify(initSleep));
      }

      setSleepRecords(initSleep);
      setLoaded(true);
    };

    void load();
  }, [sessionReady, user?.email]);

  const handleSleepChange = useCallback(
    async (record: SleepRecord) => {
      const updated = { ...sleepRecords, [TODAY_STR]: record };
      setSleepRecords(updated);
      await storage.setSleepRecord(TODAY_STR, record);
    },
    [sleepRecords]
  );

  if (!loaded) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient colors={[...gradients.calm]} style={{ flex: 1 }} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={bgStyles.decorBg} />

      {/* Decorative stars */}
      <SparkleStar size={16} top={80} left={20} delay={0} />
      <SparkleStar size={12} top={160} right={30} delay={400} />
      <SparkleStar size={18} top={300} left={10} delay={800} />
      <SparkleStar size={10} top={450} right={50} delay={300} />
      <SparkleStar size={14} top={600} left={40} delay={600} />

      <ScrollView
        contentContainerStyle={scrollStyles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── HERO SECTION ── */}
        <LinearGradient
          colors={[...gradients.calmDeep]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={heroStyles.gradient}
        >
          <View style={heroStyles.decorCircle1} />
          <View style={heroStyles.decorCircle2} />

          <View style={heroStyles.headerRow}>
            <View style={heroStyles.appTag}>
              <Moon color={colors.accentDark} size={12} />
              <Text style={heroStyles.appTagText}>{isZh ? "睡眠助手" : "Sleep Care"}</Text>
            </View>
          </View>

          <View style={heroStyles.sleepHero}>
            <View style={heroStyles.sleepIconWrap}>
              <Moon color={colors.accentDark} size={32} fill={colors.goldLight} />
            </View>
            <Text style={heroStyles.sleepTitle}>{t.sleepHeroTitle}</Text>
            <Text style={heroStyles.sleepSub}>{t.sleepHeroSub}</Text>
          </View>
        </LinearGradient>

        {/* ── BODY ── */}
        <View style={bodyStyles.body}>
          {/* Today's sleep input */}
          <View style={bodyStyles.sectionLabel}>
            <View style={[bodyStyles.sectionDot, { backgroundColor: sleepBed }]} />
            <Text style={bodyStyles.sectionLabelText}>{t.sectionLogToday}</Text>
          </View>
          <TodaySleepCard
            record={todaySleepRecord}
            onChange={handleSleepChange}
            locale={locale}
            t={t}
          />

          {/* Weekly chart */}
          <View style={[bodyStyles.sectionLabel, { marginTop: 20 }]}>
            <View style={[bodyStyles.sectionDot, { backgroundColor: colors.gold }]} />
            <Text style={bodyStyles.sectionLabelText}>{t.sectionWeeklyTrend}</Text>
          </View>
          <WeeklySleepChart
            sleepRecords={sleepRecords}
            weekDays={t.dayShort}
            avgLabel={t.avgSleep}
            chartTitle={t.weeklySleepTitle}
            trendGoodLabel={t.trendGood}
            trendNeedsWorkLabel={t.trendNeedsWork}
          />

          {/* Sleep quality score */}
          <View style={[bodyStyles.sectionLabel, { marginTop: 20 }]}>
            <View style={[bodyStyles.sectionDot, { backgroundColor: colors.primary }]} />
            <Text style={bodyStyles.sectionLabelText}>{t.sectionSleepScore}</Text>
          </View>
          <SleepScoreCard
            sleepRecords={sleepRecords}
            qualityTitle={t.qualityScoreTitle}
            avgLabel={t.avgSleep}
            t={t}
          />

          {/* Sleep tips */}
          <View style={[bodyStyles.sectionLabel, { marginTop: 20 }]}>
            <View style={[bodyStyles.sectionDot, { backgroundColor: colors.luckyOrange }]} />
            <Text style={bodyStyles.sectionLabelText}>{t.sectionSleepTips}</Text>
          </View>
          <SleepTipsCard tipsTitle={t.tipsCardTitle} isZh={isZh} />
        </View>
      </ScrollView>
    </View>
  );
}

const bgStyles = StyleSheet.create({
  decorBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background,
    zIndex: -1,
  },
});

const scrollStyles = StyleSheet.create({
  content: { paddingBottom: 100 },
});

const heroStyles = StyleSheet.create({
  gradient: {
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: "hidden",
    paddingTop: 52,
    paddingBottom: 32,
    borderBottomWidth: 2,
    borderBottomColor: colors.goldLight,
  },
  decorCircle1: {
    position: "absolute",
    top: -80, right: -80,
    width: 240, height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(255, 255, 255, 0.35)",
  },
  decorCircle2: {
    position: "absolute",
    bottom: -60, left: -60,
    width: 200, height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255, 201, 66, 0.2)",
  },
  headerRow: {
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  appTag: {
    flexDirection: "row", alignItems: "center", gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.75)",
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.goldLight,
  },
  appTagText: { color: colors.accentDark, fontSize: 12, fontWeight: "800" },
  sleepHero: {
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 8,
  },
  sleepIconWrap: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    alignItems: "center", justifyContent: "center",
    borderWidth: 2, borderColor: colors.gold,
    marginBottom: 4,
    shadowColor: colors.goldDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  sleepTitle: {
    fontSize: 28, fontWeight: "900",
    color: colors.foreground,
  },
  sleepSub: {
    fontSize: 13, fontWeight: "600",
    color: colors.mutedForeground,
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: 16,
  },
});

const bodyStyles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 24 },
  sectionLabel: {
    flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12,
  },
  sectionDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: colors.accentDark,
  },
  sectionLabelText: {
    fontSize: 15, fontWeight: "800", color: colors.foreground,
  },
});
