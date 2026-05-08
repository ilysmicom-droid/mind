import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  CheckCircle,
  Zap,
  Shield,
  Download,
  WifiOff,
  Star,
} from "lucide-react-native";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { gradients, radii, spacing } from "../theme/tokens";

type Props = NativeStackScreenProps<RootStackParamList, "Paywall">;

const challengePerks = [
  { Icon: Zap, text: "Earn $15 back if you complete all 30 days" },
  { Icon: CheckCircle, text: "Daily guided sessions (3–20 min)" },
  { Icon: Star, text: "Full audio library access during challenge" },
];

const freedomPerks = [
  { Icon: Shield, text: "Zero streak pressure, practice anytime" },
  { Icon: Download, text: "Offline downloads for every session" },
  { Icon: WifiOff, text: "Ad-free, distraction-free experience" },
];

export default function PaywallScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const maxW = Math.min(width, 420);

  return (
    <View style={styles.shell}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollInner,
          { maxWidth: maxW, alignSelf: "center", width: "100%" },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.strip}>
          <LinearGradient colors={[...gradients.heroStrip]} style={StyleSheet.absoluteFill} />
          <View style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoLetter}>M</Text>
            </View>
            <Text style={styles.brand}>MindStake</Text>
          </View>
          <Text style={styles.tagline}>Choose your meditation journey</Text>
        </View>

        <View style={styles.cardsRow}>
          <View style={[styles.cardWrap, styles.cardAccentGold]}>
            <View style={styles.cardTagRow}>
              <Zap color={colors.msGold} size={14} />
              <Text style={styles.cardTagGold}>CHALLENGE</Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.labelMuted}>ENTRY FEE</Text>
              <Text style={styles.priceGold}>$9.99</Text>
              <Text style={styles.subMuted}>one-time</Text>

              <View style={[styles.rewardBox, styles.rewardBoxGold]}>
                <Text style={styles.rewardLabelDark}>WIN REWARD</Text>
                <Text style={styles.rewardAmtDark}>$15.00</Text>
                <Text style={styles.rewardSubDark}>Complete 30 days</Text>
              </View>

              <Text style={styles.quote}>
                &quot;Meditation is free if you are disciplined&quot;
              </Text>

              {challengePerks.map(({ Icon, text }, i) => (
                <View key={i} style={styles.perkRow}>
                  <Icon color={colors.msGold} size={14} />
                  <Text style={styles.perkText}>{text}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={[styles.cardWrap, styles.cardAccentViolet]}>
            <View style={styles.cardTagRow}>
              <Shield color={colors.primary} size={14} />
              <Text style={styles.cardTagViolet}>FREEDOM</Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.labelMuted}>MONTHLY</Text>
              <Text style={styles.priceViolet}>$12.99</Text>
              <Text style={styles.subMuted}>or $69.99/year</Text>

              <View style={[styles.rewardBox, styles.rewardBoxTint]}>
                <Text style={styles.rewardLabelDark}>SAVE BIG</Text>
                <Text style={styles.rewardAmtDark}>44% OFF</Text>
                <Text style={styles.rewardSubDark}>with annual plan</Text>
              </View>

              <Text style={styles.quote}>&quot;Zero pressure, infinite peace&quot;</Text>

              {freedomPerks.map(({ Icon, text }, i) => (
                <View key={i} style={styles.perkRow}>
                  <Icon color={colors.primary} size={14} />
                  <Text style={styles.perkText}>{text}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [styles.btnPrimary, pressed && { opacity: 0.92 }]}
          onPress={() => navigation.replace("Main")}
        >
          <LinearGradient colors={[...gradients.gold]} style={styles.btnGradient}>
            <Zap color="#fff" size={18} />
            <Text style={styles.btnText}>Start Challenge — $9.99</Text>
          </LinearGradient>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.btnPrimary, pressed && { opacity: 0.92 }]}
          onPress={() => navigation.replace("Main")}
        >
          <LinearGradient colors={[...gradients.primary]} style={styles.btnGradient}>
            <Shield color="#fff" size={18} />
            <Text style={styles.btnText}>Go Freedom — $12.99/mo</Text>
          </LinearGradient>
        </Pressable>

        <Pressable onPress={() => navigation.replace("Main")} style={styles.laterBtn}>
          <Text style={styles.laterText}>Maybe later</Text>
        </Pressable>

        <View style={styles.trustRow}>
          <Text style={styles.trust}>Secure Payments</Text>
          <Text style={styles.trust}>4.9 Rating</Text>
          <Text style={styles.trust}>Fair Play</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: colors.background },
  strip: {
    paddingTop: 44,
    paddingBottom: spacing.lg,
    marginHorizontal: -20,
    paddingHorizontal: 20,
    marginBottom: spacing.lg,
    alignSelf: "stretch",
    alignItems: "center",
    overflow: "hidden",
    borderBottomLeftRadius: radii.xl,
    borderBottomRightRadius: radii.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  scrollInner: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 },
  logoRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, zIndex: 1 },
  logoMark: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoLetter: { color: colors.primary, fontWeight: "800", fontSize: 17 },
  brand: { color: colors.foreground, fontWeight: "800", fontSize: 22, letterSpacing: 0.5 },
  tagline: {
    color: colors.mutedForeground,
    fontSize: 13,
    textAlign: "center",
    marginTop: spacing.sm,
    zIndex: 1,
  },
  cardsRow: { flexDirection: "row", gap: 10, marginBottom: 18 },
  cardWrap: {
    flex: 1,
    borderRadius: radii.lg,
    overflow: "hidden",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardAccentGold: { borderTopWidth: 3, borderTopColor: colors.msGold },
  cardAccentViolet: { borderTopWidth: 3, borderTopColor: colors.primary },
  cardTagRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: spacing.sm,
    backgroundColor: colors.backgroundElevated,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  cardTagGold: { color: colors.msGold, fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  cardTagViolet: { color: colors.primary, fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  cardBody: {
    padding: spacing.md,
  },
  labelMuted: {
    color: colors.mutedForeground,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    textAlign: "center",
    marginBottom: 4,
  },
  priceGold: {
    color: colors.msGold,
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
  },
  priceViolet: {
    color: colors.primary,
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
  },
  subMuted: { color: colors.mutedForeground, fontSize: 11, textAlign: "center", marginTop: 2 },
  rewardBox: { borderRadius: radii.md, padding: spacing.md, marginVertical: spacing.sm },
  rewardBoxGold: {
    backgroundColor: colors.msGoldLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rewardBoxTint: {
    backgroundColor: colors.surfaceTint,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rewardLabelDark: {
    color: colors.mutedForeground,
    fontSize: 10,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: 1,
  },
  rewardAmtDark: { color: colors.foreground, fontSize: 20, fontWeight: "800", textAlign: "center" },
  rewardSubDark: { color: colors.mutedForeground, fontSize: 11, textAlign: "center", marginTop: 2 },
  quote: {
    color: colors.mutedForeground,
    fontSize: 11,
    textAlign: "center",
    fontStyle: "italic",
    marginBottom: spacing.md,
    lineHeight: 16,
  },
  perkRow: { flexDirection: "row", gap: 8, alignItems: "flex-start", marginBottom: 8 },
  perkText: { flex: 1, color: colors.foreground, fontSize: 11, lineHeight: 16 },
  btnPrimary: { borderRadius: radii.lg, overflow: "hidden", marginBottom: 10 },
  btnGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    paddingHorizontal: 16,
  },
  btnText: { color: "#fff", fontWeight: "800", fontSize: 14 },
  laterBtn: { alignItems: "center", paddingVertical: 10 },
  laterText: { color: colors.mutedForeground, fontSize: 13 },
  trustRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 14,
    marginTop: 8,
  },
  trust: { color: colors.mutedForeground, fontSize: 10 },
});
