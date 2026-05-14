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
  Sparkles,
  Award,
  Crown,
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

// ── Particle burst effect ────────────────────────────────────────────────────
const PARTICLE_COLORS = [
  colors.luckyRed,
  colors.gold,
  colors.luckyOrange,
  colors.luckyPink,
  colors.luckyPurple,
  "#FFD700",
  "#FF6B6B",
  "#FF4081",
];

interface Particle {
  x: Animated.Value;
  y: Animated.Value;
  scale: Animated.Value;
  opacity: Animated.Value;
  rotation: Animated.Value;
  color: string;
  size: number;
  delay: number;
}

function buildParticles(): Particle[] {
  return Array.from({ length: 28 }, (_, i) => ({
    x: new Animated.Value(0),
    y: new Animated.Value(0),
    scale: new Animated.Value(0),
    opacity: new Animated.Value(1),
    rotation: new Animated.Value(0),
    color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
    size: 6 + Math.random() * 8,
    delay: Math.random() * 120,
  }));
}

function ParticleBurst({ active, onDone }: { active: boolean; onDone: () => void }) {
  const particles = useRef<Particle[]>(buildParticles()).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (!active) return;

    particles.forEach((p) => {
      p.x.setValue(0);
      p.y.setValue(0);
      p.scale.setValue(0);
      p.opacity.setValue(1);
      p.rotation.setValue(0);
    });

    animRef.current = Animated.parallel(
      particles.map((p) =>
        Animated.parallel([
          Animated.sequence([
            Animated.delay(p.delay),
            Animated.parallel([
              Animated.timing(p.x, {
                toValue: (Math.random() - 0.5) * 300,
                duration: 700,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
              }),
              Animated.timing(p.y, {
                toValue: -(80 + Math.random() * 120),
                duration: 700,
                easing: Easing.out(Easing.quad),
                useNativeDriver: true,
              }),
              Animated.timing(p.scale, {
                toValue: 1,
                duration: 300,
                easing: Easing.out(Easing.back(2)),
                useNativeDriver: true,
              }),
              Animated.timing(p.rotation, {
                toValue: Math.random() * 720 - 360,
                duration: 700,
                useNativeDriver: true,
              }),
            ]),
          ]),
          Animated.sequence([
            Animated.delay(p.delay + 300),
            Animated.timing(p.opacity, {
              toValue: 0,
              duration: 400,
              useNativeDriver: true,
            }),
          ]),
        ])
      )
    );

    animRef.current.start(() => {
      setTimeout(onDone, 100);
    });

    return () => {
      animRef.current?.stop();
    };
  }, [active]);

  if (!active) return null;

  return (
    <View style={ParticleStyles.container} pointerEvents="none">
      {particles.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            ParticleStyles.particle,
            {
              backgroundColor: p.color,
              width: p.size,
              height: p.size,
              borderRadius: p.size / 2,
              transform: [
                { translateX: p.x },
                { translateY: p.y },
                { scale: p.scale },
                { rotate: p.rotation.interpolate({ inputRange: [-360, 360], outputRange: ["-360deg", "360deg"] }) },
              ],
              opacity: p.opacity,
            },
          ]}
        />
      ))}
    </View>
  );
}

const ParticleStyles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
  },
  particle: {
    position: "absolute",
  },
});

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
      <Sparkles color={colors.gold} size={size} />
    </Animated.View>
  );
}

const sparkleStyles = StyleSheet.create({
  star: { position: "absolute" },
});

// ── Hero big number ────────────────────────────────────────────────────────────
function HeroBigNumber({ value, label, sub }: { value: string | number; label: string; sub?: string }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.04, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={[heroStyles.bigNumWrap, { transform: [{ scale: pulseAnim }] }]}>
      <Text style={heroStyles.bigNum}>{value}</Text>
      <Text style={heroStyles.bigNumLabel}>{label}</Text>
      {sub && <Text style={heroStyles.bigNumSub}>{sub}</Text>}
    </Animated.View>
  );
}

const heroStyles = StyleSheet.create({
  bigNumWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  bigNum: {
    fontSize: 72,
    fontWeight: "900",
    color: "#fff",
    textShadowColor: "rgba(0,0,0,0.25)",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
    lineHeight: 80,
  },
  bigNumLabel: {
    fontSize: 16,
    fontWeight: "800",
    color: "rgba(255,255,255,0.95)",
    letterSpacing: 1,
    marginTop: 2,
  },
  bigNumSub: {
    fontSize: 13,
    fontWeight: "600",
    color: "rgba(255,255,255,0.75)",
    marginTop: 2,
  },
});

// ── Month mini calendar ───────────────────────────────────────────────────────

