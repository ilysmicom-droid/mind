import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  HeartPulse,
  LockKeyhole,
  Moon,
  ShieldCheck,
  Sparkles,
  Star,
  Sunrise,
  Trophy,
  Wind,
} from "lucide-react-native";
import type { MainTabParamList, RootStackParamList } from "../navigation/types";
import { useSession } from "../context/SessionContext";
import { storage } from "../utils/storage";
import { useLocale } from "../i18n/LocaleContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CONTENT_MAX_WIDTH = Math.min(SCREEN_WIDTH, 440);
const APP_ICON = require("../../assets/icon.png");

const palette = {
  ink: "#17211E",
  softInk: "#5D7068",
  mint: "#58D6B3",
  mintDark: "#11A984",
  sky: "#5BC7F2",
  skyDeep: "#228AD4",
  sun: "#FFE37A",
  sunDeep: "#FFB83D",
  coral: "#FF6B8A",
  cream: "#FFF8D9",
  card: "#FFFFFF",
  line: "rgba(23, 33, 30, 0.1)",
} as const;

const copy = {
  en: {
    greeting: "Mindful Health Challenge",
    headlineTop: "Complete 30 days",
    headlineRest: "Win the meditation bonus",
    headlineSub: "Daily meditation, breathing, and sleep check-ins. Finish the plan to unlock the reward track.",
    badge: "Bonus challenge",
    prizePrefix: "Up to",
    prizeCaption: "completion bonus",
    miniRule: "$0.99 entry · 30 days · meditate daily",
    urgency: "Join today and start Day 1",
    entry: "Start",
    reward: "Reward",
    days: "Days",
    cta: "Join now · $0.99",
    ctaSub: "Start challenge · aim for $299",
    ruleTitle: "Challenge Intro",
    ruleBody:
      "Meditate every day, complete guided breathing and sleep-support sessions, and keep your check-in streak alive. The plan is designed to help support stress relief, better focus, and healthier routines.",
    benefitTitle: "What you practice",
    sleep: "Evening calm",
    stress: "Stress reset",
    focus: "Focus boost",
    proofTitle: "Members feel the shift",
    proof1: "I stopped treating meditation like homework. Fifteen minutes before bed made my sleep steadier.",
    proof2: "The small entry fee kept me honest. By week three, I could feel my focus coming back.",
    lockedTitle: "Included after joining",
    locked1: "Daily guided meditations",
    locked2: "Sleep and breathing check-ins",
    locked3: "$299 completion eligibility",
    terms: "I understand this is a wellness habit challenge and rewards depend on completing the rules.",
    needLoginTitle: "Log in first",
    needLoginBody: "Create an account or log in before joining the challenge.",
    cancel: "Cancel",
    goLogin: "Log in",
    participantTitle: "Today is ready",
    participantSub: "One calm session keeps the streak alive.",
    day: "Day",
    progress: "Progress",
    streak: "Streak",
    rewardReady: "Reward track",
    meditate: "Start today's meditation",
    stats: "View stats",
    vip: "VIP health track active",
  },
  zh: {
    greeting: "正念健康挑战",
    headlineTop: "完成30天",
    headlineRest: "赢冥想奖金",
    headlineSub: "每天冥想、呼吸练习、睡眠打卡，完成挑战即可解锁奖励资格。",
    badge: "奖金挑战",
    prizePrefix: "最高可得",
    prizeCaption: "完成挑战奖金",
    miniRule: "$0.99 报名 · 30天 · 每天冥想打卡",
    urgency: "今天加入，马上开启第1天",
    entry: "报名",
    reward: "奖励",
    days: "天数",
    cta: "立即参与 · $0.99",
    ctaSub: "开始挑战 · 冲刺 $299 奖金",
    ruleTitle: "挑战介绍",
    ruleBody:
      "每天完成一次冥想，跟随呼吸、睡眠与专注练习持续打卡。这个计划帮你建立更稳定的作息、缓解压力，并让健康习惯真正留下来。",
    benefitTitle: "你会练到什么",
    sleep: "睡前放松",
    stress: "压力复位",
    focus: "专注提升",
    proofTitle: "用户正在感受到变化",
    proof1: "我以前总把冥想当任务，坚持睡前15分钟后，入睡明显更稳了。",
    proof2: "0.99美元让我认真开始，到第三周能感觉自己更容易进入专注状态。",
    lockedTitle: "加入后解锁",
    locked1: "每日引导冥想",
    locked2: "睡眠与呼吸打卡",
    locked3: "$299 完成奖励资格",
    terms: "我理解这是健康习惯挑战，奖励需按规则完成后获得。",
    needLoginTitle: "请先登录",
    needLoginBody: "加入挑战前需要先登录或创建账号。",
    cancel: "取消",
    goLogin: "去登录",
    participantTitle: "今日练习已准备",
    participantSub: "完成一次安静的冥想，让连续打卡继续。",
    day: "第",
    progress: "进度",
    streak: "连续",
    rewardReady: "奖励线",
    meditate: "开始今日冥想",
    stats: "查看统计",
    vip: "VIP 健康计划已开启",
  },
} as const;

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

