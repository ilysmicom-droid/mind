import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  ChevronLeft,
  Gift,
  Sparkles,
  CheckCircle,
  Flame,
  Shield,
  Zap,
  TrendingUp,
  Star,
  Users,
  ArrowRight,
  Crown,
} from "lucide-react-native";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { gradients, radii, spacing } from "../theme/tokens";
import { useSession } from "../context/SessionContext";
import { useLocale } from "../i18n/LocaleContext";
import { upgradeStrings } from "../i18n/strings";

type Props = NativeStackScreenProps<RootStackParamList, "Upgrade">;

export default function UpgradeScreen({ navigation }: Props) {
  const { setParticipant, user } = useSession();
  const { locale } = useLocale();
  const u = upgradeStrings[locale];

  const handleJoinChallenge = async () => {
    if (!user) {
      Alert.alert(u.needLoginTitle, u.needLoginBody, [
        { text: u.cancel, style: "cancel" },
        { text: u.goLogin, onPress: () => navigation.navigate("Login") },
      ]);
      return;
    }
    await setParticipant(true);
    Alert.alert(
      u.joinSuccessTitle,
      u.joinSuccessBody,
      [
        {
          text: u.startChallenge,
          onPress: () => navigation.replace("Main"),
        },
      ]
    );
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* 顶部横幅 */}
        <View style={styles.topBand}>
          <LinearGradient colors={["#FFB800", "#FF9800", "#FF5722"]} style={StyleSheet.absoluteFill} />

          <View style={styles.topDecor}>
            <Text style={styles.decorEmoji}>👑</Text>
            <Text style={styles.decorEmoji}>✨</Text>
            <Text style={styles.decorEmoji}>🏆</Text>
          </View>

          <Pressable
            style={({ pressed }) => [styles.backRow, pressed && { opacity: 0.85 }]}
            onPress={() =>
              navigation.canGoBack() ? navigation.goBack() : navigation.replace("Main")
            }
          >
            <View style={styles.backBtn}>
              <ChevronLeft color={colors.primary} size={22} />
            </View>
            <Text style={styles.backLbl}>{u.back}</Text>
          </Pressable>

          <View style={styles.topTitle}>
            <View style={styles.challengeWrap}>
              <Flame color="#fff" size={48} fill="#FFD700" />
            </View>
            <Text style={styles.headline}>{u.headline}</Text>
            <Text style={styles.sub}>{u.sub}</Text>
          </View>

          {/* 奖励提醒 */}
          <View style={styles.rewardBanner}>
            <Gift color={colors.primary} size={18} />
            <Text style={styles.rewardText}>{u.rewardLine}</Text>
            <Sparkles color={colors.primary} size={18} />
          </View>
        </View>

        <View style={styles.body}>
          {/* 挑战特权列表 */}
          <View style={styles.sectionHead}>
            <Shield color={colors.gold} size={16} />
            <Text style={styles.sectionTitle}>{u.perksSection}</Text>
          </View>

          <View style={styles.privilegeList}>
            {[
              {
                icon: Zap,
                title: u.perk1Title,
                desc: u.perk1Desc,
                color: colors.primary,
              },
              {
                icon: Shield,
                title: u.perk2Title,
                desc: u.perk2Desc,
                color: colors.gold,
              },
              {
                icon: TrendingUp,
                title: u.perk3Title,
                desc: u.perk3Desc,
                color: colors.msSuccess,
              },
              {
                icon: Star,
                title: u.perk4Title,
                desc: u.perk4Desc,
                color: colors.luckyPurple,
              },
              {
                icon: Users,
                title: u.perk5Title,
                desc: u.perk5Desc,
                color: colors.luckyPink,
              },
            ].map((item, i) => (
              <View key={i} style={styles.privilegeCard}>
                <View style={[styles.privilegeIcon, { backgroundColor: item.color + "20" }]}>
                  <item.icon color={item.color} size={22} />
                </View>
                <View style={styles.privilegeInfo}>
                  <Text style={styles.privilegeTitle}>{item.title}</Text>
                  <Text style={styles.privilegeDesc}>{item.desc}</Text>
                </View>
                <CheckCircle color={colors.msSuccess} size={20} />
              </View>
            ))}
          </View>

          {/* 套餐选择 */}
          <View style={styles.sectionHead}>
            <Crown color={colors.gold} size={16} />
            <Text style={styles.sectionTitle}>{u.plansSection}</Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.challengeCard,
              pressed && { opacity: 0.92, transform: [{ scale: 0.98 }] },
            ]}
            onPress={handleJoinChallenge}
          >
            <LinearGradient
              colors={["#FFB800", "#FF9800", "#FF5722"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.challengeCardInner}>
              <View style={styles.challengeCardLeft}>
                <Flame color="#fff" size={32} fill="#FFD700" />
                <View style={styles.challengeCardText}>
                  <Text style={styles.challengeCardTitleWhite}>{u.monthlyTitle}</Text>
                  <Text style={styles.challengeCardSubWhite}>{u.monthlySub}</Text>
                </View>
              </View>
              <View style={styles.challengeCardRight}>
                <Text style={styles.challengeCardPriceWhite}>$0.99</Text>
                <Text style={styles.challengeCardUnitWhite}>{u.perMonth}</Text>
              </View>
            </View>
            <View style={styles.hotBadge}>
              <Text style={styles.hotBadgeText}>{u.hotDeal}</Text>
            </View>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.challengeCard,
              styles.challengeCardYear,
              pressed && { opacity: 0.92, transform: [{ scale: 0.98 }] },
            ]}
            onPress={handleJoinChallenge}
          >
            <LinearGradient
              colors={["#FF5722", "#FF1744"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            {/* <View style={styles.challengeCardInner}>
              <View style={styles.challengeCardLeft}>
                <Flame color="#FFD700" size={32} fill="#fff" />
                <View style={styles.challengeCardText}>
                  <Text style={styles.challengeCardTitleWhite}>{u.yearlyTitle}</Text>
                  <Text style={styles.challengeCardSubWhite}>{u.yearlySub}</Text>
                </View>
              </View>
              <View style={styles.challengeCardRight}>
                <Text style={styles.challengeCardPriceWhite}>$59.99</Text>
                <Text style={styles.challengeCardUnitWhite}>{u.perYear}</Text>
              </View>
            </View> */}
            <View style={styles.saveBadge}>
              <Text style={styles.saveBadgeText}>{u.savePct}</Text>
            </View>
            <View style={styles.recommendedBadge}>
              <Text style={styles.recommendedText}>{u.recommended}</Text>
            </View>
          </Pressable>

          {/* User Feedback */}
          <View style={styles.sectionHead}>
            <Users color={colors.gold} size={16} />
            <Text style={styles.sectionTitle}>{u.feedbackSection}</Text>
          </View>

          <View style={styles.testimonialCard}>
            <View style={styles.testimonialHeader}>
                <Image
                  source={{ uri: "https://api.dicebear.com/9.x/lorelei/png?seed=Emily&backgroundColor=c1e1c1" }}
                  style={styles.testimonialAvatarImage}
                />
              <View style={styles.testimonialInfo}>
                <Text style={styles.testimonialName}>Emily R.</Text>
                <View style={styles.testimonialStars}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} color="#FFD700" size={12} fill="#FFD700" />
                  ))}
                </View>
              </View>
              <View style={styles.participantTag}>
                <Flame color="#fff" size={10} fill={colors.primary} />
                <Text style={styles.participantTagText}>Challenger</Text>
              </View>
            </View>
            <Text style={styles.testimonialText}>
              "15 minutes of meditation every day. After 45 days, I feel genuinely calmer. The discipline reward came through right on schedule — this platform delivers."
            </Text>
          </View>

          {/* 返回继续挑战 */}
          <Pressable
            style={({ pressed }) => [
              styles.secondaryBtn,
              pressed && { opacity: 0.92 },
            ]}
            onPress={() => navigation.replace("Main")}
          >
            <Text style={styles.secondaryTxt}>{u.maybeLater}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  topBand: {
    paddingTop: 48,
    paddingBottom: spacing.lg,
    marginHorizontal: -20,
    paddingHorizontal: 20,
    marginBottom: spacing.sm,
    borderBottomLeftRadius: radii.xl,
    borderBottomRightRadius: radii.xl,
    overflow: "hidden",
    alignItems: "center",
  },
  topDecor: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginBottom: 10,
    zIndex: 1,
  },
  decorEmoji: { fontSize: 28 },
  backRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    zIndex: 1,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.gold,
  },
  backLbl: { color: colors.primary, fontSize: 15, fontWeight: "700" },
  topTitle: { alignItems: "center", marginTop: 8, zIndex: 1 },
  challengeWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFD700",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    borderWidth: 4,
    borderColor: "#fff",
  },
  headline: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 26,
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  sub: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
  },
  rewardBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.95)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 14,
    zIndex: 1,
    borderWidth: 2,
    borderColor: colors.gold,
  },
  rewardText: {
    color: colors.primary,
    fontWeight: "800",
    fontSize: 12,
  },
  body: { paddingTop: spacing.lg },
  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: spacing.md,
    marginTop: spacing.md,
  },
  sectionTitle: {
    color: colors.foreground,
    fontWeight: "800",
    fontSize: 16,
  },

  // 特权列表
  privilegeList: { gap: 10, marginBottom: 8 },
  privilegeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.goldLight,
  },
  privilegeIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  privilegeInfo: { flex: 1 },
  privilegeTitle: {
    color: colors.foreground,
    fontSize: 15,
    fontWeight: "700",
  },
  privilegeDesc: {
    color: colors.mutedForeground,
    fontSize: 12,
    marginTop: 2,
  },

  // 卡片
  challengeCard: {
    borderRadius: radii.lg,
    overflow: "hidden",
    marginBottom: 12,
    position: "relative",
  },
  challengeCardYear: {
    marginBottom: 20,
  },
  challengeCardInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.lg,
  },
  challengeCardLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  challengeCardText: {},
  challengeCardTitleWhite: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  challengeCardSubWhite: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    marginTop: 2,
  },
  challengeCardRight: {
    alignItems: "flex-end",
  },
  challengeCardPriceWhite: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "900",
  },
  challengeCardUnitWhite: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
  },
  hotBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#FFD700",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  hotBadgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: "800",
  },
  saveBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#FFD700",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  saveBadgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: "800",
  },
  recommendedBadge: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "#fff",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  recommendedText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: "800",
  },

  // 用户反馈
  testimonialCard: {
    backgroundColor: "#fff",
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: colors.goldLight,
  },
  testimonialHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  testimonialAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  testimonialAvatarText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  testimonialAvatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  testimonialInfo: { marginLeft: 12, flex: 1 },
  testimonialName: {
    color: colors.foreground,
    fontSize: 14,
    fontWeight: "700",
  },
  testimonialStars: { flexDirection: "row", gap: 2, marginTop: 2 },
  participantTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  participantTagText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
  },
  testimonialText: {
    color: colors.foreground,
    fontSize: 14,
    lineHeight: 20,
  },

  secondaryBtn: {
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: radii.lg,
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: colors.gold,
  },
  secondaryTxt: {
    color: colors.foreground,
    fontSize: 15,
    fontWeight: "700",
  },
});