function MiniCalendar({
  checkins,
  year,
  month,
  weekDays,
  monthText,
  checkinsCountLabel,
}: {
  checkins: string[];
  year: number;
  month: number;
  weekDays: readonly string[];
  monthText: string;
  checkinsCountLabel: string;
}) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  // getDay: 0=Sun, 1=Mon, ..., 6=Sat
  // weekDays[0]=Mon, weekDays[6]=Sun
  // If month starts on Sunday (firstDay=0), 1 lands in last column (Sun) with 0 empty cells.
  // Otherwise, offset = firstDay - 1 (days before 1st in Mon-based grid).
  const startOffset = firstDay === 0 ? 0 : firstDay - 1;
  const CELL = Math.floor((SCREEN_W - 40 - 10) / 7);

  const cells = Array.from({ length: Math.ceil((startOffset + daysInMonth) / 7) * 7 }, (_, i) => {
    const d = i - startOffset + 1;
    return d >= 1 && d <= daysInMonth ? d : null;
  });

  return (
    <View style={miniCalStyles.root}>
      <View style={miniCalStyles.header}>
        <Text style={miniCalStyles.monthText}>{monthText}</Text>
        <Text style={miniCalStyles.checkCount}>{checkinsCountLabel}</Text>
      </View>
      <View style={miniCalStyles.weekRow}>
        {weekDays.map((d, i) => (
          <Text key={d + i} style={miniCalStyles.weekText}>{d}</Text>
        ))}
      </View>
      <View style={miniCalStyles.grid}>
        {cells.map((day, i) => {
          if (day === null) return <View key={`e${i}`} style={{ width: CELL, height: CELL }} />;
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const checked = checkins.includes(dateStr);
          const isToday = dateStr === TODAY_STR;
          return (
            <View key={dateStr} style={{ width: CELL, height: CELL, alignItems: "center", justifyContent: "center" }}>
              <View
                style={[
                  miniCalStyles.dayCircle,
                  checked && miniCalStyles.dayCircleChecked,
                  isToday && !checked && miniCalStyles.dayCircleToday,
                ]}
              >
                {checked ? (
                  <Check color="#fff" size={10} strokeWidth={3} />
                ) : (
                  <Text style={[miniCalStyles.dayNum, isToday && miniCalStyles.dayNumToday]}>{day}</Text>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const miniCalStyles = StyleSheet.create({
  root: {
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 20,
    padding: 14,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.4)",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  monthText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#fff",
  },
  checkCount: {
    fontSize: 11,
    fontWeight: "700",
    color: "rgba(255,255,255,0.8)",
    backgroundColor: "rgba(255,255,255,0.25)",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  weekRow: { flexDirection: "row", marginBottom: 6 },
  weekText: {
    width: Math.floor((SCREEN_W - 40 - 10) / 7),
    fontSize: 10,
    fontWeight: "700",
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
  },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  dayCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  dayCircleChecked: {
    backgroundColor: colors.gold,
    borderColor: colors.goldDark,
  },
  dayCircleToday: {
    borderColor: "#fff",
    borderWidth: 2,
  },
  dayNum: { fontSize: 11, fontWeight: "600", color: "rgba(255,255,255,0.8)" },
  dayNumToday: { color: "#fff", fontWeight: "800" },
});

// ── MEGA check-in button ─────────────────────────────────────────────────────
function MegaCheckinBtn({
  checked,
  onPress,
  streak,
  label,
  doneLabel,
  streakLineText,
  streakHintText,
}: {
  checked: boolean;
  onPress: () => void;
  streak: number;
  label: string;
  doneLabel: string;
  streakLineText: string;
  streakHintText: string;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const [burst, setBurst] = useState(false);
  const wasChecked = useRef(checked);
  const streakRef = useRef(streak);

  useEffect(() => {
    if (!wasChecked.current && checked) {
      // Just checked! Big animation
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 0.82, duration: 100, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1.15, friction: 3, tension: 150, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }),
      ]).start();
      Animated.timing(glowAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
      setBurst(true);
      streakRef.current = streak;
    }
    wasChecked.current = checked;
  }, [checked]);

  const btnScale = scaleAnim.interpolate({
    inputRange: [0.8, 1],
    outputRange: [0.8, 1],
  });

  return (
    <View style={megaStyles.container}>
      <ParticleBurst active={burst} onDone={() => setBurst(false)} />

      <Animated.View style={[megaStyles.outer, { transform: [{ scale: btnScale }] }]}>
        <LinearGradient
          colors={checked ? ["#FFD700", "#FFA500", "#FF8C00"] : ["#FF1744", "#FF5722", "#FF9800"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={megaStyles.gradient}
        >
          {/* Glow overlay */}
          <Animated.View
            style={[
              megaStyles.glow,
              {
                opacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] }),
              },
            ]}
          />

          <Pressable onPress={onPress} disabled={checked} style={megaStyles.pressable}>
            {checked ? (
              <View style={megaStyles.doneContent}>
                <View style={megaStyles.doneIconWrap}>
                  <Check color="#fff" size={36} strokeWidth={3} />
                </View>
                <Text style={megaStyles.doneLabel}>{doneLabel}</Text>
                {streak > 1 && (
                  <View style={megaStyles.streakBadge}>
                    <Flame color="#fff" size={14} />
                    <Text style={megaStyles.streakText}>{streakLineText}</Text>
                  </View>
                )}
              </View>
            ) : (
              <View style={megaStyles.readyContent}>
                <Sparkles color="rgba(255,255,255,0.95)" size={32} />
                <Text style={megaStyles.readyLabel}>{label}</Text>
                {streak > 0 && (
                  <View style={megaStyles.streakHint}>
                    <Flame color="rgba(255,255,255,0.8)" size={12} />
                    <Text style={megaStyles.streakHintText}>{streakHintText}</Text>
                  </View>
                )}
              </View>
            )}
          </Pressable>
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

const megaStyles = StyleSheet.create({
  container: { position: "relative" },
  outer: {
    borderRadius: 28,
    shadowColor: colors.luckyRed,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 8,
  },
  gradient: { borderRadius: 28, overflow: "hidden" },
  glow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#fff",
    borderRadius: 28,
  },
  pressable: { paddingVertical: 28, paddingHorizontal: 32, alignItems: "center" },
  doneContent: { alignItems: "center", gap: 8 },
  doneIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.6)",
  },
  doneLabel: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "900",
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.25)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 4,
  },
  streakText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "800",
  },
  readyContent: { alignItems: "center", gap: 8 },
  readyLabel: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "900",
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  streakHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  streakHintText: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 12,
    fontWeight: "700",
  },
});

