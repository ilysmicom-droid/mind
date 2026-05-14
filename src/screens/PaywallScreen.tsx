import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  Animated,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  Zap,
  Gift,
  Crown,
  Target,
  Flame,
  TrendingUp,
  Star,
  Lock,
  Sparkles,
} from "lucide-react-native";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { gradients, radii, spacing } from "../theme/tokens";
import { useEffect, useRef } from "react";
import { useLocale } from "../i18n/LocaleContext";
import { paywallStrings } from "../i18n/strings";

type Props = NativeStackScreenProps<RootStackParamList, "Paywall">;

// 轮播组件
function WinnerCarousel() {
  const { locale } = useLocale();
  const allWinners = paywallStrings[locale].winners;
  const scrollY = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef<any>(null);
  const winnerCount = allWinners.length;

  useEffect(() => {
    const duration = 3000;
    let offset = 0;
    
    const interval = setInterval(() => {
      offset = (offset + 1) % winnerCount;
      scrollViewRef.current?.scrollTo({ y: offset * 50, animated: true });
    }, duration);

    return () => clearInterval(interval);
  }, [winnerCount]);

  return (
    <View style={carouselStyles.container}>
      <Animated.ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
        style={carouselStyles.scrollView}
        contentContainerStyle={carouselStyles.content}
      >
        {allWinners.map((w, i) => (
          <View key={i} style={carouselStyles.row}>
            <View style={carouselStyles.left}>
              <Text style={carouselStyles.emoji}>🎉</Text>
              <Text style={carouselStyles.name}>{w.name}</Text>
            </View>
            <View style={carouselStyles.right}>
              <Text style={carouselStyles.status}>{w.status}</Text>
              <Text style={carouselStyles.time}>{w.time}</Text>
            </View>
          </View>
        ))}
      </Animated.ScrollView>
    </View>
  );
}