function checkinStreakFromDates(checkins: string[]): number {
  if (checkins.length === 0) return 0;
  const checked = new Set(checkins);
  const cursor = new Date();
  let streak = 0;

  while (checked.has(dateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const rootNav = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
  const { user, isParticipant, isVIP, challengeProgress, setParticipant } = useSession();
  const { locale } = useLocale();
  const [streak, setStreak] = useState(0);
  const [buttonPulse] = useState(() => new Animated.Value(1));
  const [bubbleFloat] = useState(() => new Animated.Value(0));
  const text = copy[locale];

  useEffect(() => {
    const buttonLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(buttonPulse, {
          toValue: 1.018,
          duration: 920,
          useNativeDriver: true,
        }),
        Animated.timing(buttonPulse, {
          toValue: 1,
          duration: 920,
          useNativeDriver: true,
        }),
      ]),
    );
    const bubbleLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bubbleFloat, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(bubbleFloat, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ]),
    );

    buttonLoop.start();
    bubbleLoop.start();
    return () => {
      buttonLoop.stop();
      bubbleLoop.stop();
    };
  }, [bubbleFloat, buttonPulse]);

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      void (async () => {
        const checkins = await storage.getCheckins();
        if (mounted) setStreak(checkinStreakFromDates(checkins));
      })();
      return () => {
        mounted = false;
      };
    }, []),
  );

  const handleJoin = useCallback(() => {
    if (!user) {
      Alert.alert(text.needLoginTitle, text.needLoginBody, [
        { text: text.cancel, style: "cancel" },
        { text: text.goLogin, onPress: () => rootNav?.navigate("Login") },
      ]);
      return;
    }

    void setParticipant(true);
  }, [rootNav, setParticipant, text.cancel, text.goLogin, text.needLoginBody, text.needLoginTitle, user]);

  if (isParticipant) {
    const currentDay = Math.max(1, challengeProgress.currentDay);
    const completed = Math.min(30, Math.max(challengeProgress.lastCheckInDay, currentDay - 1));
    const progressPct = Math.round((completed / 30) * 100);

    return (
      <View style={styles.root}>
        <LinearGradient colors={[palette.cream, "#EFFFF8", "#EAF7FF"]} style={StyleSheet.absoluteFill} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.participantScroll,
            { paddingTop: insets.top + 14, paddingBottom: Math.max(insets.bottom + 94, 120) },
          ]}
        >
          <View style={styles.container}>
            <View style={styles.topBar}>
              <View>
                <Text style={styles.kicker}>{text.greeting}</Text>
                <Text style={styles.participantHeadline}>{text.participantTitle}</Text>
              </View>
              <Pressable style={styles.iconButton} onPress={() => rootNav?.navigate("Notifications")}>
                <Bell color={palette.ink} size={21} />
              </Pressable>
            </View>

            {isVIP ? (
              <View style={styles.vipRibbon}>
                <Sparkles color={palette.sunDeep} size={16} fill={palette.sunDeep} />
                <Text style={styles.vipRibbonText}>{text.vip}</Text>
              </View>
            ) : null}

            <LinearGradient colors={["#56DBB9", "#67C8F5"]} style={styles.todayCard}>
              <View style={styles.todayHalo} />
              <Image source={APP_ICON} style={styles.todayIcon} />
              <Text style={styles.todayEyebrow}>
                {text.day} {currentDay} / 30
              </Text>
              <Text style={styles.todayTitle}>{text.participantSub}</Text>

              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
              </View>

              <View style={styles.participantStats}>
                <MiniStat label={text.progress} value={`${progressPct}%`} />
                <MiniStat label={text.streak} value={`${streak}天`} />
                <MiniStat label={text.rewardReady} value="$299" />
              </View>
            </LinearGradient>

            <Pressable style={styles.primaryButton} onPress={() => navigation.navigate("Meditate")}>
              <Wind color="#FFFFFF" size={22} />
              <View style={styles.primaryButtonTextBox}>
                <Text style={styles.primaryButtonText}>{text.meditate}</Text>
                <Text style={styles.primaryButtonSub}>15 min · breathing · sleep support</Text>
              </View>
              <ChevronRight color="#FFFFFF" size={20} />
            </Pressable>

            <Pressable style={styles.outlineButton} onPress={() => navigation.navigate("Stats")}>
              <Text style={styles.outlineButtonText}>{text.stats}</Text>
              <ChevronRight color={palette.mintDark} size={18} />
            </Pressable>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <LinearGradient colors={["#FFF2A7", "#F3FFE4", "#DDF7FF"]} style={StyleSheet.absoluteFill} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 14, paddingBottom: Math.max(insets.bottom + 106, 132) },
        ]}
      >
        <View style={styles.container}>
          <View style={styles.topBar}>
            <View>
              <Text style={styles.kicker}>{text.greeting}</Text>
              <Text style={styles.brand}>MindStake</Text>
            </View>
            <Pressable style={styles.iconButton} onPress={() => rootNav?.navigate("Notifications")}>
              <Bell color={palette.ink} size={21} />
            </Pressable>
          </View>

          <View style={styles.heroPoster}>
            <LinearGradient colors={["#FFE05D", "#FFB84E", "#FF6B8A"]} style={StyleSheet.absoluteFill} />
            <View style={styles.checkerTop} />
            <View style={styles.cloudA} />
            <View style={styles.cloudB} />
            <View style={styles.burstA} />
            <View style={styles.burstB} />
            <View style={styles.posterInnerStroke} />
            <View style={[styles.coin, styles.coinA]}>
              <Text style={styles.coinText}>$</Text>
            </View>
            <View style={[styles.coin, styles.coinB]}>
              <Text style={styles.coinText}>$</Text>
            </View>
            <View style={[styles.coin, styles.coinC]}>
              <Text style={styles.coinText}>$</Text>
            </View>
            <Text style={[styles.sparkText, styles.sparkA]}>*</Text>
            <Text style={[styles.sparkText, styles.sparkB]}>+</Text>
            <Text style={[styles.sparkText, styles.sparkC]}>*</Text>
            <View style={styles.heroBadge}>
              <Trophy color={palette.coral} size={15} />
              <Text style={styles.heroBadgeText}>{text.badge}</Text>
            </View>

            <View style={styles.heroChipRow}>
              <View style={styles.heroChipHot}>
                <Text style={styles.heroChipHotText}>$299 BONUS</Text>
              </View>
              <View style={styles.heroChip}>
                <Text style={styles.heroChipText}>$0.99 ENTRY</Text>
              </View>
              <View style={styles.heroChip}>
                <Text style={styles.heroChipText}>30 DAYS</Text>
              </View>
            </View>

            <View style={styles.heroCopy}>
              <View style={styles.titleBackplate} />
              <View style={styles.titleCornerTag}>
                <Text style={styles.titleCornerText}>NEW</Text>
              </View>
              <Text style={styles.heroTop}>{text.headlineTop}</Text>
              <Text style={styles.heroRest}>{text.headlineRest}</Text>
            </View>

            <View style={styles.prizeStage}>
              <View style={styles.prizeShine} />
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.prizeBubble,
                  styles.prizeBubbleA,
                  {
                    opacity: bubbleFloat.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.48, 0.82],
                    }),
                    transform: [
                      {
                        translateY: bubbleFloat.interpolate({
                          inputRange: [0, 1],
                          outputRange: [4, -8],
                        }),
                      },
                    ],
                  },
                ]}
              />
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.prizeBubble,
                  styles.prizeBubbleB,
                  {
                    opacity: bubbleFloat.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.74, 0.45],
                    }),
                    transform: [
                      {
                        translateY: bubbleFloat.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-6, 6],
                        }),
                      },
                    ],
                  },
                ]}
              />
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.prizeBubble,
                  styles.prizeBubbleC,
                  {
                    transform: [
                      {
                        translateY: bubbleFloat.interpolate({
                          inputRange: [0, 1],
                          outputRange: [2, -12],
                        }),
                      },
                    ],
                  },
                ]}
              />
              <View style={styles.prizeOuterGlow} />
              <View style={styles.prizeSticker}>
                <Text style={styles.prizePrefix}>{text.prizePrefix}</Text>
                <Text style={styles.prizeMega}>$299</Text>
                <Text style={styles.prizeCaption}>{text.prizeCaption}</Text>
              </View>
            </View>

            <Text style={styles.heroSub}>{text.headlineSub}</Text>

            <Animated.View style={{ transform: [{ scale: buttonPulse }] }}>
              <Pressable style={styles.heroJoinButton} onPress={handleJoin}>
                <LinearGradient colors={["#23C6A0", "#1EA7F2"]} style={StyleSheet.absoluteFill} />
                <View style={styles.heroButtonShine} />
                <View>
                  <Text style={styles.heroJoinText}>{text.cta}</Text>
                  <Text style={styles.heroJoinSub}>{text.ctaSub}</Text>
                </View>
                <ChevronRight color="#FFFFFF" size={24} />
              </Pressable>
            </Animated.View>

            <View style={styles.heroRulePill}>
              <Sparkles color="#FFFFFF" size={15} fill="#FFFFFF" />
              <Text style={styles.heroRuleText}>{text.miniRule}</Text>
            </View>

            <Text style={styles.urgencyText}>{text.urgency}</Text>
          </View>

          <View style={styles.ruleCard}>
            <View style={styles.sectionTag}>
              <Sparkles color={palette.coral} size={16} fill={palette.coral} />
              <Text style={styles.sectionTagText}>{text.ruleTitle}</Text>
            </View>
            <Text style={styles.ruleBody}>{text.ruleBody}</Text>
            <View style={styles.benefitGrid}>
              <Benefit icon={<Moon color={palette.skyDeep} size={20} />} label={text.sleep} />
              <Benefit icon={<HeartPulse color={palette.coral} size={20} />} label={text.stress} />
              <Benefit icon={<Sunrise color={palette.sunDeep} size={20} />} label={text.focus} />
            </View>
          </View>

          <View style={styles.unlockCard}>
            <Text style={styles.unlockTitle}>{text.lockedTitle}</Text>
            <UnlockRow label={text.locked1} />
            <UnlockRow label={text.locked2} />
            <UnlockRow label={text.locked3} />
          </View>

          <View style={styles.proofSection}>
            <Text style={styles.proofTitle}>{text.proofTitle}</Text>
            <ProofCard name="Emily R." body={text.proof1} tone="mint" />
            <ProofCard name="Kevin L." body={text.proof2} tone="sky" />
          </View>

          <Pressable style={styles.joinButton} onPress={handleJoin}>
            <LinearGradient colors={["#58D6B3", "#45B7F4"]} style={StyleSheet.absoluteFill} />
            <View>
              <Text style={styles.joinButtonText}>{text.cta}</Text>
              <Text style={styles.joinButtonSub}>{text.ctaSub}</Text>
            </View>
            <ChevronRight color="#FFFFFF" size={24} />
          </Pressable>

          <View style={styles.termsRow}>
            <CheckCircle2 color={palette.coral} size={20} fill="#FFE8EE" />
            <Text style={styles.termsText}>{text.terms}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.miniStat}>
      <Text style={styles.miniStatValue}>{value}</Text>
      <Text style={styles.miniStatLabel}>{label}</Text>
    </View>
  );
}