// ── Sleep tracker ─────────────────────────────────────────────────────────────

type SleepRecord = {
  bedTime: string;  // "HH:mm"
  wakeTime: string; // "HH:mm"
  duration: number;  // hours
};

const SLEEP_TIMES = Array.from({ length: 24 }, (_, i) =>
  `${String(i).padStart(2, "0")}:00`
);
const SLEEP_TIMES_WITH_HALF = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2);
  const m = i % 2 === 0 ? "00" : "30";
  return `${String(h).padStart(2, "0")}:${m}`;
});

/** 对齐到最近 30 分钟刻度（00 / 30），用于确认与打开弹窗时的兜底 */
function snapToHalfHour(t: string): string {
  const parts = t.split(":").map(Number);
  if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return "00:00";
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

// Scrollable time picker inside a modal-style bottom sheet row
function TimePickerRow({
  label,
  value,
  onChange,
  icon,
  accentColor,
  locale,
  editLabel,
  pickerTitle,
  pickerHint,
  cancelLabel,
  confirmLabel,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  icon: React.ReactNode;
  accentColor: string;
  locale: AppLocale;
  editLabel: string;
  pickerTitle: string;
  pickerHint: string;
  cancelLabel: string;
  confirmLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [pickerSession, setPickerSession] = useState(0);

  const handleOpen = () => {
    setDraft(snapToHalfHour(value));
    setPickerSession((s) => s + 1);
    setOpen(true);
  };

  const handleConfirm = () => {
    onChange(snapToHalfHour(draft));
    setOpen(false);
  };

  const handleDismiss = () => {
    setOpen(false);
  };

  return (
    <View style={sleepStyles.pickerRow}>
      <View style={[sleepStyles.pickerIconWrap, { backgroundColor: accentColor + "18" }]}>
        {icon}
      </View>
      <View style={sleepStyles.pickerLabelCol}>
        <Text style={sleepStyles.pickerLabel}>{label}</Text>
        <Text style={[sleepStyles.pickerValue, { color: accentColor }]}>{formatClockLabel(value, locale)}</Text>
      </View>
      <Pressable style={[sleepStyles.pickerBtn, { backgroundColor: accentColor }]} onPress={handleOpen}>
        <Text style={sleepStyles.pickerBtnText}>{editLabel}</Text>
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={handleDismiss}
      >
        <View style={sleepStyles.pickerModalRoot}>
          <Pressable style={sleepStyles.pickerModalBackdrop} onPress={handleDismiss} />
          <View style={sleepStyles.pickerSheetPanel}>
            <View style={sleepStyles.pickerSheetHandle} />
            <Text style={sleepStyles.pickerSheetTitle}>{pickerTitle}</Text>
            <Text style={sleepStyles.pickerSheetHint}>{pickerHint}</Text>
            <View style={sleepStyles.wheelPickerContainer}>
              <WheelPicker
                key={pickerSession}
                data={SLEEP_TIMES_WITH_HALF}
                selectedValue={draft}
                onValueChange={setDraft}
                accentColor={accentColor}
                locale={locale}
              />
            </View>
            <View style={sleepStyles.pickerSheetActions}>
              <Pressable style={sleepStyles.pickerActionCancel} onPress={handleDismiss}>
                <Text style={sleepStyles.pickerActionCancelText}>{cancelLabel}</Text>
              </Pressable>
              <Pressable
                style={[sleepStyles.pickerActionConfirm, { backgroundColor: accentColor }]}
                onPress={handleConfirm}
              >
                <Text style={sleepStyles.pickerActionConfirmText}>{confirmLabel}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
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
  const visibleItems = 5;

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

  const handleMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    applyOffsetY(event.nativeEvent.contentOffset.y);
  };

  const handleScrollEndDrag = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    applyOffsetY(event.nativeEvent.contentOffset.y);
  };

  return (
    <View style={wheelStyles.container}>
      <View style={wheelStyles.selector} />
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={itemHeight}
        decelerationRate="fast"
        onMomentumScrollEnd={handleMomentumScrollEnd}
        onScrollEndDrag={handleScrollEndDrag}
        contentContainerStyle={{ paddingVertical: (visibleItems - 1) / 2 * itemHeight }}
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
    backgroundColor: "rgba(0,0,0,0.05)",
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

// Dynamic advice based on sleep duration
type SleepAdviceKey = "amazing" | "great" | "good" | "ok" | "low" | "tooLow";
const SLEEP_ADVICES_ZH: Record<SleepAdviceKey, string[]> = {
  amazing: [
    "睡眠超充足！大脑状态绝佳，今天冥想效果翻倍 🌟",
    "这么长的睡眠！身体充满电，专注力爆棚 💫",
    "完美休息！大脑正在最佳状态，乘胜追击 ✨",
  ],
  great: [
    "睡得很好！大脑得到充分休息，今天适合深度冥想 🌙",
    "睡眠充足！专注力在线，冥想效果会很好 💪",
    "状态很棒！继续保持，今晚冥想效果翻倍 🧘",
  ],
  good: [
    "睡眠不错！配合冥想，身心状态更平衡 ☯️",
    "睡得还行！早起做几次深呼吸，开启美好一天 🌅",
    "休息够了！今天的冥想会更有质量 🌿",
  ],
  ok: [
    "睡眠稍少，今晚早点睡，明早冥想效果更好 💤",
    "睡眠有点紧张？别忘了冥想能帮大脑恢复 🧘",
    "今天状态一般般，试试深呼吸冥想提提神 🍃",
  ],
  low: [
    "睡眠明显不足！今晚早点睡，睡前冥想帮助入睡 🌙",
    "熬夜了？别慌，冥想能快速给大脑充电 ⚡",
    "睡眠告急！今晚设个睡前冥想闹钟，助你好梦 💤",
  ],
  tooLow: [
    "睡眠严重不足！今晚必须早睡，身体比什么都重要 ⚠️",
    "熬太晚了！先补觉，冥想需要清醒的大脑 🛌",
    "睡眠透支！再忙也要休息，健康是第一位的 🚨",
  ],
};

const SLEEP_ADVICES_EN: Record<SleepAdviceKey, string[]> = {
  amazing: [
    "Sleep is amazing! Your brain is in top shape today 🌟",
    "Fully recharged! Perfect for deep meditation sessions 💫",
  ],
  great: [
    "Great sleep! Your focus is sharp today — ideal for meditation 🌙",
    "Well rested! Carry that energy into your practice 💪",
  ],
  good: [
    "Good sleep! Balance meditation with your routine ☯️",
    "Decent rest. A morning breath session sets the right tone 🌅",
  ],
  ok: [
    "A bit short on sleep. Evening meditation can help compensate 💤",
    "Not enough rest? A short mindfulness session boosts focus 🧘",
  ],
  low: [
    "Sleep deficit! Tonight — meditate before bed for better rest 🌙",
    "Stay mindful despite the late night. Your practice still helps ⚡",
  ],
  tooLow: [
    "Critical sleep deficit! Prioritize rest tonight — health first ⚠️",
    "You've pushed too hard. Sleep is non-negotiable for your practice 🛌",
  ],
};

function getSleepAdviceKey(duration: number): SleepAdviceKey {
  if (duration >= 9) return "amazing";
  if (duration >= 7.5) return "great";
  if (duration >= 6) return "good";
  if (duration >= 5) return "ok";
  if (duration >= 3) return "low";
  return "tooLow";
}

function getSleepAdvices(key: SleepAdviceKey, isZh: boolean): string[] {
  const pool = isZh ? SLEEP_ADVICES_ZH[key] : SLEEP_ADVICES_EN[key];
  return [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
}

function DurationBadge({
  duration,
  t,
}: {
  duration: number;
  t: StatsT;
}) {
  const color =
    duration >= 7.5 ? colors.msSuccess :
    duration >= 6 ? colors.gold :
    duration >= 5 ? colors.luckyOrange :
    colors.luckyRed;

  const label =
    duration >= 9 ? t.durationAmazing :
    duration >= 7.5 ? t.durationGreat :
    duration >= 6 ? t.durationGood :
    duration >= 5 ? t.durationOk :
    t.durationLow;

  const emoji =
    duration >= 9 ? "🤩" :
    duration >= 7.5 ? "😴" :
    duration >= 6 ? "🙂" :
    duration >= 5 ? "😓" :
    "😫";

  return (
    <Animated.View style={[sleepStyles.durationBadge, { backgroundColor: color + "18", borderColor: color }]}>
      <Text style={sleepStyles.durationEmoji}>{emoji}</Text>
      <Text style={[sleepStyles.durationNum, { color }]}>{duration}</Text>
      <Text style={[sleepStyles.durationUnit, { color }]}>{t.hoursSleepUnit}</Text>
      <View style={[sleepStyles.durationTag, { backgroundColor: color }]}>
        <Text style={sleepStyles.durationTagText}>{label}</Text>
      </View>
    </Animated.View>
  );
}

function SleepCard({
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
  const duration = record?.duration ?? 0;
  const hasData = record !== null;
  const isZh = locale === "zh";

  const adviceKey = hasData ? getSleepAdviceKey(duration) : "ok";
  const advices = getSleepAdvices(adviceKey, isZh);

  const setBed = (v: string) => {
    const dur = calcDuration(v, wakeTime);
    onChange({ bedTime: v, wakeTime, duration: dur });
  };
  const setWake = (v: string) => {
    const dur = calcDuration(bedTime, v);
    onChange({ bedTime, wakeTime: v, duration: dur });
  };

  const accentColor = colors.luckyPurple;

  return (
    <View style={sleepStyles.root}>
      <View style={sleepStyles.header}>
        <View style={[sleepStyles.headerIconWrap, { backgroundColor: accentColor + "18" }]}>
          <Moon color={accentColor} size={22} />
        </View>
        <View>
          <Text style={sleepStyles.title}>{t.sleepTrackerTitle}</Text>
          <Text style={sleepStyles.subtitle}>{t.sleepTrackerSub}</Text>
        </View>
      </View>

      <View style={sleepStyles.pickersRow}>
        <TimePickerRow
          label={t.sleepBedLabel}
          value={bedTime}
          onChange={setBed}
          icon={<Moon color={colors.luckyPurple} size={16} />}
          accentColor={colors.luckyPurple}
          locale={locale}
          editLabel={t.edit}
          pickerTitle={t.pickerTitle}
          pickerHint={t.pickerHint}
          cancelLabel={t.pickerCancel}
          confirmLabel={t.pickerConfirm}
        />
        <View style={sleepStyles.pickersDivider} />
        <TimePickerRow
          label={t.sleepWakeLabel}
          value={wakeTime}
          onChange={setWake}
          icon={<Zap color={colors.gold} size={16} />}
          accentColor={colors.gold}
          locale={locale}
          editLabel={t.edit}
          pickerTitle={t.pickerTitle}
          pickerHint={t.pickerHint}
          cancelLabel={t.pickerCancel}
          confirmLabel={t.pickerConfirm}
        />
      </View>

      <DurationBadge duration={duration} t={t} />

      {hasData && (
        <View style={sleepStyles.advices}>
          {advices.map((advice, i) => (
            <View key={i} style={sleepStyles.adviceRow}>
              <Text style={sleepStyles.adviceBullet}>💡</Text>
              <Text style={sleepStyles.adviceText}>{advice}</Text>
            </View>
          ))}
        </View>
      )}

      {!hasData && (
        <View style={sleepStyles.emptyHint}>
          <Text style={sleepStyles.emptyHintText}>{t.sleepEmptyHint}</Text>
        </View>
      )}
    </View>
  );
}

const sleepStyles = StyleSheet.create({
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
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 16, fontWeight: "800", color: colors.foreground },
  subtitle: { fontSize: 11, fontWeight: "600", color: colors.mutedForeground, marginTop: 2 },

  pickersRow: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  pickersDivider: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.06)",
    marginHorizontal: -4,
  },
  pickerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    position: "relative",
  },
  pickerIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  pickerLabelCol: { flex: 1 },
  pickerLabel: { fontSize: 12, fontWeight: "600", color: colors.mutedForeground },
  pickerValue: { fontSize: 15, fontWeight: "800", marginTop: 2 },
  pickerBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  pickerBtnText: { color: "#fff", fontSize: 12, fontWeight: "700" },

  pickerModalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },
  pickerModalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  pickerSheetPanel: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 32,
  },
  pickerSheetHandle: {
    width: 36,
    height: 4,
    backgroundColor: "#E0E0E0",
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 12,
  },
  pickerSheetTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.foreground,
    textAlign: "center",
    marginBottom: 6,
  },
  pickerSheetHint: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.mutedForeground,
    textAlign: "center",
    marginBottom: 10,
    paddingHorizontal: 16,
  },
  pickerSheetActions: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    marginTop: 4,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(0,0,0,0.08)",
  },
  pickerActionCancel: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  pickerActionCancelText: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.foreground,
  },
  pickerActionConfirm: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  pickerActionConfirmText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#fff",
  },
  pickerScroll: { paddingHorizontal: 14, gap: 8, flexDirection: "row", paddingBottom: 8 },
  pickerChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  pickerChipText: { fontSize: 13, fontWeight: "700", color: colors.foreground },

  wheelPickerContainer: {
    paddingHorizontal: 20,
  },

  durationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 14,
    borderWidth: 2,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  durationEmoji: { fontSize: 20 },
  durationNum: { fontSize: 32, fontWeight: "900", lineHeight: 36 },
  durationUnit: { fontSize: 13, fontWeight: "600", flex: 1 },
  durationTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  durationTagText: { color: "#fff", fontSize: 11, fontWeight: "800" },

  advices: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  adviceRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  adviceBullet: { fontSize: 14, marginTop: 1 },
  adviceText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    color: colors.foreground,
    lineHeight: 20,
  },

  emptyHint: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
  },
  emptyHintText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.mutedForeground,
    textAlign: "center",
  },
});

