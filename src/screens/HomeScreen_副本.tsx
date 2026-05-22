import { useCallback, useEffect, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Bell,
  Check,
  CheckCircle2,
  ChevronRight,
  HeartPulse,
  LockKeyhole,
  Moon,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Sunrise,
  Trophy,
  Wind,
  X,
} from "lucide-react-native";
import type { MainTabParamList, RootStackParamList } from "../navigation/types";
import { useSession } from "../context/SessionContext";
import { useNotificationsInbox } from "../context/NotificationsInboxContext";
import { storage } from "../utils/storage";
import { useLocale } from "../i18n/LocaleContext";
import type { AppLocale } from "../i18n/strings";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CONTENT_MAX_WIDTH = Math.min(SCREEN_WIDTH, 440);

const palette = {
  ink: "#17211E",
  softInk: "#5D7068",
  softGray: "#EFF2F0",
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
    cta: "Join now",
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
    meditate: "Check in today",
    stats: "View stats",
    vip: "VIP health track active",
    todayTask: "Today's mission",
    meditate15: "Meditate for 15 minutes",
    checkIn: "Check in",
    checkInDone: "Checked in",
    prizeDetail: "Complete 30 days to unlock",
    makeUpCard: "Make-up card",
    makeUpTitle: "Make-up Card",
    makeUpOwned: "You have {n} make-up card(s)",
    makeUpOwnedZero: "No make-up cards",
    makeUpBuy: "Buy Make-up Card",
    makeUpTip: "Price increases with more purchases",
    statsModalTitle: "Statistics",
    statsSummaryCheckedIn: "Check-ins",
    statsSummaryCurrent: "Current day",
    statsSummaryTotalDays: "Total days",
    statsWeekDays: ["S", "M", "T", "W", "T", "F", "S"],
    joinModalTitle: "Choose Your Plan",
    joinTier1Label: "Basic",
    joinTier1Desc: "Entry ticket only",
    joinTier1Badge: "Best value",
    joinTier2Label: "Standard",
    joinTier2Desc: "Entry + 1 make-up card",
    joinTier3Label: "Premium",
    joinTier3Desc: "Entry + 3 make-up cards",
    payNow: "Pay now",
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
    cta: "立即参与",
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
    meditate: "今日打卡",
    stats: "查看统计",
    vip: "VIP 健康计划已开启",
    todayTask: "今日任务",
    meditate15: "冥想 15 分钟",
    checkIn: "立即打卡",
    checkInDone: "已打卡",
    prizeDetail: "完成30天解锁奖金",
    makeUpCard: "补签卡",
    makeUpTitle: "补签卡",
    makeUpOwned: "您拥有 {n} 张补签卡",
    makeUpOwnedZero: "暂无补签卡",
    makeUpBuy: "购买补签卡",
    makeUpTip: "购买次数越多价格越高",
    statsModalTitle: "统计",
    statsSummaryCheckedIn: "已打卡",
    statsSummaryCurrent: "进行中",
    statsSummaryTotalDays: "总天数",
    statsWeekDays: ["日", "一", "二", "三", "四", "五", "六"],
    joinModalTitle: "选择您的套餐",
    joinTier1Label: "基础版",
    joinTier1Desc: "仅含门票",
    joinTier1Badge: "超划算",
    joinTier2Label: "标准版",
    joinTier2Desc: "门票 + 1张补签卡",
    joinTier3Label: "高级版",
    joinTier3Desc: "门票 + 3张补签卡",
    payNow: "立即支付",
  },
} as const;

type HomeCopy = (typeof copy)[AppLocale];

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