const carouselStyles = StyleSheet.create({
  container: {
    height: 150,
    overflow: "hidden",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingVertical: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 50,
    paddingHorizontal: 4,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  emoji: {
    fontSize: 18,
  },
  name: {
    color: colors.foreground,
    fontSize: 13,
    fontWeight: "600",
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  amount: {
    color: colors.msSuccess,
    fontSize: 14,
    fontWeight: "800",
  },
  status: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: "800",
  },
  time: {
    color: colors.mutedForeground,
    fontSize: 11,
  },
});

export default function PaywallScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const maxW = Math.min(width, 420);
  const { locale } = useLocale();
  const pw = paywallStrings[locale];
  const socialProof = pw.socialProof;

  return (
    <View style={styles.shell}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollInner,
          { maxWidth: maxW, alignSelf: "center", width: "100%" },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ========== 超级震撼Hero区：30天自律挑战 ========== */}
        <View style={styles.heroSection}>
          <LinearGradient
            colors={["#FF1744", "#FF5722", "#FF9800", "#FFD54F"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          
          {/* 爆炸光晕效果 */}
          <View style={styles.glowOrb1} />
          <View style={styles.glowOrb2} />
          <View style={styles.glowOrb3} />
          
          {/* 顶部标签 */}
          <View style={styles.topBadge}>
            <Sparkles color="#FFD700" size={14} fill="#FFD700" />
            <Text style={styles.topBadgeText}>{pw.topBadge}</Text>
          </View>

          {/* Logo */}
          <View style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Crown color="#fff" size={28} fill="#FFD700" />
            </View>
            <Text style={styles.brand}>MindStake</Text>
          </View>

          {/* ========== 核心爆炸区 ========== */}
          <View style={styles.boomSection}>
            <Text style={styles.boomTitle}>{pw.boomTitle}</Text>
            
            {/* 修复换行问题 - 使用固定宽度 */}
            <View style={styles.boomCompare}>
              <View style={styles.compareLeft}>
                <Text style={styles.compareLabel}>{pw.feeLabel}</Text>
                <View style={styles.feeBadge}>
                  <Text style={styles.feeAmount} numberOfLines={1}>$0.99</Text>
                </View>
                <Text style={styles.compareNote}>{pw.feeNote}</Text>
              </View>

              <View style={styles.compareArrow}>
                <Zap color="#FFD700" size={40} fill="#FFD700" />
              </View>

              <View style={styles.compareRight}>
                <Text style={styles.compareLabel}>{pw.rewardLabel}</Text>
                <View style={styles.prizeBadge}>
                  <Text style={styles.prizeAmount} numberOfLines={1}>$299</Text>
                </View>
                <Text style={styles.compareNote}>{pw.rewardNote}</Text>
              </View>
            </View>

            {/* ROI超级大字 */}
            <View style={styles.roiSection}>
              <Text style={styles.roiBigText}>30</Text>
              <View style={styles.roiRight}>
                <Text style={styles.roiUnit}>{pw.roiUnit}</Text>
                <Text style={styles.roiLabel}>{pw.roiLabel}</Text>
              </View>
            </View>

            <View style={styles.roiTagline}>
              <Target color="#fff" size={16} />
              <Text style={styles.roiTaglineText}>{pw.roiTagline}</Text>
            </View>
          </View>

          {/* 规则展示 */}
          <View style={styles.ruleBar}>
            <View style={styles.ruleItem}>
              <Text style={styles.ruleEmoji}>📅</Text>
              <Text style={styles.ruleText}>{pw.rule1}</Text>
            </View>
            <View style={styles.ruleDivider} />
            <View style={styles.ruleItem}>
              <Text style={styles.ruleEmoji}>⏱️</Text>
              <Text style={styles.ruleText}>{pw.rule2}</Text>
            </View>
            <View style={styles.ruleDivider} />
            <View style={styles.ruleItem}>
              <Text style={styles.ruleEmoji}>💰</Text>
              <Text style={styles.ruleText}>{pw.rule3}</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          {/* ========== 挑战完成播报 ========== */}
          <View style={styles.winnerSection}>
            <View style={styles.winnerHeader}>
              <Flame color={colors.primary} size={18} />
              <Text style={styles.winnerTitle}>{pw.winnerTitle}</Text>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
            
            <WinnerCarousel />
          </View>

          {/* ========== 真实用户评价 ========== */}
          <View style={styles.reviewSection}>
            <View style={styles.reviewHeader}>
              <Star color={colors.gold} size={16} fill={colors.gold} />
              <Text style={styles.reviewTitle}>{pw.reviewsTitle}</Text>
            </View>
            {socialProof.map((r, i) => (
              <View key={i} style={styles.reviewCard}>
                <Image
                  source={{ uri: `https://api.dicebear.com/9.x/lorelei/png?seed=${r.avatar}&backgroundColor=c1e1c1` }}
                  style={styles.reviewAvatarImage}
                />
                <View style={styles.reviewContent}>
                  <Text style={styles.reviewName}>{r.name}</Text>
                  <Text style={styles.reviewText}>{r.text}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* ========== 如何参与 ========== */}
          <View style={styles.stepsCard}>
            <Text style={styles.stepsTitle}>{pw.stepsTitle}</Text>
            <View style={styles.stepsList}>
              <View style={styles.stepItem}>
                <View style={[styles.stepCircle, { backgroundColor: colors.primary }]}>
                  <Text style={styles.stepCircleText}>1</Text>
                </View>
                <View style={styles.stepInfo}>
                  <Text style={styles.stepTitle}>{pw.step1Title}</Text>
                  <Text style={styles.stepDesc}>{pw.step1Desc}</Text>
                </View>
              </View>
              <View style={styles.stepConnector} />
              <View style={styles.stepItem}>
                <View style={[styles.stepCircle, { backgroundColor: colors.luckyOrange }]}>
                  <Text style={styles.stepCircleText}>2</Text>
                </View>
                <View style={styles.stepInfo}>
                  <Text style={styles.stepTitle}>{pw.step2Title}</Text>
                  <Text style={styles.stepDesc}>{pw.step2Desc}</Text>
                </View>
              </View>
              <View style={styles.stepConnector} />
              <View style={styles.stepItem}>
                <View style={[styles.stepCircle, { backgroundColor: colors.gold }]}>
                  <Text style={styles.stepCircleText}>3</Text>
                </View>
                <View style={styles.stepInfo}>
                  <Text style={styles.stepTitle}>{pw.step3Title}</Text>
                  <Text style={styles.stepDesc}>{pw.step3Desc}</Text>
                </View>
              </View>
            </View>
          </View>


          {/* ========== 主CTA按钮 ========== */}
          <Pressable
            style={({ pressed }) => [
              styles.ctaBtn,
              pressed && { opacity: 0.92, transform: [{ scale: 0.98 }] },
            ]}
            onPress={() => navigation.replace("Main")}
          >
            <LinearGradient colors={[...gradients.primary]} style={styles.ctaGradient}>
              <Gift color="#fff" size={28} />
              <Text style={styles.ctaText}>{pw.cta}</Text>
            </LinearGradient>
          </Pressable>

          <Text style={styles.ctaHint}>{pw.ctaSub}</Text>

          {/* 底部信任标志 */}
          <View style={styles.trustRow}>
            <View style={styles.trustItem}>
              <Star color={colors.gold} size={14} fill={colors.gold} />
              <Text style={styles.trust}>{pw.trustPay}</Text>
            </View>
            <View style={styles.trustItem}>
              <Lock color={colors.mutedForeground} size={12} />
              <Text style={styles.trust}>{pw.trustPrivacy}</Text>
            </View>
            <View style={styles.trustItem}>
              <TrendingUp color={colors.msSuccess} size={14} />
              <Text style={styles.trust}>{pw.trustPayout}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: colors.background },
  scrollInner: { paddingHorizontal: 20, paddingTop: 0, paddingBottom: 40 },
  
  // ========== 震撼Hero区 ==========
  heroSection: {
    paddingTop: 44,
    paddingBottom: 28,
    marginHorizontal: -20,
    paddingHorizontal: 20,
    marginBottom: 24,
    alignSelf: "stretch",
    alignItems: "center",
    overflow: "hidden",
    borderBottomLeftRadius: radii.xxl,
    borderBottomRightRadius: radii.xxl,
    position: "relative",
  },
  glowOrb1: {
    position: "absolute",
    top: 60,
    right: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  glowOrb2: {
    position: "absolute",
    bottom: 40,
    left: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  glowOrb3: {
    position: "absolute",
    top: 150,
    left: "30%",
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255,215,0,0.3)",
  },
  topBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(0,0,0,0.25)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
    zIndex: 1,
  },
  topBadgeText: { color: "#FFD700", fontSize: 12, fontWeight: "800" },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
    zIndex: 1,
  },
  logoMark: {
    width: 56,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: "rgba(0,0,0,0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFD700",
  },
  brand: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 32,
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  
  // ========== 爆炸卖点区 ==========
  boomSection: {
    alignItems: "center",
    width: "100%",
    zIndex: 1,
  },
  boomTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 20,
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  boomCompare: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginBottom: 20,
    width: "100%",
    paddingHorizontal: 8,
  },
  compareLeft: { 
    alignItems: "center", 
    flex: 1,
    maxWidth: 140,
  },
  compareLabel: { 
    color: "rgba(255,255,255,0.85)", 
    fontSize: 14, 
    fontWeight: "600", 
    marginBottom: 8 
  },
  feeBadge: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: "#FFD700",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 100,
  },
  feeAmount: { 
    color: colors.primary, 
    fontSize: 32, 
    fontWeight: "900",
    includeFontPadding: false,
  },
  compareNote: { color: "rgba(255,255,255,0.75)", fontSize: 11, marginTop: 6 },
  compareArrow: { alignItems: "center" },
  compareRight: { 
    alignItems: "center", 
    flex: 1,
    maxWidth: 140,
  },
  prizeBadge: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 100,
  },
  prizeAmount: { 
    color: "#8B4513", 
    fontSize: 32, 
    fontWeight: "900",
    includeFontPadding: false,
  },
  
  // ========== ROI大字区 ==========
  roiSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.25)",
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 20,
    marginBottom: 12,
    gap: 12,
  },
  roiBigText: {
    color: "#FFD700",
    fontSize: 64,
    fontWeight: "900",
    textShadowColor: "rgba(255,215,0,0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  roiRight: { alignItems: "flex-start" },
  roiUnit: { color: "#fff", fontSize: 28, fontWeight: "900" },
  roiLabel: { color: "rgba(255,255,255,0.8)", fontSize: 14, fontWeight: "700" },
  roiTagline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    marginTop: 8,
  },
  roiTaglineText: { color: "#fff", fontSize: 15, fontWeight: "800" },
  
  // ========== 规则条 ==========
  ruleBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.95)",
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#FFD700",
    zIndex: 1,
    width: "100%",
    justifyContent: "space-around",
  },
  ruleItem: { alignItems: "center" },
  ruleEmoji: { fontSize: 20, marginBottom: 4 },
  ruleText: { color: colors.foreground, fontSize: 12, fontWeight: "700" },
  ruleDivider: { width: 1, height: 30, backgroundColor: colors.goldLight },
  
  // ========== 主体内容 ==========
  body: {},
  
  // ========== 挑战完成播报 ==========
  winnerSection: {
    backgroundColor: "#fff",
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: colors.goldLight,
  },
  winnerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  winnerTitle: { color: colors.foreground, fontSize: 15, fontWeight: "800", flex: 1 },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  liveText: { color: colors.primary, fontSize: 10, fontWeight: "800" },
  
  // ========== 用户评价 ==========
  reviewSection: {
    backgroundColor: "#fff",
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: colors.goldLight,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  reviewTitle: { color: colors.foreground, fontSize: 15, fontWeight: "800" },
  reviewCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceMuted,
  },
  reviewAvatar: { fontSize: 28 },
  reviewAvatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  reviewContent: { flex: 1 },
  reviewName: { color: colors.foreground, fontSize: 13, fontWeight: "700" },
  reviewText: { color: colors.mutedForeground, fontSize: 12, marginTop: 2 },
  
  // ========== 参与步骤 ==========
  stepsCard: {
    backgroundColor: "#fff",
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: colors.goldLight,
  },
  stepsTitle: { color: colors.foreground, fontSize: 16, fontWeight: "800", marginBottom: 16, textAlign: "center" },
  stepsList: { alignItems: "center" },
  stepItem: { flexDirection: "row", alignItems: "center", gap: 14, width: "100%" },
  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  stepCircleText: { color: "#fff", fontSize: 16, fontWeight: "900" },
  stepInfo: { flex: 1 },
  stepTitle: { color: colors.foreground, fontSize: 14, fontWeight: "800" },
  stepDesc: { color: colors.mutedForeground, fontSize: 12, marginTop: 2 },
  stepConnector: {
    width: 2,
    height: 20,
    backgroundColor: colors.goldLight,
    marginLeft: 17,
    marginVertical: 6,
  },
  
  // ========== 主CTA ==========
  ctaBtn: {
    borderRadius: radii.lg,
    overflow: "hidden",
    marginBottom: 12,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  ctaGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  ctaText: { color: "#fff", fontWeight: "900", fontSize: 20 },
  ctaHint: {
    textAlign: "center",
    color: colors.mutedForeground,
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 20,
  },
  
  // ========== 底部信任 ==========
  trustRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 20,
  },
  trustItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  trust: { color: colors.mutedForeground, fontSize: 12, fontWeight: "600" },
});