// ── Advice section ───────────────────────────────────────────────────────────
const ADVICE_KEYS = [
  "adviceGoodSleep",
  "adviceLowSleep",
  "adviceLongStreak",
  "adviceBeforeBed",
  "adviceMorningStart",
  "adviceIrregularSleep",
  "adviceHighFrequency",
  "adviceNoSleepData",
] as const;
type AdviceKey = (typeof ADVICE_KEYS)[number];

const ZH_ADVICES: Record<AdviceKey, string[]> = {
  adviceGoodSleep: [
    "睡眠质量好，冥想效果翻倍！继续保持 🌟",
    "好状态在等你！睡眠充足让大脑更敏锐 ✨",
    "睡得好，专注力自然来！今天的你超棒 💫",
  ],
  adviceLowSleep: [
    "睡眠有点少，今晚早点睡，明天冥想更专注 💤",
    "试试比平时早30分钟入睡，状态会好很多 🌙",
    "睡眠不足会影响专注，适当补觉很重要 😴",
  ],
  adviceLongStreak: [
    "连续打卡太厉害了！专注力在悄悄提升 🧘",
    "你就是自律达人！连续打卡是你的标签 🎖️",
    "太牛了！坚持就是胜利，继续冲！ 🏆",
  ],
  adviceBeforeBed: [
    "睡前冥想10分钟，提升睡眠深度，今晚试试 🌙",
    "用冥想代替刷手机，帮助入睡更香 💤",
    "安静的冥想让夜晚更安宁 ☯️",
  ],
  adviceMorningStart: [
    "早起深呼吸5分钟，开启元气满满的一天 ☀️",
    "清晨冥想，让一整天都充满能量 🌅",
    "从呼吸开始，感受清晨的宁静 ✨",
  ],
  adviceIrregularSleep: [
    "作息不规律会影响状态，固定时间睡起床更好 ⏰",
    "让身体找到节律，睡眠质量会逐步提升 🕐",
    "规律作息是健康的基础，从今天开始 🌿",
  ],
  adviceHighFrequency: [
    "冥想频率很高！注意休息也是进步 👍",
    "勤奋的你很棒，但别忘了适度放松 💪",
    "高频率冥想很厉害！保持节奏最重要 🎯",
  ],
  adviceNoSleepData: [
    "记录睡眠时长，获取专属建议 📊",
    "开始记录睡眠，了解自己的状态 💡",
    "点击上方记录睡眠，获取个性化小贴士 📝",
  ],
};

