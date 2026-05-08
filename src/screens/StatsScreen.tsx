import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { BarChart2, Clock, Flame, TrendingUp, ChevronRight } from "lucide-react-native";
import type { MainTabParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { gradients, radii } from "../theme/tokens";
import { useLocale } from "../i18n/LocaleContext";

const weekBars = [0.65, 0.45, 0.9, 0.72, 0.55, 0.88, 0.4];

export default function StatsScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const { stats: t } = useLocale();

  return (
    <View style={styles.root}>
      <View style={styles.bg} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <LinearGradient colors={[...gradients.heroStrip]} style={StyleSheet.absoluteFill} />
          <View style={styles.headerTextBlock}>
            <Text style={styles.headerTitle}>{t.title}</Text>
            <Text style={styles.headerSub}>{t.subtitle}</Text>
          </View>

          <View style={styles.heroCard}>
            <View style={styles.heroRow}>
              <View style={styles.heroIconWrap}>
                <BarChart2 color={colors.primary} size={22} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroLabel}>{t.weekLabel}</Text>
                <Text style={styles.heroValue}>
                  5 / 7 <Text style={styles.heroUnit}>{t.weekSessions}</Text>
                </Text>
              </View>
              <TrendingUp color={colors.msGold} size={24} />
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.metricsRow}>
            <View style={styles.metricCard}>
              <Clock color={colors.primary} size={20} />
              <Text style={styles.metricNum}>124</Text>
              <Text style={styles.metricLbl}>{t.totalMin}</Text>
            </View>
            <View style={styles.metricCard}>
              <BarChart2 color={colors.msViolet} size={20} />
              <Text style={styles.metricNum}>9.2</Text>
              <Text style={styles.metricLbl}>{t.avgLength}</Text>
            </View>
            <View style={styles.metricCard}>
              <Flame color={colors.msDanger} size={20} />
              <Text style={styles.metricNum}>13</Text>
              <Text style={styles.metricLbl}>{t.bestStreak}</Text>
            </View>
          </View>

          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>{t.consistency}</Text>
            <View style={styles.barsRow}>
              {weekBars.map((h, i) => (
                <View key={i} style={styles.barCol}>
                  <View style={styles.barTrack}>
                    <LinearGradient
                      colors={[colors.primary, colors.msViolet]}
                      style={[styles.barFill, { height: `${Math.round(h * 100)}%` }]}
                    />
                  </View>
                  <Text style={styles.barDay}>{t.dayShort[i]}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.insightCard}>
            <Text style={styles.insightTitle}>{t.insightTitle}</Text>
            <Text style={styles.insightBody}>{t.insightBody}</Text>
          </View>

          <Pressable
            style={styles.cta}
            onPress={() => navigation.navigate("Progress")}
          >
            <LinearGradient colors={[colors.primary, colors.msViolet]} style={styles.ctaInner}>
              <Text style={styles.ctaTxt}>{t.cta}</Text>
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
  headerTextBlock: { marginBottom: 16, zIndex: 1 },
  headerTitle: { color: colors.foreground, fontWeight: "800", fontSize: 20 },
  headerSub: { color: colors.mutedForeground, fontSize: 12, marginTop: 6 },
  heroCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 1,
  },
  heroRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  heroIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
  },
  heroLabel: { color: colors.mutedForeground, fontSize: 11 },
  heroValue: { color: colors.foreground, fontWeight: "800", fontSize: 22, marginTop: 4 },
  heroUnit: { fontSize: 12, fontWeight: "600", color: colors.mutedForeground },
  body: { paddingHorizontal: 20, paddingTop: 20 },
  metricsRow: { flexDirection: "row", gap: 10, marginBottom: 18 },
  metricCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  metricNum: { color: colors.foreground, fontWeight: "800", fontSize: 18, marginTop: 6 },
  metricLbl: { color: colors.mutedForeground, fontSize: 10, marginTop: 4, textAlign: "center" },
  chartCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chartTitle: { color: colors.foreground, fontWeight: "800", fontSize: 13, marginBottom: 16 },
  barsRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", height: 120, gap: 6 },
  barCol: { flex: 1, alignItems: "center", height: "100%", justifyContent: "flex-end" },
  barTrack: {
    width: "100%",
    maxWidth: 28,
    height: 96,
    borderRadius: 8,
    backgroundColor: colors.surfaceMuted,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  barFill: { width: "100%", borderRadius: 8, minHeight: 8 },
  barDay: { fontSize: 10, color: colors.mutedForeground, marginTop: 8, fontWeight: "700" },
  insightCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  insightTitle: { color: colors.foreground, fontWeight: "800", fontSize: 13, marginBottom: 8 },
  insightBody: { color: colors.mutedForeground, fontSize: 12, lineHeight: 18 },
  cta: { borderRadius: 18, overflow: "hidden", marginBottom: 8 },
  ctaInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
  },
  ctaTxt: { color: "#fff", fontWeight: "800", fontSize: 14 },
});
