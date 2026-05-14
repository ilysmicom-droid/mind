import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import {
  ChevronLeft,
  Trophy,
  Flame,
  DollarSign,
  Calendar,
  Zap,
  ChevronRight,
  Ticket,
  Sparkles,
  Gift,
} from "lucide-react-native";
import type { MainTabParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { gradients, radii, spacing } from "../theme/tokens";
import { useLocale } from "../i18n/LocaleContext";
import { progressStrings } from "../i18n/strings";

const dayData: ("done" | "fail" | "today" | "upcoming")[] = [
  "done","done","done","done","done","done","done",
  "done","done","done","done","done","today","upcoming","upcoming",
  "upcoming","upcoming","upcoming","upcoming","upcoming","upcoming",
  "upcoming","upcoming","upcoming","upcoming","upcoming","upcoming",
  "upcoming","upcoming","upcoming",
];

const PHASE_FLAGS = [
  { done: true as const },
  { done: false as const, active: true as const },
  { done: false as const },
  { done: false as const },
];

export default function ProgressScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const { locale } = useLocale();
  const p = progressStrings[locale];
  const phases = p.phases.map((row, i) => ({ ...row, ...PHASE_FLAGS[i] }));
  const skipTiers = [
    { range: p.tier1, price: "$0.99", desc: p.tier1Desc, color: colors.luckyOrange },
    { range: p.tier3, price: "$1.99", desc: p.tier3Desc, color: colors.gold },
    { range: p.tier5, price: "$2.99", desc: p.tier5Desc, color: colors.luckyPink },
  ];

  return (
    <View style={styles.root}>
      <View style={styles.bg} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <LinearGradient colors={[...gradients.heroStrip]} style={StyleSheet.absoluteFill} />

          <View style={styles.headerDecor}>
            <Text style={styles.decorEmoji}>🏆</Text>
            <Text style={styles.decorText}>{p.decor}</Text>
            <Text style={styles.decorEmoji}>🎯</Text>
          </View>

          <View style={styles.headerTop}>
            <Pressable style={styles.backBtn} onPress={() => navigation.navigate("Home")}>
              <ChevronLeft color={colors.primary} size={22} />
            </Pressable>
            <View>
              <Text style={styles.headerTitle}>{p.title}</Text>
              <Text style={styles.headerSub}>{p.subtitle}</Text>
            </View>
          </View>

          <View style={styles.summaryRow}>
            <View style={styles.summaryCell}>
              <View style={[styles.summaryIcon, { backgroundColor: colors.primary }]}>
                <Flame color="#fff" size={18} />
              </View>
              <Text style={styles.summaryNum}>13</Text>
              <Text style={styles.summaryLbl}>{p.streak}</Text>
            </View>
            <View style={styles.summaryCell}>
              <View style={[styles.summaryIcon, { backgroundColor: colors.gold }]}>
                <Trophy color="#fff" size={18} />
              </View>
              <Text style={[styles.summaryNum, { color: colors.gold }]}>43%</Text>
              <Text style={styles.summaryLbl}>{p.completed}</Text>
            </View>
            <View style={styles.summaryCell}>
              <View style={[styles.summaryIcon, { backgroundColor: colors.msSuccess }]}>
                <DollarSign color="#fff" size={18} />
              </View>
              <Text style={[styles.summaryNum, { color: colors.msSuccess }]}>$299</Text>
              <Text style={styles.summaryLbl}>{p.earnings}</Text>
            </View>
            <View style={styles.summaryCell}>
              <View style={[styles.summaryIcon, { backgroundColor: colors.luckyPurple }]}>
                <Ticket color="#fff" size={18} />
              </View>
              <Text style={styles.summaryNum}>2</Text>
              <Text style={styles.summaryLbl}>{p.skipCards}</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.calendarCard}>
            <View style={styles.calHead}>
              <View style={styles.calTitleRow}>
                <Text style={styles.calTitle}>{p.calTitle}</Text>
              </View>
              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View style={[styles.dot, { backgroundColor: colors.msSuccess }]} />
                  <Text style={styles.legendText}>{p.legendDone}</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                  <Text style={styles.legendText}>{p.legendToday}</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.dot, { backgroundColor: colors.msDanger }]} />
                  <Text style={styles.legendText}>{p.legendMissed}</Text>
                </View>
              </View>
            </View>
            <View style={styles.grid}>
              {dayData.map((status, i) => (
                <View
                  key={i}
                  style={[
                    styles.dayCell,
                    status === "done" && styles.dayDone,
                    status === "fail" && styles.dayFail,
                    status === "today" && styles.dayToday,
                    status === "upcoming" && styles.dayUpcoming,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNum,
                      status === "upcoming" ? { color: colors.mutedForeground } : { color: "#fff" },
                    ]}
                  >
                    {i + 1}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{p.phasesTitle}</Text>
          </View>

          <View style={styles.timeline}>
            {phases.map((ph, i) => (
              <View key={i} style={styles.timelineRow}>
                <View style={styles.rail}>
                  <View
                    style={[
                      styles.railDot,
                      ph.done && styles.railDotDone,
                      "active" in ph && ph.active && styles.railDotActive,
                      !ph.done && !("active" in ph && ph.active) && styles.railDotIdle,
                    ]}
                  />
                  {i < phases.length - 1 ? (
                    <View style={[styles.railLine, ph.done && styles.railLineDone]} />
                  ) : null}
                </View>
                <View style={[styles.phaseCard, "active" in ph && ph.active && styles.phaseCardActive]}>
                  <View style={styles.phaseTop}>
                    <View style={styles.phaseLeft}>
                      <View
                        style={[
                          styles.badge,
                          {
                            backgroundColor: ph.done
                              ? colors.msSuccessLight
                              : "active" in ph && ph.active
                                ? colors.goldLight
                                : colors.surfaceMuted,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.badgeTxt,
                            {
                              color: ph.done
                                ? colors.msSuccess
                                : "active" in ph && ph.active
                                  ? colors.goldDark
                                  : colors.mutedForeground,
                            },
                          ]}
                        >
                          {ph.done ? p.statusDone : "active" in ph && ph.active ? p.statusActive : p.statusLocked}
                        </Text>
                      </View>
                      <Text style={styles.phaseName}>{ph.phase}</Text>
                    </View>
                    <View style={styles.phaseMeta}>
                      <Calendar color={colors.gold} size={14} />
                      <Text style={styles.phaseRange}>{ph.range}</Text>
                    </View>
                  </View>
                  <View style={styles.phaseBottom}>
                    <Text style={styles.phaseDesc}>{ph.desc}</Text>
                    <View style={styles.durBadge}>
                      <Text style={styles.durTxt}>⏱️ {ph.duration}</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.skipCard}>
            <View style={styles.skipHead}>
              <Ticket color={colors.luckyPink} size={20} />
              <Text style={styles.skipTitle}>{p.skipTitle}</Text>
              <View style={styles.skipTag}>
                <Text style={styles.skipTagTxt}>{p.skipTag}</Text>
              </View>
            </View>
            <View style={styles.tiers}>
              {skipTiers.map((tier, idx) => (
                <View key={idx} style={styles.tier}>
                  <Text style={styles.tierRange}>{tier.range}</Text>
                  <Text style={[styles.tierPrice, { color: tier.color }]}>{tier.price}</Text>
                  <Text style={styles.tierDesc}>{tier.desc}</Text>
                </View>
              ))}
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [styles.cta, pressed && { opacity: 0.95, transform: [{ scale: 0.98 }] }]}
            onPress={() => navigation.navigate("Meditate")}
          >
            <LinearGradient colors={[...gradients.primary]} style={styles.ctaInner}>
              <Zap color="#fff" size={20} />
              <Text style={styles.ctaTxt}>{p.cta}</Text>
              <ChevronRight color="rgba(255,255,255,0.65)" size={20} />
            </LinearGradient>
          </Pressable>

          <View style={styles.luckyTip}>
            <Gift color={colors.gold} size={16} />
            <Text style={styles.luckyTipText}>{p.footer}</Text>
            <Sparkles color={colors.gold} size={16} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  bg: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.background },
  scroll: { paddingBottom: 28 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 20,
    borderBottomLeftRadius: radii.xl,
    borderBottomRightRadius: radii.xl,
    overflow: "hidden",
  },
  headerDecor: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 12,
  },
  decorEmoji: { fontSize: 18 },
  decorText: { color: "#fff", fontSize: 13, fontWeight: "800" },
  headerTop: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { color: "#fff", fontSize: 22, fontWeight: "900" },
  headerSub: { color: "rgba(255,255,255,0.85)", fontSize: 13, fontWeight: "600", marginTop: 4 },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 8,
  },
  summaryCell: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: "center",
  },
  summaryIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  summaryNum: { color: "#fff", fontSize: 18, fontWeight: "900" },
  summaryLbl: { color: "rgba(255,255,255,0.85)", fontSize: 10, fontWeight: "700", marginTop: 2 },
  body: { paddingHorizontal: 20, paddingTop: 20 },
  calendarCard: {
    backgroundColor: "#fff",
    borderRadius: radii.lg,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.goldLight,
    marginBottom: 20,
  },
  calHead: { marginBottom: 12 },
  calTitleRow: { marginBottom: 10 },
  calTitle: { fontSize: 16, fontWeight: "900", color: colors.foreground },
  legend: { flexDirection: "row", gap: 14 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 12, fontWeight: "700", color: colors.mutedForeground },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  dayCell: {
    width: "12%",
    aspectRatio: 1,
    maxWidth: 40,
    borderRadius: radii.sm,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  dayDone: { backgroundColor: colors.msSuccess },
  dayFail: { backgroundColor: colors.msDanger },
  dayToday: { backgroundColor: colors.primary },
  dayUpcoming: { backgroundColor: colors.surfaceMuted },
  dayNum: { fontSize: 12, fontWeight: "800" },
  sectionHeader: { marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: "900", color: colors.foreground },
  timeline: { gap: 0, marginBottom: 20 },
  timelineRow: { flexDirection: "row", gap: 12 },
  rail: { width: 20, alignItems: "center" },
  railDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: "#fff",
  },
  railDotDone: { backgroundColor: colors.msSuccess, borderColor: colors.msSuccess },
  railDotActive: { backgroundColor: colors.gold, borderColor: colors.goldDark },
  railDotIdle: { backgroundColor: colors.surfaceMuted },
  railLine: { width: 2, flex: 1, minHeight: 24, backgroundColor: colors.border, marginVertical: 2 },
  railLineDone: { backgroundColor: colors.msSuccess },
  phaseCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: colors.border,
  },
  phaseCardActive: { borderColor: colors.gold, backgroundColor: colors.gold + "08" },
  phaseTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  phaseLeft: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  badgeTxt: { fontSize: 11, fontWeight: "800" },
  phaseName: { fontSize: 14, fontWeight: "900", color: colors.foreground, flexShrink: 1 },
  phaseMeta: { flexDirection: "row", alignItems: "center", gap: 4 },
  phaseRange: { fontSize: 11, fontWeight: "700", color: colors.mutedForeground },
  phaseBottom: { marginTop: 8 },
  phaseDesc: { fontSize: 12, fontWeight: "600", color: colors.mutedForeground, lineHeight: 18 },
  durBadge: { marginTop: 8, alignSelf: "flex-start", backgroundColor: colors.surfaceMuted, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  durTxt: { fontSize: 11, fontWeight: "800", color: colors.foreground },
  skipCard: {
    backgroundColor: "#fff",
    borderRadius: radii.lg,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.luckyPink + "40",
    marginBottom: 20,
  },
  skipHead: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  skipTitle: { flex: 1, fontSize: 15, fontWeight: "900", color: colors.foreground },
  skipTag: { backgroundColor: colors.luckyPink + "20", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  skipTagTxt: { fontSize: 11, fontWeight: "800", color: colors.luckyPink },
  tiers: { flexDirection: "row", gap: 10 },
  tier: { flex: 1, backgroundColor: colors.surfaceMuted, borderRadius: 12, padding: 10, alignItems: "center" },
  tierRange: { fontSize: 11, fontWeight: "800", color: colors.foreground, textAlign: "center" },
  tierPrice: { fontSize: 16, fontWeight: "900", marginVertical: 4 },
  tierDesc: { fontSize: 10, fontWeight: "600", color: colors.mutedForeground, textAlign: "center" },
  cta: { borderRadius: 16, overflow: "hidden", marginBottom: 12 },
  ctaInner: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16 },
  ctaTxt: { color: "#fff", fontSize: 16, fontWeight: "900" },
  luckyTip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
  },
  luckyTipText: { fontSize: 13, fontWeight: "700", color: colors.foreground, flex: 1, textAlign: "center" },
});
