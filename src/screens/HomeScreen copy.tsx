import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Dimensions,
  Image,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  interpolate,
  Easing,
  runOnJS,
  FadeIn,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  Flame,
  Play,
  Bell,
  Crown,
  BarChart2,
  ChevronRight,
  Sun,
  Moon,
  Wind,
  Heart,
  Sparkles,
  Zap,
} from "lucide-react-native";
import type { MainTabParamList } from "../navigation/types";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { gradients, radii, spacing } from "../theme/tokens";
import { storage } from "../utils/storage";
import { useSession } from "../context/SessionContext";
import { useLocale } from "../i18n/LocaleContext";
import { upgradeStrings } from "../i18n/strings";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

function checkinStreakFromDates(checkins: string[]): number {
  if (checkins.length === 0) return 0;
  const sorted = [...checkins].sort().reverse();
  let count = 0;
  const cur = new Date();
  const toDateStr = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  for (const ds of sorted) {
    if (ds === toDateStr(cur)) {
      count++;
      cur.setDate(cur.getDate() - 1);
    } else break;
  }
  return count;
}

// Poster-style design constants
const POSTER = {
  gradientStart: "#0f0c29",
  gradientMid: "#302b63",
  gradientEnd: "#24243e",
  cardBg: "rgba(255, 255, 255, 0.08)",
  cardBorder: "rgba(255, 255, 255, 0.12)",
  accent: "#a78bfa", // Soft purple accent
  accentSecondary: "#f0abfc", // Soft pink accent
  textPrimary: "#ffffff",
  textSecondary: "rgba(255, 255, 255, 0.7)",
  textMuted: "rgba(255, 255, 255, 0.5)",
};

