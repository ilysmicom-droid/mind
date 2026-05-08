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
} from "lucide-react-native";
import type { MainTabParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { gradients, radii, spacing } from "../theme/tokens";

const dayData: ("done" | "fail" | "today" | "upcoming")[] = [
  "done","done","done","done","done","done","done",
  "done","done","done","done","done","today","upcoming","upcoming",
  "upcoming","upcoming","upcoming","upcoming","upcoming","upcoming",
  "upcoming","upcoming","upcoming","upcoming","upcoming","upcoming",
  "upcoming","upcoming","upcoming",
];

const phaseInfo = [
  {
    phase: "Phase 1",
    range: "Day 1–7",
    duration: "3–5 min",
    done: true,
    desc: "Front-facing running monitor. Easy habit formation.",
  },
  {
    phase: "Phase 2",
    range: "Day 8–14",
    duration: "8–10 min",
    done: false,
    active: true,
    desc: "Gyroscope stillness detection — pick up phone = session interrupted.",
  },
  {
    phase: "Phase 3",
    range: "Day 15–21",
    duration: "12–15 min",
    done: false,
    desc: "Focus Pulse — audio cues require 5s tap response.",
  },
  {
    phase: "Phase 4",
    range: "Day 22–30",
    duration: "15–20 min",
    done: false,
    desc: "Golden Window + AI review of reflection quality.",
  },
];

export default function ProgressScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();

  return (
    <View style={styles.root}>
      <View style={styles.bg} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <LinearGradient colors={[...gradients.heroStrip]} style={StyleSheet.absoluteFill} />
          <View style={styles.headerTop}>
            <Pressable style={styles.backBtn} onPress={() => navigation.navigate("Home")}>
              <ChevronLeft color={colors.foreground} size={22} />
            </Pressable>
            <View>
              <Text style={styles.headerTitle}>Challenge Progress</Text>
              <Text style={styles.headerSub}>30-Day MindStake Challenge</Text>
            </View>
          </View>

          <View style={styles.summaryRow}>
            <View style={styles.summaryCell}>
              <Flame color={colors.msDanger} size={22} />
              <Text style={styles.summaryNum}>13</Text>
              <Text style={styles.summaryLbl}>Streak Days</Text>
            </View>
            <View style={styles.summaryCell}>
              <Trophy color={colors.msGold} size={22} />
              <Text style={[styles.summaryNum, { color: colors.msGold }]}>43%</Text>
              <Text style={styles.summaryLbl}>Completed</Text>
            </View>
            <View style={styles.summaryCell}>
              <DollarSign color={colors.msSuccess} size={22} />
              <Text style={styles.summaryNum}>$15</Text>
              <Text style={styles.summaryLbl}>Potential</Text>
            </View>
            <View style={styles.summaryCell}>
              <Ticket color={colors.msVioletSoft} size={22} />
              <Text style={styles.summaryNum}>2</Text>
              <Text style={styles.summaryLbl}>Skip Cards</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.calendarCard}>
            <View style={styles.calHead}>
              <Text style={styles.calTitle}>30-Day Calendar</Text>
              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View style={[styles.dot, { backgroundColor: colors.msSuccess }]} />
                  <Text style={styles.legendText}>Done</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.dot, { backgroundColor: colors.msGold }]} />
                  <Text style={styles.legendText}>Today</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.dot, { backgroundColor: colors.msDanger }]} />
                  <Text style={styles.legendText}>Miss</Text>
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

          <Text style={styles.sectionTitle}>Difficulty Phases</Text>
          <View style={styles.timeline}>
            {phaseInfo.map((ph, i) => (
              <View key={i} style={styles.timelineRow}>
                <View style={styles.rail}>
                  <View
                    style={[
                      styles.railDot,
                      ph.done && styles.railDotDone,
                      ph.active && styles.railDotActive,
                      !ph.done && !ph.active && styles.railDotIdle,
                    ]}
                  />
                  {i < phaseInfo.length - 1 ? (
                    <View style={[styles.railLine, ph.done && styles.railLineDone]} />
                  ) : null}
                </View>
                <View style={[styles.phaseCard, ph.active && styles.phaseCardActive]}>
                  <View style={styles.phaseTop}>
                    <View style={styles.phaseLeft}>
                      <View
                        style={[
                          styles.badge,
                          {
                            backgroundColor: ph.done
                              ? "#DCFFF5"
                              : ph.active
                                ? colors.surfaceTint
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
                                : ph.active
                                  ? colors.primary
                                  : colors.mutedForeground,
                            },
                          ]}
                        >
                          {ph.done ? "✓ Done" : ph.active ? "Active" : "Locked"}
                        </Text>
                      </View>
                      <Text style={styles.phaseName}>{ph.phase}</Text>
                    </View>
                    <View style={styles.phaseMeta}>
                      <Calendar color={colors.mutedForeground} size={14} />
                      <Text style={styles.phaseRange}>{ph.range}</Text>
                    </View>
                  </View>
                  <View style={styles.phaseBottom}>
                    <Text style={styles.phaseDesc}>{ph.desc}</Text>
                    <View style={styles.durBadge}>
                      <Text style={styles.durTxt}>{ph.duration}</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.skipCard}>
            <View style={styles.skipHead}>
              <Ticket color={colors.primary} size={18} />
              <Text style={styles.skipTitle}>Skip Card Pricing</Text>
              <View style={styles.skipTag}>
                <Text style={styles.skipTagTxt}>2 max total</Text>
              </View>
            </View>
            <View style={styles.tiers}>
              {[
                { range: "Day 1–10", price: "$1.99", desc: "Just started", color: colors.msSuccess },
                { range: "Day 11–20", price: "$4.99", desc: "Halfway there", color: colors.msGold },
                { range: "Day 21–30", price: "$8.99", desc: "Almost won!", color: colors.msDanger },
              ].map((tier, idx) => (
                <View key={idx} style={styles.tier}>
                  <Text style={styles.tierRange}>{tier.range}</Text>
                  <Text style={[styles.tierPrice, { color: tier.color }]}>{tier.price}</Text>
                  <Text style={styles.tierDesc}>{tier.desc}</Text>
                </View>
              ))}
            </View>
          </View>

          <Pressable style={styles.cta} onPress={() => navigation.navigate("Meditate")}>
            <LinearGradient colors={[...gradients.primary]} style={styles.ctaInner}>
              <Zap color="#fff" size={18} />
              <Text style={styles.ctaTxt}>{"Start Today's Session"}</Text>
              <ChevronRight color="rgba(255,255,255,0.65)" size={18} />
            </LinearGradient>
          </Pressable>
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
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  headerTop: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 18, zIndex: 1 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerTitle: { color: colors.foreground, fontWeight: "800", fontSize: 18 },
  headerSub: { color: colors.mutedForeground, fontSize: 12, marginTop: 4 },
  summaryRow: { flexDirection: "row", gap: 8, zIndex: 1 },
  summaryCell: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryNum: { color: colors.foreground, fontWeight: "800", fontSize: 18, marginTop: 6 },
  summaryLbl: { color: colors.mutedForeground, fontSize: 9, marginTop: 4 },
  body: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl },
  calendarCard: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg + 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  calHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  calTitle: { color: colors.foreground, fontWeight: "800", fontSize: 13 },
  legend: { flexDirection: "row", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendText: { fontSize: 9, color: colors.mutedForeground },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 4 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  dayCell: {
    width: "12%",
    aspectRatio: 1,
    maxWidth: 40,
    borderRadius: radii.sm,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  dayDone: {
    backgroundColor: colors.msSuccess,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },
  dayFail: { backgroundColor: colors.msDanger, borderWidth: 1, borderColor: "rgba(255,255,255,0.25)" },
  dayToday: {
    backgroundColor: colors.msGold,
    borderWidth: 2,
    borderColor: "#fff",
    shadowColor: colors.msGold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.45,
    shadowRadius: 6,
    elevation: 4,
  },
  dayUpcoming: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dayNum: { fontSize: 10, fontWeight: "800" },
  sectionTitle: { color: colors.foreground, fontWeight: "800", fontSize: 13, marginBottom: spacing.md },
  timeline: { marginBottom: spacing.sm },
  timelineRow: { flexDirection: "row", gap: spacing.sm + 2, marginBottom: spacing.sm + 2 },
  rail: { width: 22, alignItems: "center", paddingTop: 4 },
  railDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    backgroundColor: colors.card,
  },
  railDotDone: {
    backgroundColor: colors.msSuccess,
    borderColor: "rgba(22,201,149,0.5)",
  },
  railDotActive: {
    backgroundColor: colors.primary,
    borderColor: "#fff",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 3,
  },
  railDotIdle: { borderColor: colors.border, backgroundColor: colors.surfaceMuted },
  railLine: {
    width: 2,
    flex: 1,
    minHeight: 28,
    marginTop: 4,
    backgroundColor: colors.border,
    borderRadius: 1,
  },
  railLineDone: { backgroundColor: "rgba(22,201,149,0.45)" },
  phaseCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.md + 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  phaseCardActive: {
    borderColor: colors.primary,
    backgroundColor: colors.backgroundElevated,
  },
  phaseTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  phaseLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeTxt: { fontSize: 9, fontWeight: "800" },
  phaseName: { color: colors.foreground, fontSize: 12, fontWeight: "800" },
  phaseMeta: { flexDirection: "row", alignItems: "center", gap: 4 },
  phaseRange: { color: colors.mutedForeground, fontSize: 10 },
  phaseBottom: { flexDirection: "row", alignItems: "center", gap: 10 },
  phaseDesc: { flex: 1, color: colors.mutedForeground, fontSize: 10, lineHeight: 15 },
  durBadge: {
    backgroundColor: colors.msGoldLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  durTxt: { fontSize: 9, fontWeight: "800", color: colors.msGold },
  skipCard: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg + 2,
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  skipHead: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  skipTitle: { flex: 1, color: colors.foreground, fontWeight: "800", fontSize: 13 },
  skipTag: { backgroundColor: "#DCFFF5", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  skipTagTxt: { fontSize: 9, fontWeight: "800", color: colors.msSuccess },
  tiers: { flexDirection: "row", gap: 8 },
  tier: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: 14,
    padding: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  tierRange: { fontSize: 8, color: colors.mutedForeground, marginBottom: 4 },
  tierPrice: { fontWeight: "800", fontSize: 14 },
  tierDesc: { fontSize: 8, color: colors.mutedForeground, textAlign: "center", marginTop: 4 },
  cta: { borderRadius: radii.lg, overflow: "hidden", marginBottom: spacing.sm },
  ctaInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
  },
  ctaTxt: { color: "#fff", fontWeight: "800", fontSize: 14 },
});