const EN_ADVICES: Record<AdviceKey, string[]> = {
  adviceGoodSleep: [
    "Great sleep boosts your meditation focus! Keep it up 🌟",
    "You're doing amazing — sleep + mindfulness = power ✨",
  ],
  adviceLowSleep: [
    "Try sleeping 30 min earlier for sharper morning sessions 💤",
    "Sleep more tonight for better focus tomorrow 🌙",
  ],
  adviceLongStreak: [
    "On fire! Your consistency is building real focus 🧘",
    "You're a streak champion — keep the momentum! 🏆",
  ],
  adviceBeforeBed: [
    "10-min meditation before bed deepens your rest 🌙",
    "Swap screens for a breath session tonight 💤",
  ],
  adviceMorningStart: [
    "5 deep breaths before getting up = a great start ☀️",
    "Start your day with awareness — try it tomorrow 🌅",
  ],
  adviceIrregularSleep: [
    "A regular sleep schedule helps your body thrive ⏰",
    "Consistent bedtime = better rest quality 🕐",
  ],
  adviceHighFrequency: [
    "High frequency is great — don't forget rest is progress 💪",
    "Your dedication is real. Balance is key 🎯",
  ],
  adviceNoSleepData: [
    "Log your sleep to get personalized tips 📊",
    "Track sleep hours to unlock insights 💡",
  ],
};