export default function HomeScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const rootNav = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
  const { isParticipant, isVIP, challengeProgress, user, setParticipant } = useSession();
  const { home: h, locale } = useLocale();
  const insets = useSafeAreaInsets();

  const [homeStats, setHomeStats] = useState({ streak: 0 });

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void (async () => {
        const checkins = await storage.getCheckins();
        if (!alive) return;
        setHomeStats({
          streak: checkinStreakFromDates(checkins),
        });
      })();
      return () => {
        alive = false;
      };
    }, []),
  );

  const handleJoin = useCallback(() => {
    const u = upgradeStrings[locale];
    if (!user) {
      Alert.alert(u.needLoginTitle, u.needLoginBody, [
        { text: u.cancel, style: "cancel" },
        { text: u.goLogin, onPress: () => rootNav?.navigate("Login") },
      ]);
      return;
    }
    void setParticipant(true);
  }, [rootNav, user, setParticipant, locale]);

  // ========== PARTICIPANT VERSION - Elegant & Calm ==========
  if (isParticipant) {
    const completionPct = Math.min(100, Math.round((challengeProgress.lastCheckInDay / 30) * 100));
    const dayForSession = Math.max(1, challengeProgress.currentDay);
    const earningsDisplay = isVIP ? "$299" : "$0";
    const sessionPhaseText = h.sessionPhase.replace("{n}", String(dayForSession));

    return (
      <View style={styles.posterRoot}>
        <LinearGradient
          colors={[POSTER.gradientStart, POSTER.gradientMid, POSTER.gradientEnd]}
          style={StyleSheet.absoluteFill}
        />
        
        {/* Decorative elements */}
        <View style={styles.decorOrb1} />
        <View style={styles.decorOrb2} />
        
        <ScrollView
          style={styles.posterScroll}
          contentContainerStyle={[
            styles.posterScrollContent,
            { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 20) },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.posterHeader}>
            <View>
              <Text style={styles.posterGreeting}>{h.greeting}</Text>
              <Text style={styles.posterName}>
                {isVIP ? h.participantWelcomeVip : h.participantWelcome}
              </Text>
            </View>
            <Pressable
              style={({ pressed }) => [
                styles.posterIconBtn,
                pressed && { opacity: 0.7 },
              ]}
              onPress={() => rootNav?.navigate("Notifications")}
            >
              <Bell color={POSTER.textPrimary} size={22} />
              <View style={styles.posterBadge} />
            </Pressable>
          </Animated.View>

          {/* VIP Ribbon */}
          {isVIP && (
            <Animated.View entering={FadeInDown.delay(200)} style={styles.posterVipRibbon}>
              <Crown color={POSTER.accentSecondary} size={16} />
              <Text style={styles.posterVipText}>
                {h.participantVipRibbon} — {h.participantVipUnlocked}
              </Text>
            </Animated.View>
          )}

          {/* Main Hero Card */}
          <Animated.View 
            entering={FadeInDown.delay(300)} 
            style={styles.posterHeroCard}
          >
            <LinearGradient
              colors={[POSTER.cardBg, "rgba(167, 139, 250, 0.15)"]}
              style={styles.posterHeroCardGradient}
            />
            <View style={styles.posterHeroContent}>
              <View style={styles.posterDayRing}>
                <Text style={styles.posterDayLabel}>{h.participantHeroLabel}</Text>
                <Text style={styles.posterDayNumber}>{dayForSession}</Text>
                <Text style={styles.posterDayCaption}>
                  {h.participantHeroCaption.replace("{n}", String(dayForSession))}
                </Text>
              </View>
              
              <Text style={styles.posterPhase}>{sessionPhaseText}</Text>
            </View>
          </Animated.View>

          {/* Stats Cards Row */}
          <Animated.View entering={FadeInDown.delay(400)} style={styles.posterStatsRow}>
            <View style={styles.posterStatCard}>
              <Flame color={POSTER.accentSecondary} size={20} />
              <Text style={styles.posterStatNumber}>{homeStats.streak}</Text>
              <Text style={styles.posterStatLabel}>{h.statStreak}</Text>
            </View>
            <View style={styles.posterStatCard}>
              <Sparkles color={POSTER.accent} size={20} />
              <Text style={styles.posterStatNumber}>{completionPct}%</Text>
              <Text style={styles.posterStatLabel}>{h.statCompletion}</Text>
            </View>
            <View style={styles.posterStatCard}>
              <Crown color={POSTER.accentSecondary} size={20} />
              <Text style={styles.posterStatNumber}>{earningsDisplay}</Text>
              <Text style={styles.posterStatLabel}>{h.statEarnings}</Text>
            </View>
          </Animated.View>

          {/* CTA Button */}
          <Animated.View entering={FadeInDown.delay(500)}>
            <Pressable
              style={({ pressed }) => [
                styles.posterCtaBtn,
                pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
              ]}
              onPress={() => navigation.navigate("Meditate")}
            >
              <LinearGradient
                colors={[POSTER.accent, POSTER.accentSecondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.posterCtaGradient}
              />
              <View style={styles.posterCtaContent}>
                <View style={styles.posterPlayBtn}>
                  <Play color="#fff" size={24} fill="#fff" />
                </View>
                <View style={styles.posterCtaText}>
                  <Text style={styles.posterCtaTitle}>{h.sessionTitle}</Text>
                  <Text style={styles.posterCtaSub}>{h.sessionSub}</Text>
                </View>
                <ChevronRight color="rgba(255,255,255,0.7)" size={20} />
              </View>
            </Pressable>
          </Animated.View>

          {/* Secondary Button */}
          <Animated.View entering={FadeInDown.delay(600)}>
            <Pressable
              style={({ pressed }) => [
                styles.posterSecondaryBtn,
                pressed && { opacity: 0.8 },
              ]}
              onPress={() => navigation.navigate("Stats")}
            >
              <BarChart2 color={POSTER.accent} size={20} />
              <Text style={styles.posterSecondaryBtnText}>{h.participantGoStats}</Text>
            </Pressable>
          </Animated.View>

          {/* Hint Text */}
          {isVIP ? (
            <Animated.Text entering={FadeInDown.delay(700)} style={styles.posterHint}>
              {h.participantVipPerkLine}
            </Animated.Text>
          ) : (
            <Animated.Text entering={FadeInDown.delay(700)} style={styles.posterHint}>
              {h.participantVipHint}
            </Animated.Text>
          )}
        </ScrollView>
      </View>
    );
  }

  // ========== NON-PARTICIPANT VERSION - Inviting Poster Style ==========
  return (
    <View style={styles.posterRoot}>
      <LinearGradient
        colors={[POSTER.gradientStart, POSTER.gradientMid, POSTER.gradientEnd]}
        style={StyleSheet.absoluteFill}
      />
      
      {/* Decorative orbs */}
      <View style={styles.decorOrb1} />
      <View style={styles.decorOrb2} />
      <View style={styles.decorOrb3} />
      
      <ScrollView
        style={styles.posterScroll}
        contentContainerStyle={[
          styles.posterScrollContent,
          { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 20) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100)} style={styles.posterHeader}>
          <View>
            <Text style={styles.posterGreeting}>{h.greeting}</Text>
            <Text style={styles.posterName}>{h.newbieName}</Text>
          </View>
          <Pressable
            style={({ pressed }) => [
              styles.posterIconBtn,
              pressed && { opacity: 0.7 },
            ]}
            onPress={() => rootNav?.navigate("Notifications")}
          >
            <Bell color={POSTER.textPrimary} size={22} />
            <View style={styles.posterBadge} />
          </Pressable>
        </Animated.View>

        {/* Main Hero Card - Poster Style */}
        <Animated.View 
          entering={FadeInDown.delay(200)} 
          style={styles.posterMainCard}
        >
          <LinearGradient
            colors={["rgba(167, 139, 250, 0.25)", "rgba(240, 171, 252, 0.15)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.posterMainCardGradient}
          />
          
          {/* Icon */}
          <View style={styles.posterMainIcon}>
            <Wind color={POSTER.textPrimary} size={48} />
          </View>
          
          <Text style={styles.posterMainTitle}>{h.joinPromoTitle}</Text>
          <Text style={styles.posterMainSub}>{h.joinPromoSub}</Text>
          
          {/* Stats Row */}
          <View style={styles.posterMainStats}>
            <View style={styles.posterMainStatItem}>
              <Text style={styles.posterMainStatNum}>$0.99</Text>
              <Text style={styles.posterMainStatLabel}>{h.entryFeeLabel}</Text>
            </View>
            <View style={styles.posterMainStatDivider} />
            <View style={styles.posterMainStatItem}>
              <Text style={styles.posterMainStatNum}>$299</Text>
              <Text style={styles.posterMainStatLabel}>{h.prizeLabel}</Text>
            </View>
            <View style={styles.posterMainStatDivider} />
            <View style={styles.posterMainStatItem}>
              <Text style={styles.posterMainStatNum}>30</Text>
              <Text style={styles.posterMainStatLabel}>Days</Text>
            </View>
          </View>
        </Animated.View>

        {/* Value Props */}
        <Animated.View entering={FadeInDown.delay(300)} style={styles.posterValueSection}>
          <Text style={styles.posterValueTitle}>{h.benefitMiss}</Text>
          <View style={styles.posterValueRow}>
            <Heart color={POSTER.accentSecondary} size={16} />
            <Text style={styles.posterValueText}>{h.benefitFull}</Text>
          </View>
          <View style={styles.posterValueRow}>
            <Sparkles color={POSTER.accentSecondary} size={16} />
            <Text style={styles.posterValueText}>{h.benefitChallenger}</Text>
          </View>
        </Animated.View>

        {/* CTA Button */}
        <Animated.View entering={FadeInDown.delay(400)}>
          <Pressable
            style={({ pressed }) => [
              styles.posterJoinBtn,
              pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
            ]}
            onPress={handleJoin}
          >
            <LinearGradient
              colors={[POSTER.accent, POSTER.accentSecondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.posterJoinGradient}
            />
            <View style={styles.posterJoinContent}>
              <Flame color="#fff" size={22} fill="#fff" />
              <Text style={styles.posterJoinText}>{h.joinButton}</Text>
            </View>
          </Pressable>
        </Animated.View>

        {/* Price Line */}
        <Animated.View entering={FadeInDown.delay(500)} style={styles.posterPriceRow}>
          <Text style={styles.posterPriceLabel}>{h.priceOnly}</Text>
          <Text style={styles.posterPriceAmount}>$0.99</Text>
          <Text style={styles.posterPriceOriginal}>$9.99</Text>
        </Animated.View>

        {/* ROI Banner */}
        <Animated.View entering={FadeInDown.delay(600)} style={styles.posterRoiBanner}>
          <View style={styles.posterRoiLeft}>
            <Zap color={POSTER.accentSecondary} size={18} />
          </View>
          <View style={styles.posterRoiRight}>
            <Text style={styles.posterRoiText}>{h.roiLine1}</Text>
            <Text style={styles.posterRoiSub}>{h.roiLine2}</Text>
          </View>
        </Animated.View>

        {/* Testimonials */}
        <Animated.View entering={FadeInDown.delay(700)} style={styles.posterTestimonialSection}>
          <Text style={styles.posterSectionTitle}>{h.socialTitle}</Text>
          
          <View style={styles.posterTestimonialCard}>
            <Image
              source={{ uri: "https://api.dicebear.com/9.x/lorelei/png?seed=Emily&backgroundColor=c1e1c1" }}
              style={styles.posterTestimonialAvatar}
            />
            <View style={styles.posterTestimonialContent}>
              <View style={styles.posterTestimonialHeader}>
                <Text style={styles.posterTestimonialName}>Emily R.</Text>
                <View style={styles.posterStars}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Text key={i} style={styles.posterStar}>★</Text>
                  ))}
                </View>
              </View>
              <Text style={styles.posterTestimonialText}>{h.testimonial1Body}</Text>
              <View style={styles.posterTestimonialStats}>
                <Text style={styles.posterTestimonialStat}>
                  🔥 {h.testimonial1Streak}
                </Text>
                <Text style={styles.posterTestimonialStat}>
                  ✨ {h.testimonial1Reward}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.posterTestimonialCard}>
            <Image
              source={{ uri: "https://api.dicebear.com/9.x/lorelei/png?seed=Marcus&backgroundColor=ffd5dc" }}
              style={styles.posterTestimonialAvatar}
            />
            <View style={styles.posterTestimonialContent}>
              <View style={styles.posterTestimonialHeader}>
                <Text style={styles.posterTestimonialName}>Marcus T.</Text>
                <View style={styles.posterStars}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Text key={i} style={styles.posterStar}>★</Text>
                  ))}
                </View>
              </View>
              <Text style={styles.posterTestimonialText}>{h.testimonial2Body}</Text>
              <View style={styles.posterTestimonialStats}>
                <Text style={styles.posterTestimonialStat}>
                  🔥 {h.testimonial2Streak}
                </Text>
                <Text style={styles.posterTestimonialStat}>
                  ✨ {h.testimonial2Reward}
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Challenge Preview Cards */}
        <Animated.View entering={FadeInDown.delay(800)} style={styles.posterPreviewSection}>
          <Text style={styles.posterSectionTitle}>{h.lockedSectionTitle}</Text>
          
          <View style={styles.posterPreviewCard}>
            <View style={styles.posterPreviewIcon}>
              <Sun color={POSTER.accent} size={24} />
            </View>
            <View style={styles.posterPreviewContent}>
              <Text style={styles.posterPreviewTitle}>{h.locked1Title}</Text>
              <Text style={styles.posterPreviewSub}>{h.locked1Sub}</Text>
              <Text style={styles.posterPreviewReward}>{h.locked1Reward}</Text>
            </View>
          </View>

          <View style={styles.posterPreviewCard}>
            <View style={styles.posterPreviewIcon}>
              <Moon color={POSTER.accentSecondary} size={24} />
            </View>
            <View style={styles.posterPreviewContent}>
              <Text style={styles.posterPreviewTitle}>{h.locked2Title}</Text>
              <Text style={styles.posterPreviewSub}>{h.locked2Sub}</Text>
              <Text style={styles.posterPreviewReward}>{h.locked2Reward}</Text>
            </View>
          </View>

          <View style={styles.posterPreviewCard}>
            <View style={styles.posterPreviewIcon}>
              <Heart color={POSTER.accent} size={24} />
            </View>
            <View style={styles.posterPreviewContent}>
              <Text style={styles.posterPreviewTitle}>{h.locked3Title}</Text>
              <Text style={styles.posterPreviewSub}>{h.locked3Sub}</Text>
              <Text style={styles.posterPreviewReward}>{h.locked3Reward}</Text>
            </View>
          </View>
        </Animated.View>

        {/* Footer */}
        <Animated.View entering={FadeInDown.delay(900)} style={styles.posterFooter}>
          <Text style={styles.posterFooterText}>{h.footerLine1}</Text>
          <Text style={styles.posterFooterSub}>{h.footerLine2}</Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // ========== ROOT STYLES ==========
  posterRoot: {
    flex: 1,
    backgroundColor: POSTER.gradientStart,
  },
  posterScroll: { flex: 1 },
  posterScrollContent: {
    paddingHorizontal: spacing.xl,
  },

  // ========== DECORATIVE ==========
  decorOrb1: {
    position: "absolute",
    top: "10%",
    right: "-20%",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(167, 139, 250, 0.15)",
  },
  decorOrb2: {
    position: "absolute",
    bottom: "20%",
    left: "-30%",
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "rgba(240, 171, 252, 0.1)",
  },
  decorOrb3: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(167, 139, 250, 0.08)",
    transform: [{ translateX: -100 }],
  },

  // ========== HEADER ==========
  posterHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  posterGreeting: {
    color: POSTER.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
  posterName: {
    color: POSTER.textPrimary,
    fontSize: 24,
    fontWeight: "700",
    marginTop: 4,
  },
  posterIconBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: POSTER.cardBg,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: POSTER.cardBorder,
  },
  posterBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: POSTER.accentSecondary,
  },

  // ========== VIP RIBBON ==========
  posterVipRibbon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: POSTER.cardBg,
    borderRadius: radii.lg,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: POSTER.cardBorder,
  },
  posterVipText: {
    color: POSTER.textPrimary,
    fontSize: 14,
    fontWeight: "600",
  },

  // ========== HERO CARD ==========
  posterHeroCard: {
    borderRadius: radii.xl,
    overflow: "hidden",
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: POSTER.cardBorder,
  },
  posterHeroCardGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  posterHeroContent: {
    padding: spacing.xl,
    alignItems: "center",
  },
  posterDayRing: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    borderColor: POSTER.accent,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  posterDayLabel: {
    color: POSTER.textMuted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
  },
  posterDayNumber: {
    color: POSTER.textPrimary,
    fontSize: 56,
    fontWeight: "800",
    marginVertical: 4,
  },
  posterDayCaption: {
    color: POSTER.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
  posterPhase: {
    color: POSTER.accent,
    fontSize: 14,
    fontWeight: "600",
  },

  // ========== STATS ==========
  posterStatsRow: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  posterStatCard: {
    flex: 1,
    backgroundColor: POSTER.cardBg,
    borderRadius: radii.lg,
    padding: spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: POSTER.cardBorder,
  },
  posterStatNumber: {
    color: POSTER.textPrimary,
    fontSize: 22,
    fontWeight: "800",
    marginTop: spacing.sm,
  },
  posterStatLabel: {
    color: POSTER.textMuted,
    fontSize: 11,
    fontWeight: "500",
    marginTop: 4,
  },

  // ========== CTA ==========
  posterCtaBtn: {
    borderRadius: radii.xl,
    overflow: "hidden",
    marginBottom: spacing.md,
  },
  posterCtaGradient: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  posterCtaContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  posterPlayBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  posterCtaText: {
    flex: 1,
  },
  posterCtaTitle: {
    color: POSTER.textPrimary,
    fontSize: 18,
    fontWeight: "700",
  },
  posterCtaSub: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 14,
    marginTop: 2,
  },

  // ========== SECONDARY BTN ==========
  posterSecondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: POSTER.cardBg,
    paddingVertical: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: POSTER.cardBorder,
    marginBottom: spacing.md,
  },
  posterSecondaryBtnText: {
    color: POSTER.accent,
    fontSize: 15,
    fontWeight: "600",
  },

  // ========== HINT ==========
  posterHint: {
    color: POSTER.textMuted,
    fontSize: 13,
    textAlign: "center",
    marginTop: spacing.sm,
  },

  // ========== MAIN CARD (Non-participant) ==========
  posterMainCard: {
    borderRadius: radii.xxl,
    overflow: "hidden",
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    alignItems: "center",
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: POSTER.cardBorder,
  },
  posterMainCardGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  posterMainIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: POSTER.cardBg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
    borderWidth: 2,
    borderColor: POSTER.accent,
  },
  posterMainTitle: {
    color: POSTER.textPrimary,
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  posterMainSub: {
    color: POSTER.textSecondary,
    fontSize: 16,
    textAlign: "center",
    marginBottom: spacing.xl,
    lineHeight: 24,
  },
  posterMainStats: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: POSTER.cardBg,
    borderRadius: radii.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: POSTER.cardBorder,
  },
  posterMainStatItem: {
    alignItems: "center",
    paddingHorizontal: spacing.md,
  },
  posterMainStatNum: {
    color: POSTER.textPrimary,
    fontSize: 24,
    fontWeight: "800",
  },
  posterMainStatLabel: {
    color: POSTER.textMuted,
    fontSize: 11,
    marginTop: 4,
  },
  posterMainStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: POSTER.cardBorder,
  },

  // ========== VALUE SECTION ==========
  posterValueSection: {
    backgroundColor: POSTER.cardBg,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: POSTER.cardBorder,
  },
  posterValueTitle: {
    color: POSTER.textPrimary,
    fontSize: 20,
    fontWeight: "800",
    marginBottom: spacing.md,
  },
  posterValueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: spacing.sm,
  },
  posterValueText: {
    color: POSTER.textSecondary,
    fontSize: 15,
  },

  // ========== JOIN BUTTON ==========
  posterJoinBtn: {
    borderRadius: radii.xl,
    overflow: "hidden",
    marginBottom: spacing.md,
  },
  posterJoinGradient: {
    paddingVertical: spacing.lg,
  },
  posterJoinContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  posterJoinText: {
    color: POSTER.textPrimary,
    fontSize: 18,
    fontWeight: "700",
  },

  // ========== PRICE ROW ==========
  posterPriceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
    gap: 8,
    marginBottom: spacing.xl,
  },
  posterPriceLabel: {
    color: POSTER.textSecondary,
    fontSize: 16,
  },
  posterPriceAmount: {
    color: POSTER.textPrimary,
    fontSize: 32,
    fontWeight: "900",
  },
  posterPriceOriginal: {
    color: POSTER.textMuted,
    fontSize: 18,
    textDecorationLine: "line-through",
  },

  // ========== ROI BANNER ==========
  posterRoiBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: POSTER.cardBg,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.xxl,
    gap: 12,
    borderWidth: 1,
    borderColor: POSTER.cardBorder,
  },
  posterRoiLeft: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(240, 171, 252, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  posterRoiRight: {
    flex: 1,
  },
  posterRoiText: {
    color: POSTER.textPrimary,
    fontSize: 15,
    fontWeight: "700",
  },
  posterRoiSub: {
    color: POSTER.accentSecondary,
    fontSize: 13,
    marginTop: 2,
  },

  // ========== TESTIMONIALS ==========
  posterTestimonialSection: {
    marginBottom: spacing.xxl,
  },
  posterSectionTitle: {
    color: POSTER.textPrimary,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: spacing.lg,
  },
  posterTestimonialCard: {
    flexDirection: "row",
    backgroundColor: POSTER.cardBg,
    borderRadius: radii.xl,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: POSTER.cardBorder,
  },
  posterTestimonialAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  posterTestimonialContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  posterTestimonialHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  posterTestimonialName: {
    color: POSTER.textPrimary,
    fontSize: 15,
    fontWeight: "700",
  },
  posterStars: {
    flexDirection: "row",
    gap: 2,
  },
  posterStar: {
    color: POSTER.accentSecondary,
    fontSize: 12,
  },
  posterTestimonialText: {
    color: POSTER.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  posterTestimonialStats: {
    flexDirection: "row",
    gap: spacing.md,
  },
  posterTestimonialStat: {
    color: POSTER.textMuted,
    fontSize: 12,
  },

  // ========== PREVIEW SECTION ==========
  posterPreviewSection: {
    marginBottom: spacing.xxl,
  },
  posterPreviewCard: {
    flexDirection: "row",
    backgroundColor: POSTER.cardBg,
    borderRadius: radii.xl,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: POSTER.cardBorder,
  },
  posterPreviewIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: POSTER.cardBorder,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  posterPreviewContent: {
    flex: 1,
  },
  posterPreviewTitle: {
    color: POSTER.textPrimary,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  posterPreviewSub: {
    color: POSTER.textMuted,
    fontSize: 13,
    marginBottom: 4,
  },
  posterPreviewReward: {
    color: POSTER.accentSecondary,
    fontSize: 13,
    fontWeight: "600",
  },

  // ========== FOOTER ==========
  posterFooter: {
    alignItems: "center",
    paddingVertical: spacing.xl,
    marginBottom: spacing.lg,
  },
  posterFooterText: {
    color: POSTER.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  posterFooterSub: {
    color: POSTER.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
});