function StatsModal({
  visible,
  onClose,
  checkIns,
  totalDays,
  currentDay,
  labels,
  locale,
}: {
  visible: boolean;
  onClose: () => void;
  checkIns: string[];
  totalDays: number;
  currentDay: number;
  labels: HomeCopy;
  locale: AppLocale;
}) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const checkedSet = new Set(checkIns);

  const weekDays = labels.statsWeekDays;
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const monthSubtitle =
    locale === "zh" ? `${year}年${month + 1}月` : `${monthNames[month]} ${year}`;

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const completedDays = checkIns.length;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={statsModal.overlay} onPress={onClose} activeOpacity={1}>
        <Pressable style={statsModal.sheet} onPress={e => e.stopPropagation()}>
          {/* Header */}
          <View style={statsModal.header}>
            <View>
              <Text style={statsModal.title}>{labels.statsModalTitle}</Text>
              <Text style={statsModal.subtitle}>{monthSubtitle}</Text>
            </View>
            <Pressable style={statsModal.closeBtn} onPress={onClose}>
              <X color={palette.ink} size={18} />
            </Pressable>
          </View>

          {/* Summary row */}
          <View style={statsModal.summaryRow}>
            <View style={statsModal.statBox}>
              <Text style={statsModal.statNum}>{completedDays}</Text>
              <Text style={statsModal.statLabel}>{labels.statsSummaryCheckedIn}</Text>
            </View>
            <View style={statsModal.statBox}>
              <Text style={statsModal.statNum}>{currentDay}</Text>
              <Text style={statsModal.statLabel}>{labels.statsSummaryCurrent}</Text>
            </View>
            <View style={statsModal.statBox}>
              <Text style={statsModal.statNum}>{totalDays}</Text>
              <Text style={statsModal.statLabel}>{labels.statsSummaryTotalDays}</Text>
            </View>
          </View>

          {/* Calendar grid */}
          <View style={statsModal.calGrid}>
            {weekDays.map((d, i) => (
              <Text key={i} style={statsModal.calWeekDay}>{d}</Text>
            ))}
            {cells.map((day, i) => {
              if (day === null) return <View key={`empty-${i}`} />;
              const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const done = checkedSet.has(dateStr);
              return (
                <View key={day} style={statsModal.calCell}>
                  <View style={[statsModal.calBadge, done ? statsModal.calBadgeDone : statsModal.calBadgeMiss]}>
                    {done ? (
                      <Check color="#FFFFFF" size={12} />
                    ) : (
                      <X color="#FFFFFF" size={12} />
                    )}
                  </View>
                  <Text style={[statsModal.calDayNum, done && statsModal.calDayNumDone]}>{day}</Text>
                </View>
              );
            })}
          </View>
        </Pressable>
      </TouchableOpacity>
    </Modal>
  );
}

function MakeUpCardModal({
  visible,
  onClose,
  count,
  onBuy,
  labels,
}: {
  visible: boolean;
  onClose: () => void;
  count: number;
  onBuy: () => void;
  labels: HomeCopy;
}) {
  const purchaseCount = Math.min(count, 2);
  const prices = ["$0.99", "$1.99", "$2.99"];
  const price = prices[purchaseCount] ?? "$2.99";

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={makeUpModal.overlay} onPress={onClose} activeOpacity={1}>
        <Pressable style={makeUpModal.sheet} onPress={(e) => e.stopPropagation()}>
          {/* Header */}
          <View style={makeUpModal.header}>
            <Text style={makeUpModal.title}>{labels.makeUpTitle}</Text>
            <Pressable style={makeUpModal.closeBtn} onPress={onClose}>
              <X color={palette.ink} size={18} />
            </Pressable>
          </View>

          {/* Card count */}
          <View style={makeUpModal.cardRow}>
            <Image
              source={require("../../assets/bqk.png")}
              style={makeUpModal.cardImg}
              resizeMode="contain"
            />
            <View style={makeUpModal.cardInfo}>
              <Text style={makeUpModal.cardLabel}>{labels.makeUpCard}</Text>
              <Text style={makeUpModal.cardCount}>
                {count > 0 ? labels.makeUpOwned.replace("{n}", String(count)) : labels.makeUpOwnedZero}
              </Text>
            </View>
          </View>

          {/* Buy button */}
          <Pressable style={makeUpModal.buyButton} onPress={onBuy}>
            <LinearGradient colors={["#FF6B8A", "#FF4081"]} style={StyleSheet.absoluteFill} />
            <PlusCircle color="#FFFFFF" size={20} />
            <Text style={makeUpModal.buyButtonText}>{labels.makeUpBuy}</Text>
            <View style={makeUpModal.buyBadge}>
              <Text style={makeUpModal.buyBadgeText}>{price}</Text>
            </View>
          </Pressable>

          {/* Tip */}
          <Text style={makeUpModal.tip}>{labels.makeUpTip}</Text>
        </Pressable>
      </TouchableOpacity>
    </Modal>
  );
}