function getAdvices(key: AdviceKey, isZh: boolean): string[] {
  const pool = isZh ? ZH_ADVICES[key] : EN_ADVICES[key];
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3);
}

function AdviceCard({ advice, index }: { advice: string; index: number }) {
  const icons = [Flame, Star, Heart, Award, Crown, Zap];
  const Icon = icons[index % icons.length];

  return (
    <View style={adviceStyles.card}>
      <View style={adviceStyles.iconWrap}>
        <Icon color={colors.luckyRed} size={18} />
      </View>
      <Text style={adviceStyles.text}>{advice}</Text>
    </View>
  );
}

const adviceStyles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    borderWidth: 2,
    borderColor: colors.goldLight,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.luckyRed + "15",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  text: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    color: colors.foreground,
    lineHeight: 20,
  },
});

// ── Main screen ───────────────────────────────────────────────────────────────
/** 未登录且无本地打卡时的演示数据：仅当天 1 条，避免持久化后每次进入都显示「14 天连打」。 */
function buildMockCheckins(): string[] {
  return [TODAY_STR];
}

function buildMockSleepRecords(): Record<string, { bedTime: string; wakeTime: string; duration: number }> {
  const records: Record<string, { bedTime: string; wakeTime: string; duration: number }> = {};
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

function getAdviceKey(
  checkins: string[],
  sleepRecords: Record<string, { bedTime: string; wakeTime: string; duration: number }>,
  streak: number
): AdviceKey {
  const allSleep = Object.values(sleepRecords);
  const avgSleep = allSleep.length ? allSleep.reduce((a, b) => a + b.duration, 0) / allSleep.length : 0;

  if (allSleep.length === 0) return "adviceNoSleepData";
  if (streak >= 7) return "adviceLongStreak";
  if (avgSleep > 8) return "adviceGoodSleep";
  if (avgSleep < 6) return "adviceLowSleep";
  const others: AdviceKey[] = ["adviceBeforeBed", "adviceMorningStart", "adviceIrregularSleep", "adviceHighFrequency"];
  return others[Math.floor(Math.random() * others.length)];
}

export default function StatsScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const { locale, stats: t } = useLocale();
  const { user, ready: sessionReady } = useSession();
  const isZh = locale === "zh";

  const [checkins, setCheckins] = useState<string[]>([]);
  const [sleepRecords, setSleepRecords] = useState<Record<string, { bedTime: string; wakeTime: string; duration: number }>>({});
  const [loaded, setLoaded] = useState(false);

  const checkedToday = checkins.includes(TODAY_STR);

  const streak = useMemo(() => {
    if (checkins.length === 0) return 0;
    const sorted = [...checkins].sort().reverse();
    let count = 0;
    const cur = new Date();
    for (const d of sorted) {
      if (d === toDateStr(cur)) {
        count++;
        cur.setDate(cur.getDate() - 1);
      } else break;
    }
    return count;
  }, [checkins]);

  const todaySleepRecord = sleepRecords[TODAY_STR] ?? null;

  const adviceKey = useMemo(
    () => getAdviceKey(checkins, sleepRecords, streak),
    [checkins, sleepRecords, streak]
  );

  const advices = useMemo(() => getAdvices(adviceKey, isZh), [adviceKey, isZh]);

  const miniCalMonthText = useMemo(() => {
    if (locale === "zh") return `${NOW.getFullYear()}年${NOW.getMonth() + 1}月`;
    return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
      new Date(NOW.getFullYear(), NOW.getMonth()),
    );
  }, [locale]);

  const miniCalCheckinsLabel = useMemo(
    () => t.miniCalCheckins.replace("{n}", String(checkins.length)),
    [t, checkins.length],
  );

  useEffect(() => {
    if (!sessionReady) return;
    setLoaded(false);

    const load = async () => {
      const [savedCheckins, savedSleep] = await Promise.all([
        storage.getCheckins(),
        storage.getSleepRecords(),
      ]);
      const signedIn = user !== null;

      let initCheckins: string[];
      let initSleep: Record<string, { bedTime: string; wakeTime: string; duration: number }>;

      if (signedIn) {
        initCheckins = savedCheckins.length > 0 ? savedCheckins : [];
        initSleep = Object.keys(savedSleep).length > 0 ? savedSleep : {};
      } else {
        initCheckins = savedCheckins.length > 0 ? savedCheckins : buildMockCheckins();
        initSleep =
          Object.keys(savedSleep).length > 0 ? savedSleep : buildMockSleepRecords();
      }

      if (!signedIn && savedCheckins.length === 0) {
        await storage.setCheckins(initCheckins);
      }
      if (!signedIn && Object.keys(savedSleep).length === 0) {
        await storage.setItem(STORAGE_KEYS.SLEEP_RECORDS, JSON.stringify(initSleep));
      }

      setCheckins(initCheckins);
      setSleepRecords(initSleep);
      setLoaded(true);
    };

    void load();
  }, [sessionReady, user?.email]);

  const handleCheckin = useCallback(async () => {
    await storage.addCheckin(TODAY_STR);
    setCheckins((prev) => (prev.includes(TODAY_STR) ? prev : [...prev, TODAY_STR].sort()));
  }, []);

  const handleSleepChange = useCallback(
    async (record: { bedTime: string; wakeTime: string; duration: number }) => {
      const updated = { ...sleepRecords, [TODAY_STR]: record };
      setSleepRecords(updated);
      await storage.setSleepRecord(TODAY_STR, record);
    },
    [sleepRecords]
  );

  if (!loaded) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient colors={["#FF6B6B", "#FF8E53", "#FFB347"]} style={{ flex: 1 }} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Decorative background */}
      <View style={bgStyles.decorBg} />

      {/* Sparkle stars */}
      <SparkleStar size={18} top={120} left={30} delay={0} />
      <SparkleStar size={14} top={200} right={20} delay={500} />
      <SparkleStar size={20} top={380} left={15} delay={1000} />
      <SparkleStar size={12} top={500} right={40} delay={300} />
      <SparkleStar size={16} top={680} left={60} delay={800} />

      <ScrollView
        contentContainerStyle={scrollStyles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── HERO SECTION ── */}
        <LinearGradient
          colors={["#FF1744", "#FF5722", "#FF9800", "#FFB347"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={heroSectionStyles.gradient}
        >
          {/* Decorative circles */}
          <View style={heroSectionStyles.decorCircle1} />
          <View style={heroSectionStyles.decorCircle2} />

          {/* Header */}
          <View style={heroSectionStyles.headerRow}>
            <View style={heroSectionStyles.appTag}>
              <Sparkles color="#fff" size={10} />
              <Text style={heroSectionStyles.appTagText}>MindStake</Text>
            </View>
          </View>

          {/* Big stats */}
          <View style={heroSectionStyles.statsRow}>
            <View style={heroSectionStyles.statItem}>
              <Text style={heroSectionStyles.statNum}>{checkins.length}</Text>
              <Text style={heroSectionStyles.statLabel}>{t.heroTotalCheckins}</Text>
            </View>
            <View style={heroSectionStyles.statDivider} />
            <View style={heroSectionStyles.statItem}>
              <HeroBigNumber value={streak} label={streak >= 7 ? t.heroStreakLegend : t.heroStreakNormal} />
            </View>
          </View>

          {/* CTA tagline */}
          <View style={heroSectionStyles.taglineRow}>
            {streak >= 3 ? (
              <View style={heroSectionStyles.taglinePill}>
                <Flame color="#fff" size={12} />
                <Text style={heroSectionStyles.taglineText}>
                  {streak >= 7 ? t.heroFlameTag7 : t.heroFlameTag.replace("{n}", String(streak))}
                </Text>
              </View>
            ) : (
              <View style={[heroSectionStyles.taglinePill, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
                <Zap color="#fff" size={12} />
                <Text style={heroSectionStyles.taglineText}>{t.heroTaglineCalm}</Text>
              </View>
            )}
          </View>

          {/* Mini calendar */}
          <View style={{ paddingHorizontal: 20, marginTop: 16, marginBottom: 8 }}>
            <MiniCalendar
              checkins={checkins}
              year={NOW.getFullYear()}
              month={NOW.getMonth()}
              weekDays={t.dayShort}
              monthText={miniCalMonthText}
              checkinsCountLabel={miniCalCheckinsLabel}
            />
          </View>
        </LinearGradient>

        {/* ── BODY SECTION ── */}
        <View style={bodyStyles.body}>
          {/* MEGA check-in button */}
          <View style={bodyStyles.sectionLabel}>
            <View style={bodyStyles.sectionDot} />
            <Text style={bodyStyles.sectionLabelText}>
              {checkedToday ? t.checkinSectionDone : t.checkinSectionPending}
            </Text>
          </View>
          <MegaCheckinBtn
            checked={checkedToday}
            onPress={handleCheckin}
            streak={streak}
            label={t.checkinBtn}
            doneLabel={t.checkinDone}
            streakLineText={t.megaStreakLine.replace("{n}", String(streak))}
            streakHintText={t.megaStreakHint.replace("{n}", String(streak))}
          />

          {/* Sleep tracker */}
          <View style={[bodyStyles.sectionLabel, { marginTop: 20 }]}>
            <View style={[bodyStyles.sectionDot, { backgroundColor: colors.luckyPurple }]} />
            <Text style={bodyStyles.sectionLabelText}>{t.sleepTrackerTitle}</Text>
            <Text style={bodyStyles.sectionLabelSub}>{t.sleepTrackerAux}</Text>
          </View>
          <SleepCard
            record={todaySleepRecord}
            onChange={handleSleepChange}
            locale={locale}
            t={t}
          />

          {/* Advice section */}
          <View style={[bodyStyles.sectionLabel, { marginTop: 20 }]}>
            <View style={[bodyStyles.sectionDot, { backgroundColor: colors.luckyOrange }]} />
            <Text style={bodyStyles.sectionLabelText}>{t.adviceSectionTitle}</Text>
          </View>
          <View style={{ gap: 10 }}>
            {advices.map((advice, i) => (
              <AdviceCard key={i} advice={advice} index={i} />
            ))}
          </View>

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
  content: { paddingBottom: 40 },
});

const heroSectionStyles = StyleSheet.create({
  gradient: {
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: "hidden",
    paddingTop: 52,
    paddingBottom: 24,
  },
  decorCircle1: {
    position: "absolute",
    top: -60,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  decorCircle2: {
    position: "absolute",
    bottom: -40,
    left: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  headerRow: {
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  appTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  appTagText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "800",
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    gap: 0,
  },
  statItem: { alignItems: "center", flex: 1 },
  statNum: {
    fontSize: 56,
    fontWeight: "900",
    color: "#fff",
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 5,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "rgba(255,255,255,0.85)",
    marginTop: 2,
  },
  statDivider: {
    width: 2,
    height: 60,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderRadius: 1,
    marginHorizontal: 8,
  },
  taglineRow: {
    paddingHorizontal: 20,
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "center",
  },
  taglinePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,200,0,0.35)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  taglineText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "800",
  },
});

const bodyStyles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 24, gap: 0 },
  sectionLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  sectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.luckyRed,
  },
  sectionLabelText: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.foreground,
  },
  sectionLabelSub: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.mutedForeground,
  },
  cta: {
    marginTop: 28,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: colors.luckyOrange,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  ctaInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
  },
  ctaText: { color: "#fff", fontWeight: "800", fontSize: 15 },
});