function Benefit({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <View style={styles.benefitItem}>
      <View style={styles.benefitIcon}>{icon}</View>
      <Text style={styles.benefitLabel}>{label}</Text>
    </View>
  );
}

function UnlockRow({ label }: { label: string }) {
  return (
    <View style={styles.unlockRow}>
      <View style={styles.unlockIcon}>
        <LockKeyhole color={palette.mintDark} size={15} />
      </View>
      <Text style={styles.unlockText}>{label}</Text>
      <ShieldCheck color={palette.skyDeep} size={18} />
    </View>
  );
}

function ProofCard({ name, body, tone }: { name: string; body: string; tone: "mint" | "sky" }) {
  const bg = tone === "mint" ? "#E7FFF5" : "#E8F7FF";

  return (
    <View style={[styles.proofCard, { backgroundColor: bg }]}>
      <View style={styles.proofHeader}>
        <View style={styles.proofAvatar}>
          <Trophy color={tone === "mint" ? palette.mintDark : palette.skyDeep} size={18} />
        </View>
        <View>
          <Text style={styles.proofName}>{name}</Text>
          <View style={styles.starRow}>
            {[1, 2, 3, 4, 5].map((item) => (
              <Star key={item} color={palette.sunDeep} size={12} fill={palette.sunDeep} />
            ))}
          </View>
        </View>
      </View>
      <Text style={styles.proofBody}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  participantScroll: {
    paddingHorizontal: 16,
  },
  container: {
    width: "100%",
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: "center",
  },
  topBar: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  kicker: {
    color: palette.softInk,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0,
  },
  brand: {
    color: palette.ink,
    fontSize: 26,
    fontWeight: "900",
    marginTop: 2,
  },
  iconButton: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.76)",
    borderColor: "rgba(255,255,255,0.9)",
    borderRadius: 18,
    borderWidth: 1,
    height: 48,
    justifyContent: "center",
    width: 48,
  },
  heroPoster: {
    borderColor: "rgba(255,255,255,0.86)",
    borderRadius: 30,
    borderWidth: 2,
    minHeight: 604,
    overflow: "hidden",
    padding: 18,
    shadowColor: "#FF6B4A",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.28,
    shadowRadius: 24,
  },
  checkerTop: {
    backgroundColor: "rgba(255,255,255,0.16)",
    height: 86,
    left: -20,
    position: "absolute",
    top: 0,
    width: 140,
  },
  cloudA: {
    backgroundColor: "rgba(255,255,255,0.36)",
    borderRadius: 80,
    height: 120,
    position: "absolute",
    right: -42,
    top: 88,
    width: 170,
  },
  cloudB: {
    backgroundColor: "rgba(255,255,255,0.28)",
    borderRadius: 90,
    bottom: 142,
    height: 150,
    left: -58,
    position: "absolute",
    width: 190,
  },
  burstA: {
    backgroundColor: "rgba(255,255,255,0.35)",
    borderRadius: 90,
    height: 180,
    position: "absolute",
    right: 26,
    top: 170,
    transform: [{ rotate: "18deg" }],
    width: 180,
  },
  burstB: {
    backgroundColor: "rgba(255,232,91,0.4)",
    borderColor: "rgba(255,255,255,0.45)",
    borderRadius: 120,
    borderWidth: 2,
    height: 240,
    left: -70,
    position: "absolute",
    top: 188,
    width: 240,
  },
  posterInnerStroke: {
    borderColor: "rgba(255,255,255,0.42)",
    borderRadius: 24,
    borderWidth: 1,
    bottom: 10,
    left: 10,
    position: "absolute",
    right: 10,
    top: 10,
  },
  coin: {
    alignItems: "center",
    backgroundColor: "#FFE57A",
    borderColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 2,
    height: 36,
    justifyContent: "center",
    position: "absolute",
    shadowColor: "#A85600",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    width: 36,
  },
  coinA: {
    right: 22,
    top: 62,
    transform: [{ rotate: "14deg" }],
  },
  coinB: {
    left: 18,
    top: 224,
    transform: [{ rotate: "-18deg" }],
  },
  coinC: {
    bottom: 120,
    right: 36,
    transform: [{ rotate: "22deg" }],
  },
  coinText: {
    color: "#E88B00",
    fontSize: 19,
    fontWeight: "900",
  },
  sparkText: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "900",
    position: "absolute",
    textShadowColor: "rgba(255,91,116,0.28)",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 2,
  },
  sparkA: {
    right: 72,
    top: 32,
    transform: [{ rotate: "18deg" }],
  },
  sparkB: {
    left: 24,
    top: 128,
    transform: [{ rotate: "-12deg" }],
  },
  sparkC: {
    bottom: 208,
    right: 22,
    transform: [{ rotate: "18deg" }],
  },
  heroBadge: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 999,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  heroBadgeText: {
    color: palette.ink,
    fontSize: 13,
    fontWeight: "900",
  },
  heroChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginTop: 12,
  },
  heroChip: {
    backgroundColor: "rgba(255,255,255,0.72)",
    borderColor: "rgba(255,255,255,0.92)",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  heroChipHot: {
    backgroundColor: palette.ink,
    borderColor: "rgba(255,255,255,0.92)",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  heroChipText: {
    color: palette.ink,
    fontSize: 11,
    fontWeight: "900",
  },
  heroChipHotText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "900",
  },
  heroCopy: {
    alignSelf: "center",
    backgroundColor: "rgba(255,255,255,0.7)",
    borderColor: "rgba(255,255,255,0.86)",
    borderRadius: 16,
    borderWidth: 2,
    marginTop: 12,
    overflow: "visible",
    paddingHorizontal: 14,
    paddingVertical: 6,
    shadowColor: "#9B2F00",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    transform: [{ rotate: "-1deg" }],
    width: "84%",
  },
  titleBackplate: {
    backgroundColor: "rgba(255,255,255,0.28)",
    borderRadius: 14,
    bottom: -4,
    left: 8,
    position: "absolute",
    right: -4,
    top: 5,
    transform: [{ rotate: "1.5deg" }],
  },
  titleCornerTag: {
    backgroundColor: palette.coral,
    borderColor: "#FFFFFF",
    borderRadius: 999,
    borderWidth: 2,
    paddingHorizontal: 8,
    paddingVertical: 3,
    position: "absolute",
    right: 10,
    top: -9,
    transform: [{ rotate: "7deg" }],
  },
  titleCornerText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "900",
  },
  heroTop: {
    color: palette.coral,
    fontSize: 18,
    fontWeight: "900",
    lineHeight: 23,
    textShadowColor: "#FFE178",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 0,
  },
  heroRest: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: "900",
    lineHeight: 25,
    marginTop: 0,
  },
  heroSub: {
    color: "rgba(23,33,30,0.78)",
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 21,
    marginTop: 10,
    maxWidth: 340,
  },
  prizeStage: {
    alignItems: "center",
    height: 210,
    justifyContent: "center",
    marginTop: 8,
  },
  prizeShine: {
    backgroundColor: "rgba(255,255,255,0.45)",
    borderRadius: 94,
    height: 194,
    position: "absolute",
    transform: [{ rotate: "-7deg" }],
    width: 292,
  },
  prizeOuterGlow: {
    backgroundColor: "rgba(255,255,255,0.34)",
    borderColor: "rgba(255,255,255,0.78)",
    borderRadius: 34,
    borderWidth: 2,
    height: 148,
    position: "absolute",
    transform: [{ rotate: "3deg" }],
    width: "90%",
  },
  prizeSticker: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "rgba(255,255,255,0.96)",
    borderRadius: 30,
    borderWidth: 3,
    paddingHorizontal: 20,
    paddingVertical: 13,
    shadowColor: "#AD260F",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.24,
    shadowRadius: 20,
    transform: [{ rotate: "-3deg" }],
    width: "86%",
  },
  prizeBubble: {
    position: "absolute",
  },
  prizeBubbleA: {
    backgroundColor: "rgba(255,255,255,0.56)",
    borderColor: "rgba(255,255,255,0.86)",
    borderRadius: 38,
    borderWidth: 2,
    height: 76,
    left: 30,
    top: 18,
    width: 76,
  },
  prizeBubbleB: {
    backgroundColor: "rgba(255,231,91,0.6)",
    borderColor: "rgba(255,255,255,0.7)",
    borderRadius: 48,
    borderWidth: 2,
    height: 96,
    right: 24,
    top: 46,
    width: 96,
  },
  prizeBubbleC: {
    backgroundColor: "rgba(110,221,255,0.45)",
    borderRadius: 30,
    bottom: 28,
    height: 60,
    left: 74,
    width: 60,
  },
  prizePrefix: {
    alignSelf: "flex-start",
    backgroundColor: palette.ink,
    borderRadius: 999,
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "900",
    marginBottom: -2,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  prizeMega: {
    color: palette.coral,
    fontSize: 78,
    fontWeight: "900",
    letterSpacing: 0,
    lineHeight: 88,
    textShadowColor: "#FFE178",
    textShadowOffset: { width: 0, height: 5 },
    textShadowRadius: 0,
  },
  prizeCaption: {
    color: palette.ink,
    fontSize: 17,
    fontWeight: "900",
    marginTop: -4,
  },
  prizeMascot: {
    borderColor: "#FFFFFF",
    borderRadius: 28,
    borderWidth: 3,
    bottom: 8,
    height: 62,
    position: "absolute",
    right: 18,
    transform: [{ rotate: "8deg" }],
    width: 62,
  },
  heroJoinButton: {
    alignItems: "center",
    borderColor: "rgba(255,255,255,0.95)",
    borderRadius: 28,
    borderWidth: 2,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
    overflow: "hidden",
    paddingHorizontal: 20,
    paddingVertical: 15,
    shadowColor: "#0E765F",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
  },
  heroButtonShine: {
    backgroundColor: "rgba(255,255,255,0.24)",
    height: 90,
    left: -32,
    position: "absolute",
    top: -24,
    transform: [{ rotate: "18deg" }],
    width: 56,
  },
  heroJoinText: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "900",
  },
  heroJoinSub: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
    fontWeight: "900",
    marginTop: 2,
  },
  heroRulePill: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: "rgba(23,33,30,0.72)",
    borderRadius: 999,
    flexDirection: "row",
    gap: 6,
    marginTop: 10,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  heroRuleText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },
  mascotWrap: {
    alignItems: "center",
    alignSelf: "center",
    height: 190,
    justifyContent: "center",
    marginTop: 18,
    width: 230,
  },
  mascotGlow: {
    backgroundColor: "rgba(255,255,255,0.66)",
    borderRadius: 95,
    height: 190,
    position: "absolute",
    width: 190,
  },
  mascot: {
    borderRadius: 38,
    height: 132,
    width: 132,
  },
  floatPill: {
    alignItems: "center",
    backgroundColor: palette.coral,
    borderRadius: 999,
    bottom: 22,
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    position: "absolute",
    right: 10,
    transform: [{ rotate: "-6deg" }],
  },
  floatPillText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },
  pricePanel: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.82)",
    borderColor: "rgba(255,255,255,0.94)",
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    padding: 12,
  },
  priceItem: {
    alignItems: "center",
    flex: 1,
  },
  priceLabel: {
    color: palette.softInk,
    fontSize: 13,
    fontWeight: "800",
  },
  entryPrice: {
    color: palette.skyDeep,
    fontSize: 26,
    fontWeight: "900",
    marginTop: 4,
  },
  rewardPrice: {
    color: palette.coral,
    fontSize: 31,
    fontWeight: "900",
    marginTop: 0,
  },
  priceDivider: {
    backgroundColor: palette.line,
    height: 46,
    width: 1,
  },
  urgencyText: {
    color: "rgba(23,33,30,0.72)",
    fontSize: 13,
    fontWeight: "900",
    marginTop: 10,
    textAlign: "center",
  },
  ruleCard: {
    backgroundColor: palette.card,
    borderColor: "rgba(255,255,255,0.92)",
    borderRadius: 26,
    borderWidth: 1,
    marginTop: 16,
    padding: 18,
  },
  sectionTag: {
    alignItems: "center",
    flexDirection: "row",
    gap: 7,
    marginBottom: 12,
  },
  sectionTagText: {
    color: palette.ink,
    fontSize: 22,
    fontWeight: "900",
  },
  ruleBody: {
    color: palette.ink,
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 27,
  },
  benefitGrid: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  benefitItem: {
    alignItems: "center",
    backgroundColor: "#F4FBF8",
    borderRadius: 18,
    flex: 1,
    paddingHorizontal: 6,
    paddingVertical: 14,
  },
  benefitIcon: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    height: 38,
    justifyContent: "center",
    marginBottom: 8,
    width: 38,
  },
  benefitLabel: {
    color: palette.ink,
    fontSize: 13,
    fontWeight: "900",
    textAlign: "center",
  },
  unlockCard: {
    backgroundColor: "rgba(255,255,255,0.82)",
    borderRadius: 24,
    marginTop: 14,
    padding: 16,
  },
  unlockTitle: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 12,
  },
  unlockRow: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
    padding: 12,
  },
  unlockIcon: {
    alignItems: "center",
    backgroundColor: "#E9FFF6",
    borderRadius: 12,
    height: 30,
    justifyContent: "center",
    width: 30,
  },
  unlockText: {
    color: palette.ink,
    flex: 1,
    fontSize: 14,
    fontWeight: "800",
  },
  proofSection: {
    marginTop: 16,
  },
  proofTitle: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 10,
  },
  proofCard: {
    borderRadius: 22,
    marginBottom: 10,
    padding: 15,
  },
  proofHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  proofAvatar: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  proofName: {
    color: palette.ink,
    fontSize: 14,
    fontWeight: "900",
  },
  starRow: {
    flexDirection: "row",
    gap: 2,
    marginTop: 2,
  },
  proofBody: {
    color: palette.softInk,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 22,
  },
  joinButton: {
    alignItems: "center",
    borderRadius: 28,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    overflow: "hidden",
    paddingHorizontal: 22,
    paddingVertical: 18,
    shadowColor: palette.skyDeep,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.24,
    shadowRadius: 18,
  },
  joinButtonText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "900",
  },
  joinButtonSub: {
    color: "rgba(255,255,255,0.86)",
    fontSize: 13,
    fontWeight: "800",
    marginTop: 3,
  },
  termsRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 9,
    marginTop: 14,
    paddingHorizontal: 6,
  },
  termsText: {
    color: palette.softInk,
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 20,
  },
  participantHeadline: {
    color: palette.ink,
    fontSize: 25,
    fontWeight: "900",
    marginTop: 2,
  },
  vipRibbon: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    flexDirection: "row",
    gap: 7,
    marginBottom: 12,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  vipRibbonText: {
    color: palette.ink,
    fontSize: 13,
    fontWeight: "900",
  },
  todayCard: {
    borderRadius: 30,
    overflow: "hidden",
    padding: 22,
  },
  todayHalo: {
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 120,
    height: 240,
    position: "absolute",
    right: -70,
    top: -64,
    width: 240,
  },
  todayIcon: {
    borderRadius: 30,
    height: 92,
    width: 92,
  },
  todayEyebrow: {
    color: "rgba(255,255,255,0.92)",
    fontSize: 14,
    fontWeight: "900",
    marginTop: 18,
  },
  todayTitle: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "900",
    lineHeight: 36,
    marginTop: 6,
    maxWidth: 290,
  },
  progressTrack: {
    backgroundColor: "rgba(255,255,255,0.36)",
    borderRadius: 999,
    height: 12,
    marginTop: 22,
    overflow: "hidden",
  },
  progressFill: {
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    height: "100%",
  },
  participantStats: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  miniStat: {
    backgroundColor: "rgba(255,255,255,0.24)",
    borderRadius: 18,
    flex: 1,
    padding: 12,
  },
  miniStatValue: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
  },
  miniStatLabel: {
    color: "rgba(255,255,255,0.84)",
    fontSize: 12,
    fontWeight: "800",
    marginTop: 2,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: palette.ink,
    borderRadius: 24,
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
    padding: 17,
  },
  primaryButtonTextBox: {
    flex: 1,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "900",
  },
  primaryButtonSub: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 3,
  },
  outlineButton: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    flexDirection: "row",
    gap: 4,
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  outlineButtonText: {
    color: palette.mintDark,
    fontSize: 14,
    fontWeight: "900",
  },
});
