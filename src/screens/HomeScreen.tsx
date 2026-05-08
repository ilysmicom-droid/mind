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
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  Flame,
  Trophy,
  Play,
  DollarSign,
  Bell,
  ChevronRight,
} from "lucide-react-native";
import type { MainTabParamList } from "../navigation/types";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { gradients, radii, spacing } from "../theme/tokens";

const sessions = [
  { title: "Morning Clarity", duration: "8 min", phase: "Phase 2", tag: "Today" },
  { title: "Body Scan Reset", duration: "10 min", phase: "Phase 2", tag: "Tomorrow" },
  { title: "Focus Pulse", duration: "12 min", phase: "Phase 3", tag: "Day 15" },
];

export default function HomeScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const rootNav = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <LinearGradient colors={[...gradients.heroStrip]} style={StyleSheet.absoluteFill} />
          <View style={styles.heroInner}>
            <View style={styles.heroHeader}>
              <View>
                <Text style={styles.greeting}>Good morning</Text>
                <Text style={styles.userName}>Alex Johnson</Text>
              </View>
              <Pressable
                style={styles.iconCircle}
                onPress={() => rootNav?.navigate("Notifications")}
                accessibilityLabel="Notifications"
                accessibilityRole="button"
              >
                <Bell color={colors.foreground} size={20} />
                <View style={styles.badgeDot} />
              </Pressable>
            </View>

            <View style={styles.stakeCard}>
              <View style={styles.stakeIcon}>
                <DollarSign color={colors.msGold} size={22} />
                <Text style={styles.stakeIconAmt}>$9.99</Text>
              </View>
              <View style={styles.stakeMid}>
                <Text style={styles.stakeLabel}>Your Stake</Text>
                <Text style={styles.stakeTitle}>30-Day Challenge</Text>
                <View style={styles.progressRow}>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: "43%" }]} />
                  </View>
                  <Text style={styles.dayInline}>Day 13</Text>
                </View>
              </View>
              <View style={styles.stakeWin}>
                <Text style={styles.winLbl}>WIN</Text>
                <Text style={styles.winAmt}>$15</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.sectionPill}>
            <Text style={styles.sectionPillText}>Your overview</Text>
          </View>
          <View style={styles.statsRow}>
            <Pressable
              style={({ pressed }) => [styles.statCard, pressed && { opacity: 0.92 }]}
              onPress={() => navigation.navigate("Stats")}
            >
              <Flame color={colors.msDanger} size={22} />
              <Text style={styles.statNum}>13</Text>
              <Text style={styles.statLbl}>Day Streak</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.statCard, pressed && { opacity: 0.92 }]}
              onPress={() => navigation.navigate("Stats")}
            >
              <Trophy color={colors.msGold} size={22} />
              <Text style={styles.statNum}>87%</Text>
              <Text style={styles.statLbl}>Completion</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.statCard, pressed && { opacity: 0.92 }]}
              onPress={() => navigation.navigate("Progress")}
            >
              <DollarSign color={colors.msSuccess} size={22} />
              <Text style={styles.statNum}>$15</Text>
              <Text style={styles.statLbl}>Potential</Text>
            </Pressable>
          </View>

          <Pressable
            style={({ pressed }) => [styles.sessionCta, pressed && { opacity: 0.95 }]}
            onPress={() => navigation.navigate("Meditate")}
          >
            <LinearGradient colors={[...gradients.primary]} style={styles.sessionCtaInner}>
              <View style={styles.playWrap}>
                <Play color="#fff" size={28} />
              </View>
              <View style={styles.sessionText}>
                <Text style={styles.sessionPhase}>Day 13 · Phase 2</Text>
                <Text style={styles.sessionTitle}>Body Scan Reset</Text>
                <Text style={styles.sessionSub}>10 min · Deep awareness</Text>
              </View>
              <ChevronRight color="rgba(255,255,255,0.6)" size={22} />
            </LinearGradient>
          </Pressable>

          <Pressable
            onPress={() => rootNav?.navigate("Upgrade")}
            style={styles.upgradeLink}
          >
            <Text style={styles.upgradeLinkText}>Consider Freedom mode — no streak pressure</Text>
            <ChevronRight color={colors.primary} size={16} />
          </Pressable>

          <View style={styles.phaseCard}>
            <View style={styles.phaseHead}>
              <Text style={styles.phaseTitle}>Phase 2: Deep Perception</Text>
              <View style={styles.activeTag}>
                <Text style={styles.activeTagText}>ACTIVE</Text>
              </View>
            </View>
            <Text style={styles.phaseDesc}>
              Day 8–14 · Gyroscope stillness detection active. Keep your phone steady during
              meditation.
            </Text>
            <View style={styles.dayGrid}>
              {[8, 9, 10, 11, 12, 13, 14].map((d) => (
                <View
                  key={d}
                  style={[
                    styles.dayCell,
                    d < 13 && styles.dayDone,
                    d === 13 && styles.dayToday,
                    d > 13 && styles.dayFuture,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayCellText,
                      d > 13 ? { color: colors.mutedForeground } : { color: "#fff" },
                    ]}
                  >
                    {d}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Upcoming Sessions</Text>
            <Pressable
              style={styles.seeAll}
              onPress={() => navigation.navigate("Progress")}
            >
              <Text style={styles.seeAllText}>See all</Text>
              <ChevronRight color={colors.primary} size={14} />
            </Pressable>
          </View>

          {sessions.map((s, i) => (
            <Pressable
              key={i}
              style={({ pressed }) => [
                styles.sessionRow,
                i === 0 && styles.sessionRowFeatured,
                pressed && { opacity: 0.92 },
              ]}
              onPress={() => navigation.navigate("Meditate")}
            >
              <View style={[styles.sessionIcon, { backgroundColor: i === 0 ? colors.surfaceTint : colors.surfaceMuted }]}>
                <Play color={colors.primary} size={16} />
              </View>
              <View style={styles.sessionRowMid}>
                <Text style={styles.sessionRowTitle}>{s.title}</Text>
                <Text style={styles.sessionRowSub}>
                  {s.duration} · {s.phase}
                </Text>
              </View>
              <View
                style={[
                  styles.tag,
                  { backgroundColor: i === 0 ? colors.msGoldLight : colors.surfaceTint },
                ]}
              >
                <Text
                  style={[
                    styles.tagText,
                    { color: i === 0 ? colors.msGold : colors.primary },
                  ]}
                >
                  {s.tag}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 28 },
  hero: {
    paddingHorizontal: spacing.xl,
    paddingTop: 48,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radii.xl,
    borderBottomRightRadius: radii.xl,
    overflow: "hidden",
    marginBottom: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  heroInner: { zIndex: 1 },
  heroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  greeting: { color: colors.mutedForeground, fontSize: 13 },
  userName: { color: colors.foreground, fontWeight: "800", fontSize: 18, marginTop: 2 },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.msGold,
  },
  stakeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stakeIcon: {
    width: 58,
    height: 58,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.msGoldLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stakeIconAmt: { color: colors.msGold, fontSize: 11, fontWeight: "800", marginTop: 2 },
  stakeMid: { flex: 1 },
  stakeLabel: { color: colors.mutedForeground, fontSize: 11, marginBottom: 4 },
  stakeTitle: { color: colors.foreground, fontWeight: "700", fontSize: 14, marginBottom: 8 },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  progressTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceMuted,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: colors.msGold,
  },
  dayInline: { color: colors.msGold, fontSize: 11, fontWeight: "800" },
  stakeWin: { alignItems: "center" },
  winLbl: { color: colors.mutedForeground, fontSize: 9, letterSpacing: 1 },
  winAmt: { color: colors.msGold, fontSize: 20, fontWeight: "800" },
  body: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl },
  sectionPill: {
    alignSelf: "flex-start",
    backgroundColor: colors.surfaceTint,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.full,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionPillText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  statsRow: { flexDirection: "row", gap: spacing.sm + 2, marginBottom: spacing.lg + 2 },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  statNum: { color: colors.foreground, fontWeight: "800", fontSize: 20, marginTop: 4 },
  statLbl: { color: colors.mutedForeground, fontSize: 10, marginTop: 2, textAlign: "center" },
  sessionCta: { borderRadius: radii.lg, overflow: "hidden", marginBottom: spacing.md },
  sessionCtaInner: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.lg,
    gap: 14,
  },
  playWrap: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  sessionText: { flex: 1 },
  sessionPhase: { color: "rgba(255,255,255,0.75)", fontSize: 11, letterSpacing: 0.5 },
  sessionTitle: { color: "#fff", fontWeight: "800", fontSize: 16, marginTop: 2 },
  sessionSub: { color: "rgba(255,255,255,0.65)", fontSize: 13, marginTop: 2 },
  upgradeLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    marginBottom: 14,
  },
  upgradeLinkText: { color: colors.primary, fontSize: 13, fontWeight: "600" },
  phaseCard: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  phaseHead: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  phaseTitle: { color: colors.foreground, fontWeight: "800", fontSize: 14 },
  activeTag: {
    backgroundColor: colors.surfaceTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeTagText: { color: colors.primary, fontSize: 9, fontWeight: "800" },
  phaseDesc: { color: colors.mutedForeground, fontSize: 13, lineHeight: 19, marginBottom: 12 },
  dayGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  dayCell: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  dayDone: { backgroundColor: colors.msSuccess },
  dayToday: { backgroundColor: colors.msGold },
  dayFuture: { backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.border },
  dayCellText: { fontSize: 10, fontWeight: "800" },
  sectionHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: { color: colors.foreground, fontWeight: "800", fontSize: 14 },
  seeAll: { flexDirection: "row", alignItems: "center", gap: 2 },
  seeAllText: { color: colors.primary, fontSize: 13 },
  sessionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sessionRowFeatured: {
    borderColor: colors.primary,
    backgroundColor: colors.backgroundElevated,
  },
  sessionIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  sessionRowMid: { flex: 1 },
  sessionRowTitle: { color: colors.foreground, fontSize: 13, fontWeight: "800" },
  sessionRowSub: { color: colors.mutedForeground, fontSize: 11, marginTop: 2 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  tagText: { fontSize: 9, fontWeight: "800" },
});