function JoinChallengeModal({
  visible,
  onClose,
  onJoin,
  labels,
}: {
  visible: boolean;
  onClose: () => void;
  onJoin: (tier: 1 | 2 | 3) => void;
  labels: HomeCopy;
}) {
  const [selectedTier, setSelectedTier] = useState<1 | 2 | 3>(1);

  const tiers = [
    {
      id: 1 as const,
      price: "$0.99",
      label: labels.joinTier1Label,
      desc: labels.joinTier1Desc,
      badge: labels.joinTier1Badge,
      gradient: ["#FFE37A", "#FFB83D"] as const,
      badgeBg: "#FF6B00",
    },
    {
      id: 2 as const,
      price: "$1.99",
      label: labels.joinTier2Label,
      desc: labels.joinTier2Desc,
      badge: "",
      gradient: ["#FF9A3C", "#FF6B8A"] as const,
      badgeBg: "#FF3B30",
    },
    {
      id: 3 as const,
      price: "$2.99",
      label: labels.joinTier3Label,
      desc: labels.joinTier3Desc,
      badge: "",
      gradient: ["#A78BFA", "#7C4DFF"] as const,
      badgeBg: "#7C4DFF",
    },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={joinModal.overlay}>
        <Pressable style={joinModal.backdrop} onPress={onClose} />
        <View style={joinModal.sheet}>
          {/* Drag handle */}
          <View style={joinModal.handle} />

          {/* Header */}
          <View style={joinModal.header}>
            <Text style={joinModal.title}>{labels.joinModalTitle}</Text>
            <Pressable style={joinModal.closeBtn} onPress={onClose}>
              <X color={palette.ink} size={18} />
            </Pressable>
          </View>

          {/* Tier cards */}
          {tiers.map((tier) => {
            const isSelected = selectedTier === tier.id;
            return (
              <Pressable
                key={tier.id}
                style={[
                  joinModal.tierCard,
                  isSelected && joinModal.tierCardSelected,
                ]}
                onPress={() => setSelectedTier(tier.id)}
              >
                <LinearGradient
                  colors={tier.gradient as unknown as [string, string, ...string[]]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={joinModal.tierLeft}
                >
                  <Text style={joinModal.tierEmoji}>
                    {tier.id === 1 ? "🌱" : tier.id === 2 ? "🌿" : "🏆"}
                  </Text>
                </LinearGradient>

                <View style={joinModal.tierInfo}>
                  <View style={joinModal.tierLabelRow}>
                    <Text style={joinModal.tierLabel}>{tier.label}</Text>
                    {tier.badge ? (
                      <View style={[joinModal.tierBadge, { backgroundColor: tier.badgeBg }]}>
                        <Text style={joinModal.tierBadgeText}>{tier.badge}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={joinModal.tierDesc}>{tier.desc}</Text>
                </View>

                <View style={joinModal.tierRight}>
                  <Text style={joinModal.tierPrice}>{tier.price}</Text>
                  <View style={[
                    joinModal.radio,
                    isSelected && joinModal.radioSelected,
                  ]}>
                    {isSelected && <View style={joinModal.radioDot} />}
                  </View>
                </View>
              </Pressable>
            );
          })}

          {/* CTA */}
          <Pressable
            style={joinModal.ctaButton}
            onPress={() => onJoin(selectedTier)}
          >
            <LinearGradient
              colors={["#FF6B8A", "#FF4081"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
            <Text style={joinModal.ctaText}>{labels.payNow}</Text>
            <View style={joinModal.ctaPrice}>
              <Text style={joinModal.ctaPriceText}>
                {tiers.find((t) => t.id === selectedTier)?.price}
              </Text>
            </View>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const makeUpModal = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    padding: 24,
    width: "100%",
    maxWidth: 340,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 32,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: palette.ink,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: palette.softGray,
    alignItems: "center",
    justifyContent: "center",
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.softGray,
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    gap: 14,
  },
  cardImg: {
    width: 52,
    height: 52,
  },
  cardInfo: {
    flex: 1,
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: palette.softInk,
  },
  cardCount: {
    fontSize: 20,
    fontWeight: "900",
    color: palette.ink,
    marginTop: 4,
  },
  buyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    paddingVertical: 16,
    paddingHorizontal: 20,
    gap: 8,
    overflow: "hidden",
    shadowColor: "#FF3366",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
  },
  buyButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "900",
  },
  buyBadge: {
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  buyBadgeText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "900",
  },
  tip: {
    fontSize: 12,
    color: palette.softInk,
    textAlign: "center",
    marginTop: 12,
    fontWeight: "600",
  },
});

const joinModal = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "transparent",
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#D0D5DD",
    alignSelf: "center",
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "900",
    color: palette.ink,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: palette.softGray,
    alignItems: "center",
    justifyContent: "center",
  },
  tierCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#E8E8E8",
    marginBottom: 12,
    overflow: "hidden",
  },
  tierCardSelected: {
    borderColor: palette.mintDark,
    shadowColor: palette.mintDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  tierLeft: {
    width: 56,
    height: 72,
    alignItems: "center",
    justifyContent: "center",
  },
  tierEmoji: {
    fontSize: 24,
  },
  tierInfo: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  tierLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  tierLabel: {
    fontSize: 15,
    fontWeight: "800",
    color: palette.ink,
  },
  tierBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  tierBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "900",
  },
  tierDesc: {
    fontSize: 12,
    color: palette.softInk,
    fontWeight: "500",
  },
  tierRight: {
    alignItems: "center",
    justifyContent: "center",
    paddingRight: 16,
    gap: 8,
  },
  tierPrice: {
    fontSize: 17,
    fontWeight: "900",
    color: palette.ink,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#D0D5DD",
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: palette.mintDark,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: palette.mintDark,
  },
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    paddingVertical: 18,
    paddingHorizontal: 20,
    gap: 10,
    overflow: "hidden",
    shadowColor: palette.coral,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  ctaText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "900",
  },
  ctaPrice: {
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  ctaPriceText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "900",
  },
});

