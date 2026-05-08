import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { CommonActions } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Shield,
  Zap,
  CheckCircle,
  XCircle,
  Download,
  WifiOff,
  Star,
  ArrowRight,
  ChevronLeft,
} from "lucide-react-native";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { gradients, radii, spacing } from "../theme/tokens";

type Props = NativeStackScreenProps<RootStackParamList, "Upgrade">;

const freedomFeatures = [
  { Icon: Shield, text: "Zero streak pressure — meditate anytime" },
  { Icon: Download, text: "Offline downloads for all sessions" },
  { Icon: WifiOff, text: "100% ad-free experience" },
  { Icon: Star, text: "Full premium audio library, 200+ sessions" },
];

export default function UpgradeScreen({ navigation }: Props) {
  const [selected, setSelected] = useState<"monthly" | "annual">("annual");

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.topBand}>
          <LinearGradient colors={[...gradients.heroStrip]} style={StyleSheet.absoluteFill} />
          <Pressable
            style={({ pressed }) => [styles.backRow, pressed && { opacity: 0.85 }]}
            onPress={() =>
              navigation.canGoBack() ? navigation.goBack() : navigation.replace("Main")
            }
          >
            <View style={styles.backBtn}>
              <ChevronLeft color={colors.foreground} size={22} />
            </View>
            <Text style={styles.backLbl}>Back</Text>
          </Pressable>
        </View>

        <View style={styles.warn}>
          <View style={styles.warnInner}>
            <View style={styles.warnTitleRow}>
              <XCircle color={colors.msDanger} size={22} />
              <Text style={styles.warnTitle}>Challenge Missed</Text>
            </View>
            <Text style={styles.warnSub}>
              You&apos;ve missed 2 days. Your streak is at risk.
            </Text>
          </View>
        </View>

        <Text style={styles.headline}>Too hard to keep up?</Text>
        <Text style={styles.sub}>
          Upgrade to <Text style={styles.freedom}>Freedom Mode</Text> and enjoy meditation without
          the stress of streaks.
        </Text>

        <View style={styles.promo}>
          <View>
            <Text style={styles.promoTitle}>50% OFF — Today Only</Text>
            <Text style={styles.promoSub}>Exclusive offer for challenge participants</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.wasPrice}>$12.99/mo</Text>
            <Text style={styles.nowPrice}>$6.49/mo</Text>
          </View>
        </View>

        <View style={styles.planRow}>
          <Pressable
            style={[
              styles.planCard,
              selected === "annual" ? styles.planOn : styles.planOff,
            ]}
            onPress={() => setSelected("annual")}
          >
            <View style={[styles.pill, styles.pillGold]}>
              <Text style={styles.pillTxtGold}>BEST VALUE</Text>
            </View>
            <Text style={styles.planPrice}>$34.99</Text>
            <Text style={styles.planLbl}>per year</Text>
            <Text style={styles.planHint}>≈ $2.92/mo</Text>
          </Pressable>

          <Pressable
            style={[
              styles.planCard,
              selected === "monthly" ? styles.planOn : styles.planOff,
            ]}
            onPress={() => setSelected("monthly")}
          >
            <View style={[styles.pill, styles.pillMuted]}>
              <Text style={styles.pillTxtMuted}>FLEXIBLE</Text>
            </View>
            <Text style={styles.planPrice}>$6.49</Text>
            <Text style={styles.planLbl}>per month</Text>
            <Text style={[styles.planHint, styles.planStrike]}>$12.99</Text>
          </Pressable>
        </View>

        <View style={styles.featureBox}>
          {freedomFeatures.map(({ Icon, text }, i) => (
            <View key={i} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Icon color={colors.primary} size={16} />
              </View>
              <Text style={styles.featureTxt}>{text}</Text>
              <CheckCircle color={colors.msSuccess} size={18} />
            </View>
          ))}
        </View>

        <Pressable
          style={styles.primaryBtn}
          onPress={() => navigation.replace("Main")}
        >
          <LinearGradient colors={[...gradients.primary]} style={styles.primaryInner}>
            <Shield color="#fff" size={18} />
            <Text style={styles.primaryTxt}>
              {selected === "annual"
                ? "Upgrade to Freedom — $34.99/yr"
                : "Upgrade to Freedom — $6.49/mo"}
            </Text>
            <ArrowRight color="rgba(255,255,255,0.65)" size={18} />
          </LinearGradient>
        </Pressable>

        <Pressable
          style={styles.secondaryBtn}
          onPress={() =>
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [
                  {
                    name: "Main",
                    state: {
                      routes: [
                        { name: "Home" },
                        { name: "Progress" },
                        { name: "Meditate" },
                        { name: "Stats" },
                        { name: "Profile" },
                      ],
                      index: 2,
                    },
                  },
                ],
              })
            )
          }
        >
          <Zap color={colors.msGold} size={16} />
          <Text style={styles.secondaryTxt}>Keep trying the challenge</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  topBand: {
    paddingTop: 48,
    paddingBottom: spacing.md,
    marginHorizontal: -20,
    paddingHorizontal: 20,
    marginBottom: spacing.sm,
    borderBottomLeftRadius: radii.xl,
    borderBottomRightRadius: radii.xl,
    overflow: "hidden",
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  backRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    zIndex: 1,
  },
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
  backLbl: { color: colors.foreground, fontSize: 14, fontWeight: "700" },
  warn: { alignItems: "center", marginBottom: 22 },
  warnInner: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: 400,
    width: "100%",
  },
  warnTitleRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 6 },
  warnTitle: { color: colors.foreground, fontWeight: "800", fontSize: 14 },
  warnSub: { color: colors.mutedForeground, fontSize: 12, textAlign: "center", lineHeight: 17 },
  headline: {
    color: colors.foreground,
    fontWeight: "800",
    fontSize: 22,
    textAlign: "center",
    marginBottom: 10,
  },
  sub: {
    color: colors.mutedForeground,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 22,
    paddingHorizontal: 6,
  },
  freedom: { color: colors.primary, fontWeight: "800" },
  promo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: 20,
    backgroundColor: colors.msGoldLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  promoTitle: { color: colors.foreground, fontWeight: "800", fontSize: 16 },
  promoSub: { color: colors.mutedForeground, fontSize: 12, marginTop: 4 },
  wasPrice: { color: colors.mutedForeground, fontSize: 12, textDecorationLine: "line-through" },
  nowPrice: { color: colors.msGold, fontWeight: "800", fontSize: 22 },
  planRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
  planCard: {
    flex: 1,
    borderRadius: radii.lg,
    padding: 14,
    alignItems: "center",
    backgroundColor: colors.card,
  },
  planOn: {
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.backgroundElevated,
  },
  planOff: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginBottom: 10 },
  pillGold: { backgroundColor: colors.msGoldLight, borderWidth: 1, borderColor: colors.border },
  pillTxtGold: { fontSize: 8, fontWeight: "800", color: colors.msGold },
  pillMuted: { backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.border },
  pillTxtMuted: { fontSize: 8, fontWeight: "800", color: colors.mutedForeground },
  planPrice: { color: colors.foreground, fontWeight: "800", fontSize: 20 },
  planLbl: { color: colors.mutedForeground, fontSize: 10, marginTop: 4 },
  planHint: { color: colors.msGold, fontSize: 10, fontWeight: "800", marginTop: 6 },
  planStrike: { textDecorationLine: "line-through", opacity: 0.55 },
  featureBox: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: 16,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
  },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  featureIcon: {
    width: 32,
    height: 32,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceTint,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  featureTxt: { flex: 1, color: colors.foreground, fontSize: 13 },
  primaryBtn: { borderRadius: radii.lg, overflow: "hidden", marginBottom: 12 },
  primaryInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    paddingHorizontal: 12,
  },
  primaryTxt: { color: "#fff", fontWeight: "800", fontSize: 13, flex: 1, textAlign: "center" },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryTxt: { color: colors.mutedForeground, fontSize: 13 },
});