const statsModal = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    padding: 24,
    width: "100%",
    maxWidth: 360,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 32,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: palette.ink,
  },
  subtitle: {
    fontSize: 13,
    color: palette.softInk,
    marginTop: 3,
    fontWeight: "600",
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: palette.softGray,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    backgroundColor: palette.softGray,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
  },
  statNum: {
    fontSize: 28,
    fontWeight: "900",
    color: palette.mintDark,
  },
  statLabel: {
    fontSize: 11,
    color: palette.softInk,
    fontWeight: "700",
    marginTop: 2,
  },
  calGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  calWeekDay: {
    width: `${100 / 7}%`,
    textAlign: "center",
    fontSize: 12,
    fontWeight: "800",
    color: palette.softInk,
    paddingVertical: 6,
  },
  calCell: {
    width: `${100 / 7}%`,
    alignItems: "center",
    paddingVertical: 4,
  },
  calBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  calBadgeDone: {
    backgroundColor: palette.mintDark,
  },
  calBadgeMiss: {
    backgroundColor: "rgba(23, 33, 30, 0.15)",
  },
  calDayNum: {
    fontSize: 11,
    fontWeight: "700",
    color: palette.softInk,
  },
  calDayNumDone: {
    color: palette.mintDark,
    fontWeight: "800",
  },
  calCheckWrap: {
    position: "absolute",
    top: -2,
    right: 2,
  },
});

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const rootNav = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
  const { isParticipant, isVIP, challengeProgress, setParticipant, setChallengeProgress } = useSession();
  const { locale } = useLocale();
  const { unreadCount: notifUnread } = useNotificationsInbox();
  const [streak, setStreak] = useState(0);
  const [buttonPulse] = useState(() => new Animated.Value(1));
  const [bubbleA] = useState(() => new Animated.Value(0));
  const [bubbleB] = useState(() => new Animated.Value(0));
  const [bubbleC] = useState(() => new Animated.Value(0));
  const [bubbleD] = useState(() => new Animated.Value(0));
  const [statsModalVisible, setStatsModalVisible] = useState(false);
  const [makeUpModalVisible, setMakeUpModalVisible] = useState(false);
  const [joinModalVisible, setJoinModalVisible] = useState(false);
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
    buttonLoop.start();

    const bubbleFloat = (value: Animated.Value, delay: number, yRange: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(value, {
            toValue: 1,
            duration: 2800 + Math.random() * 600,
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: 2800 + Math.random() * 600,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    };

    bubbleFloat(bubbleA, 0, 14);
    bubbleFloat(bubbleB, 400, -12);
    bubbleFloat(bubbleC, 800, 10);
    bubbleFloat(bubbleD, 1200, -16);

    return () => {
      buttonLoop.stop();
    };
  }, [buttonPulse, bubbleA, bubbleB, bubbleC, bubbleD]);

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
    setJoinModalVisible(true);
  }, []);

  if (isParticipant) {
    const currentDay = Math.max(1, challengeProgress.currentDay);
    const todayCheckedIn = (challengeProgress.checkIns ?? []).includes(dateKey(new Date()));

    return (
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
        <LinearGradient colors={["#FFF2A7", "#F3FFE4", "#DDF7FF"]} style={StyleSheet.absoluteFill} />
        <View style={[styles.participantRoot, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.container}>
            <View style={styles.topBar}>
              <View>
                <Text style={styles.kicker}>{text.greeting}</Text>
                <Text style={styles.participantHeadline}>{text.day} {currentDay} / 30</Text>
              </View>
              <Pressable
                style={styles.iconButton}
                onPress={() => rootNav?.navigate("Notifications")}
                accessibilityLabel={
                  notifUnread > 0
                    ? locale === "zh"
                      ? `通知，${notifUnread} 条未读`
                      : `Notifications, ${notifUnread} unread`
                    : locale === "zh"
                      ? "通知"
                      : "Notifications"
                }
              >
                <Bell color={palette.ink} size={21} />
                {notifUnread > 0 ? (
                  <View style={styles.notifBadge} pointerEvents="none">
                    <Text style={styles.notifBadgeText}>
                      {notifUnread > 9 ? "9+" : String(notifUnread)}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            </View>

            {isVIP ? (
              <View style={styles.vipRibbon}>
                <Sparkles color={palette.sunDeep} size={16} fill={palette.sunDeep} />
                <Text style={styles.vipRibbonText}>{text.vip}</Text>
              </View>
            ) : null}

            {/* Hero Poster - same style as non-participant */}
            <View style={styles.heroPoster}>
              <LinearGradient colors={["#FFE05D", "#FFB84E", "#FF6B8A"]} style={StyleSheet.absoluteFill} />
              <View style={styles.checkerTop} />
              <View style={styles.cloudA} />
              <View style={styles.cloudB} />
              <Animated.View
                style={[
                  styles.bubbleAnim,
                  {
                    right: 12,
                    top: 72,
                    transform: [
                      { translateY: bubbleA.interpolate({ inputRange: [0, 1], outputRange: [0, -14] }) },
                    ],
                  },
                ]}
              >
                <View style={styles.bubble} />
              </Animated.View>
              <Animated.View
                style={[
                  styles.bubbleAnim,
                  {
                    left: 8,
                    top: 180,
                    transform: [
                      { translateY: bubbleB.interpolate({ inputRange: [0, 1], outputRange: [0, 12] }) },
                    ],
                  },
                ]}
              >
                <View style={[styles.bubble, styles.bubbleSmall]} />
              </Animated.View>
              <View style={styles.burstA} />
              <View style={styles.burstB} />
              <View style={styles.posterInnerStroke} />
              <View style={[styles.coin, styles.coinMain]} />
              <View style={[styles.coin, styles.coinAlt]} />
              <Text style={[styles.sparkText, styles.sparkMain]}>*</Text>
              <Text style={[styles.sparkText, styles.sparkAlt]}>+</Text>
              <View style={styles.posterContentWrapper}>
                <View style={styles.heroTopSection}>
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
                      <Text style={styles.titleCornerText}>DAY {currentDay}</Text>
                    </View>
                    <Text style={styles.heroTop}>{text.headlineTop}</Text>
                    <Text style={styles.heroRest}>{text.headlineRest}</Text>
                  </View>

                  <View style={styles.prizeStage}>
                    <View style={styles.prizeSticker}>
                      <Text style={styles.prizePrefix}>{text.prizePrefix}</Text>
                      <Text style={styles.prizeMega}>$299</Text>
                      <Text style={styles.prizeCaption}>{text.prizeDetail}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.heroBottomSection}>
                  <View style={styles.todayTaskSection}>
                    <View style={styles.todayTaskTag}>
                      <Wind color="#FFFFFF" size={14} />
                      <Text style={styles.todayTaskTagText}>{text.todayTask}</Text>
                    </View>
                    <View style={styles.checkInRow}>
                      <Pressable
                        style={[styles.checkInButtonSmall, todayCheckedIn && styles.checkInButtonSmallDone]}
                        onPress={() => {
                          if (todayCheckedIn) return;
                          const key = dateKey(new Date());
                          const newCheckIns = [...(challengeProgress.checkIns ?? []), key];
                          void setChallengeProgress({ ...challengeProgress, checkIns: newCheckIns });
                          setStreak(checkinStreakFromDates(newCheckIns));
                        }}
                      >
                        {todayCheckedIn ? (
                          <View style={styles.checkInDoneInner}>
                            <CheckCircle2 color="#FFFFFF" size={14} />
                            <Text style={styles.checkInDoneTextSmall}>{text.checkInDone}</Text>
                          </View>
                        ) : (
                          <>
                            <LinearGradient
                              colors={["#FF6B8A", "#FF4081"]}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 1 }}
                              style={StyleSheet.absoluteFill}
                            />
                            <CheckCircle2 color="#FFFFFF" size={14} />
                            <Text style={styles.checkInTextSmall}>{text.checkIn}</Text>
                          </>
                        )}
                      </Pressable>
                      <Pressable style={styles.statsInlineButton} onPress={() => setStatsModalVisible(true)}>
                        <Trophy color={palette.mintDark} size={13} />
                        <Text style={styles.statsInlineText}>{text.stats}</Text>
                        <ChevronRight color={palette.mintDark} size={14} />
                      </Pressable>
                    </View>
                    <Pressable
                      style={[styles.meditateButton, todayCheckedIn && styles.meditateButtonDone]}
                      onPress={() => navigation.navigate("Meditate")}
                    >
                      <LinearGradient
                        colors={todayCheckedIn ? ["#C8F5EC", "#B8EDF5"] : ["#23C6A0", "#1EA7F2"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={StyleSheet.absoluteFill}
                      />
                      <Text style={[styles.meditateTitle, todayCheckedIn && styles.meditateTitleDone]}>
                        {text.meditate}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Floating make-up card icon - always visible on right edge */}
        <Pressable style={[styles.makeUpFloatWrap, { bottom: 230 }]} onPress={() => setMakeUpModalVisible(true)}>
          <Image source={require("../../assets/bqk.png")} style={styles.makeUpFloatIcon} resizeMode="contain" />
        </Pressable>

        <StatsModal
          visible={statsModalVisible}
          onClose={() => setStatsModalVisible(false)}
          checkIns={challengeProgress.checkIns ?? []}
          totalDays={30}
          currentDay={currentDay}
          labels={text}
          locale={locale}
        />

        <MakeUpCardModal
          visible={makeUpModalVisible}
          onClose={() => setMakeUpModalVisible(false)}
          count={challengeProgress.makeUpCards}
          labels={text}
          onBuy={() => {
            // Mock purchase: add 1 card
            const newCount = (challengeProgress.makeUpCards ?? 0) + 1;
            void setChallengeProgress({ ...challengeProgress, makeUpCards: newCount });
            setMakeUpModalVisible(false);
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={["#FFF2A7", "#F3FFE4", "#DDF7FF"]} style={StyleSheet.absoluteFill} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 16 },
        ]}
      >
        <View style={styles.container}>
          <View style={styles.topBar}>
            <View>
              <Text style={styles.kicker}>{text.greeting}</Text>
              <Text style={styles.brand}>MindStake</Text>
            </View>
            <Pressable
              style={styles.iconButton}
              onPress={() => rootNav?.navigate("Notifications")}
              accessibilityLabel={
                notifUnread > 0
                  ? locale === "zh"
                    ? `通知，${notifUnread} 条未读`
                    : `Notifications, ${notifUnread} unread`
                  : locale === "zh"
                    ? "通知"
                    : "Notifications"
              }
            >
              <Bell color={palette.ink} size={21} />
              {notifUnread > 0 ? (
                <View style={styles.notifBadge} pointerEvents="none">
                  <Text style={styles.notifBadgeText}>
                    {notifUnread > 9 ? "9+" : String(notifUnread)}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          </View>

          <View style={styles.heroPoster}>
            <LinearGradient colors={["#FFE05D", "#FFB84E", "#FF6B8A"]} style={StyleSheet.absoluteFill} />
            <View style={styles.checkerTop} />
            <View style={styles.cloudA} />
            <View style={styles.cloudB} />
            <Animated.View
              style={[
                styles.bubbleAnim,
                {
                  right: 12,
                  top: 72,
                  transform: [
                    { translateY: bubbleA.interpolate({ inputRange: [0, 1], outputRange: [0, -14] }) },
                  ],
                },
              ]}
            >
              <View style={styles.bubble} />
            </Animated.View>
            <Animated.View
              style={[
                styles.bubbleAnim,
                {
                  left: 8,
                  top: 180,
                  transform: [
                    { translateY: bubbleB.interpolate({ inputRange: [0, 1], outputRange: [0, 12] }) },
                  ],
                },
              ]}
            >
              <View style={[styles.bubble, styles.bubbleSmall]} />
            </Animated.View>
            <Animated.View
              style={[
                styles.bubbleAnim,
                {
                  right: 50,
                  top: 280,
                  transform: [
                    { translateY: bubbleC.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) },
                  ],
                },
              ]}
            >
              <View style={styles.bubble} />
            </Animated.View>
            <Animated.View
              style={[
                styles.bubbleAnim,
                {
                  left: 30,
                  top: 360,
                  transform: [
                    { translateY: bubbleD.interpolate({ inputRange: [0, 1], outputRange: [0, 16] }) },
                  ],
                },
              ]}
            >
              <View style={[styles.bubble, styles.bubbleSmall]} />
            </Animated.View>
            <View style={styles.burstA} />
            <View style={styles.burstB} />
            <View style={styles.posterInnerStroke} />
            <View style={[styles.coin, styles.coinMain]} />
            <View style={[styles.coin, styles.coinAlt]} />
            <View style={[styles.coin, styles.coinAlt2]} />
            <Text style={[styles.sparkText, styles.sparkMain]}>*</Text>
            <Text style={[styles.sparkText, styles.sparkAlt]}>+</Text>
            <Text style={[styles.sparkText, styles.sparkAlt2]}>*</Text>
            <Text style={styles.sparkText}>+</Text>
            <Text style={styles.sparkText}>*</Text>
            <View style={styles.posterContentWrapper}>
              <View style={styles.heroTopSection}>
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
                  <View style={styles.prizeSticker}>
                    <Text style={styles.prizePrefix}>{text.prizePrefix}</Text>
                    <Text style={styles.prizeMega}>$299</Text>
                    <Text style={styles.prizeCaption}>{text.prizeCaption}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.heroBottomSection}>
                <Text style={styles.heroSubTip}>{text.headlineSub}</Text>

                <Animated.View style={{ transform: [{ scale: buttonPulse }] }}>
                  <Pressable style={styles.heroJoinButton} onPress={handleJoin}>
                    <LinearGradient
                      colors={["#23C6A0", "#1EA7F2"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.heroButtonShine} />
                    <Text style={styles.heroJoinText}>{text.cta}</Text>
                  </Pressable>
                </Animated.View>

                <View style={styles.heroRulePill}>
                  <Sparkles color="#FFFFFF" size={15} fill="#FFFFFF" />
                  <Text style={styles.heroRuleText}>{text.miniRule}</Text>
                </View>

                <Text style={styles.urgencyText}>{text.urgency}</Text>
              </View>
            </View>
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

   

          <View style={styles.proofSection}>
            <Text style={styles.proofTitle}>{text.proofTitle}</Text>
            <ProofCard name="Emily R." body={text.proof1} tone="mint" />
            <ProofCard name="Kevin L." body={text.proof2} tone="sky" />
          </View>

          <Pressable style={styles.joinButton} onPress={handleJoin}>
            <LinearGradient
              colors={["#58D6B3", "#45B7F4"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
            <Text style={styles.joinButtonText}>{text.cta}</Text>
          </Pressable>

          <View style={styles.termsRow}>
            <CheckCircle2 color={palette.coral} size={20} fill="#FFE8EE" />
            <Text style={styles.termsText}>{text.terms}</Text>
          </View>
        </View>
      </ScrollView>

      <JoinChallengeModal
        visible={joinModalVisible}
        onClose={() => setJoinModalVisible(false)}
        labels={text}
        onJoin={(tier) => {
          const cards = tier === 1 ? 0 : tier === 2 ? 1 : 3;
          void setParticipant(true);
          void setChallengeProgress({ ...challengeProgress, makeUpCards: cards });
          setJoinModalVisible(false);
        }}
      />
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
  participantRoot: {
    flex: 1,
    paddingHorizontal: 16,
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
    position: "relative",
  },
  notifBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: palette.coral,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  notifBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
  },
  heroPoster: {
    borderColor: "rgba(255,255,255,0.86)",
    borderRadius: 30,
    borderWidth: 2,
    flexDirection: "column",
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
  bubbleAnim: {
    position: "absolute",
  },
  bubble: {
    backgroundColor: "rgba(255,255,255,0.42)",
    borderRadius: 30,
    height: 60,
    width: 60,
  },
  bubbleSmall: {
    height: 40,
    width: 40,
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
  posterContentWrapper: {
    flex: 1,
    justifyContent: "space-between",
    zIndex: 1,
  },
  heroTopSection: {},
  heroBottomSection: {
    paddingBottom: 4,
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
  coinMain: {
    right: 22,
    top: 62,
    transform: [{ rotate: "14deg" }],
  },
  coinAlt: {
    left: 18,
    top: 224,
    transform: [{ rotate: "-18deg" }],
  },
  coinAlt2: {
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
  sparkMain: {
    right: 72,
    top: 32,
    transform: [{ rotate: "18deg" }],
  },
  sparkAlt: {
    left: 24,
    top: 128,
    transform: [{ rotate: "-12deg" }],
  },
  sparkAlt2: {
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
  heroSubTip: {
    color: "rgba(23,33,30,0.6)",
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 18,
    marginTop: 12,
    marginBottom: 16,
    textAlign: "center",
    maxWidth: 340,
    alignSelf: "center",
    letterSpacing: 0.3,
  },
  prizeStage: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  prizeSticker: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 24,
    paddingHorizontal: 28,
    paddingVertical: 20,
    shadowColor: "#FF6B4A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    width: "80%",
  },
  prizePrefix: {
    backgroundColor: palette.coral,
    borderRadius: 999,
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
    marginBottom: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  prizeMega: {
    color: palette.coral,
    fontSize: 72,
    fontWeight: "900",
    letterSpacing: -2,
    lineHeight: 80,
  },
  prizeCaption: {
    color: palette.softInk,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 4,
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
    justifyContent: "center",
    marginTop: 14,
    overflow: "hidden",
    paddingHorizontal: 32,
    paddingVertical: 18,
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
  statsInlineButton: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.88)",
    borderColor: palette.mintDark,
    borderRadius: 999,
    borderWidth: 1.5,
    flexDirection: "row",
    gap: 4,
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  statsInlineText: {
    color: palette.mintDark,
    fontSize: 13,
    fontWeight: "800",
  },
  todayTaskSection: {
    backgroundColor: "rgba(255,255,255,0.72)",
    borderColor: "rgba(255,255,255,0.9)",
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 16,
    shadowColor: "#1A8F7A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
  },
  todayTaskTag: {
    alignItems: "center",
    backgroundColor: palette.mintDark,
    borderRadius: 999,
    flexDirection: "row",
    gap: 5,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
    alignSelf: "flex-start",
  },
  todayTaskTagText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  checkInRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    justifyContent: "space-between",
    marginBottom: 10,
    width: "100%",
  },
  checkInButtonSmall: {
    alignItems: "center",
    borderColor: "rgba(255,255,255,0.9)",
    borderRadius: 999,
    borderWidth: 1.5,
    flexDirection: "row",
    gap: 5,
    justifyContent: "center",
    overflow: "hidden",
    paddingHorizontal: 14,
    paddingVertical: 7,
    shadowColor: "#FF3366",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
  },
  checkInButtonSmallDone: {
    backgroundColor: palette.coral,
    borderColor: palette.coral,
    shadowOpacity: 0,
  },
  checkInDoneInner: {
    alignItems: "center",
    flexDirection: "row",
    gap: 5,
  },
  checkInTextSmall: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  checkInDoneTextSmall: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  checkInButton: {
    alignItems: "center",
    borderColor: "rgba(255,255,255,0.95)",
    borderRadius: 28,
    borderWidth: 2,
    height: 72,
    justifyContent: "center",
    marginTop: 12,
    overflow: "hidden",
    paddingHorizontal: 20,
    shadowColor: "#FF3366",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.38,
    shadowRadius: 16,
  },
  checkInButtonDone: {
    backgroundColor: palette.coral,
    borderColor: palette.coral,
    shadowOpacity: 0,
  },
  checkInPulseRing: {
    borderColor: "rgba(255,255,255,0.45)",
    borderRadius: 36,
    borderWidth: 2,
    height: 60,
    position: "absolute",
    right: 16,
    width: 60,
  },
  checkInDoneRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },
  checkInDoneText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "900",
  },
  checkInIconWrap: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 20,
    height: 40,
    justifyContent: "center",
    left: 20,
    position: "absolute",
    width: 40,
  },
  checkInContent: {
    flex: 1,
    paddingLeft: 64,
  },
  checkInTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "900",
    lineHeight: 22,
  },
  checkInSub: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 2,
  },
  checkInTrophyWrap: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  meditateButton: {
    alignItems: "center",
    borderColor: "rgba(255,255,255,0.9)",
    borderRadius: 22,
    borderWidth: 2,
    justifyContent: "center",
    overflow: "hidden",
    paddingVertical: 16,
    shadowColor: "#0E765F",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
  },
  meditateButtonDone: {
    borderColor: palette.mintDark,
    shadowOpacity: 0,
  },
  meditateIconWrap: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 16,
    height: 38,
    justifyContent: "center",
    marginRight: 12,
    width: 38,
  },
  meditateContent: {
    flex: 1,
  },
  meditateTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
    lineHeight: 21,
  },
  meditateTitleDone: {
    color: palette.mintDark,
  },
  meditateSub: {
    color: "rgba(255,255,255,0.88)",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 2,
  },
  meditateSubDone: {
    color: palette.softInk,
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
    justifyContent: "center",
    marginTop: 8,
    overflow: "hidden",
    paddingVertical: 20,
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
  makeUpFloatWrap: {
    position: "absolute",
    right:10,
    alignItems: "center",
  },
  makeUpFloatIcon: {
    width: 70,
    height: 70,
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
  heroJoinTextDark: {
    color: palette.ink,
  },
  heroJoinSubDark: {
    color: "rgba(23,33,30,0.65)",
  },
  taskIconWrapInline: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.28)",
    borderRadius: 14,
    height: 44,
    justifyContent: "center",
    marginRight: 10,
    width: 44,
  },
  checkedBadge: {
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  checkedBadgeText: {
    color: palette.mintDark,
    fontSize: 13,
    fontWeight: "900",
  },
});
