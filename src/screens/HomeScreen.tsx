import { useCallback, useEffect, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  ImageBackground,
  Modal,
  Pressable,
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
  Sparkles,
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

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const palette = {
  ink: "#17211E",
  softInk: "#5D7068",
  softGray: "#F5E6C8",
  accent: "#FFC942",
  accentDark: "#FF8C00",
  warm: "#FFBA5C",
  warmDeep: "#E88B00",
  sun: "#FFE37A",
  sunDeep: "#FFB83D",
  coral: "#FF6B8A",
  orange: "#FF6B00",
  cream: "#FCF0DB",
  card: "#FFFFFF",
  line: "rgba(23, 33, 30, 0.1)",
} as const;

const copy = {
  en: {
    greeting: "Mindful Health Challenge",
    cta: "Join now",
    ctaSub: "Start challenge · aim for $299",
    joinModalTitle: "Choose Your Plan",
    joinTier1Label: "Basic",
    joinTier1Desc: "Entry ticket only",
    joinTier1Badge: "Best value",
    joinTier2Label: "Standard",
    joinTier2Desc: "Entry + 1 make-up card",
    joinTier3Label: "Premium",
    joinTier3Desc: "Entry + 3 make-up cards",
    payNow: "Pay now",
    participantTitle: "Today is ready",
    participantSub: "One calm session keeps the streak alive.",
    day: "Day",
    progress: "Progress",
    streak: "Streak",
    rewardReady: "Reward track",
    meditate: "Check in today",
    checkIn: "Check in",
    checkInDone: "Checked in",
    stats: "View stats",
    todayTask: "Today's mission",
    prizeDetail: "Complete 30 days to unlock",
    makeUpCard: "Make-up Card",
    makeUpOwned: "You have {n} make-up card(s)",
    makeUpOwnedZero: "No make-up cards",
    makeUpBuy: "Buy Make-up Card",
    makeUpTip: "Price increases with more purchases",
    makeUpLimit: "Icon purchase limit reached (3 max). Package cards are separate.",
    makeUpTitle: "Make-up Card",
    statsModalTitle: "Statistics",
    statsSummaryCheckedIn: "Check-ins",
    statsSummaryCurrent: "Current day",
    statsSummaryTotalDays: "Total days",
    statsWeekDays: ["S", "M", "T", "W", "T", "F", "S"],
    vip: "VIP health track active",
    devFixButton: "Dev: Fix Miss",
    devFixCta: "Check-in error · make-up",
    devMissedTitle: "Missed check-in yesterday",
    devMissedBody: "Use a make-up card now?",
    devUseCard: "Use card",
    devCancel: "Cancel",
    devMakeUpSuccessTitle: "Make-up success",
    devMakeUpSuccessBody: "Yesterday has been marked as checked-in.",
    devNoCardTitle: "No make-up cards",
    devNoCardBody: "Please purchase a make-up card first.",
    devOk: "OK",
    devUseAfterBuyTitle: "Use make-up card now?",
    devUseAfterBuyBody: "Purchase successful. Use one make-up card immediately?",
    devNotNow: "Not now",
  },
  zh: {
    greeting: "正念健康挑战",
    cta: "立即参与",
    ctaSub: "开始挑战 · 冲刺 $299 奖金",
    joinModalTitle: "选择您的套餐",
    joinTier1Label: "基础版",
    joinTier1Desc: "仅含门票",
    joinTier1Badge: "超划算",
    joinTier2Label: "标准版",
    joinTier2Desc: "门票 + 1张补签卡",
    joinTier3Label: "高级版",
    joinTier3Desc: "门票 + 3张补签卡",
    payNow: "立即支付",
    participantTitle: "今日练习已准备",
    participantSub: "完成一次安静的冥想，让连续打卡继续。",
    day: "第",
    progress: "进度",
    streak: "连续",
    rewardReady: "奖励线",
    meditate: "今日打卡",
    checkIn: "立即打卡",
    checkInDone: "已打卡",
    stats: "查看统计",
    todayTask: "今日任务",
    prizeDetail: "完成30天解锁奖金",
    makeUpCard: "补签卡",
    makeUpOwned: "您拥有 {n} 张补签卡",
    makeUpOwnedZero: "暂无补签卡",
    makeUpBuy: "购买补签卡",
    makeUpTip: "购买次数越多价格越高",
    makeUpLimit: "图标购买已达上限（最多3张），套餐赠送不计入",
    makeUpTitle: "补签卡",
    statsModalTitle: "统计",
    statsSummaryCheckedIn: "已打卡",
    statsSummaryCurrent: "进行中",
    statsSummaryTotalDays: "总天数",
    statsWeekDays: ["日", "一", "二", "三", "四", "五", "六"],
    vip: "VIP 健康计划已开启",
    devFixButton: "开发：补签流程",
    devFixCta: "打卡异常 去补签",
    devMissedTitle: "昨天未打卡",
    devMissedBody: "是否立即使用补签卡补签？",
    devUseCard: "立即补签",
    devCancel: "取消",
    devMakeUpSuccessTitle: "补签成功",
    devMakeUpSuccessBody: "昨天已补签成功。",
    devNoCardTitle: "暂无补签卡",
    devNoCardBody: "请先购买补签卡。",
    devOk: "知道了",
    devUseAfterBuyTitle: "是否立即使用补签卡？",
    devUseAfterBuyBody: "购买成功，是否立即使用 1 张补签卡？",
    devNotNow: "暂不使用",
  },
} as const;

const HOME_BG_ZH = require("../../assets/9998.png");
const HOME_BG_EN = require("../../assets/9998_en.png");
const MAKE_UP_CARD_ZH = require("../../assets/bqk.png");
const MAKE_UP_CARD_EN = require("../../assets/engbqk.png");

const MAKE_UP_ICON_TOP_BASE = 0.22;
const MAKE_UP_ICON_TOP_EXTRA = 300;
/** Max make-up cards purchasable via the floating icon (package cards excluded). */
const MAX_ICON_MAKE_UP_PURCHASES = 3;

type HomeCopy = (typeof copy)[AppLocale];

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dateKey(d);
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

// ─── Stats Modal ──────────────────────────────────────────────────────────────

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

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={statsModalStyles.overlay} onPress={onClose} activeOpacity={1}>
        <Pressable style={statsModalStyles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={statsModalStyles.header}>
            <View>
              <Text style={statsModalStyles.title}>{labels.statsModalTitle}</Text>
              <Text style={statsModalStyles.subtitle}>{monthSubtitle}</Text>
            </View>
            <Pressable style={statsModalStyles.closeBtn} onPress={onClose}>
              <X color={palette.ink} size={18} />
            </Pressable>
          </View>
          <View style={statsModalStyles.summaryRow}>
            <View style={statsModalStyles.statBox}>
              <Text style={statsModalStyles.statNum}>{checkIns.length}</Text>
              <Text style={statsModalStyles.statLabel}>{labels.statsSummaryCheckedIn}</Text>
            </View>
            <View style={statsModalStyles.statBox}>
              <Text style={statsModalStyles.statNum}>{currentDay}</Text>
              <Text style={statsModalStyles.statLabel}>{labels.statsSummaryCurrent}</Text>
            </View>
            <View style={statsModalStyles.statBox}>
              <Text style={statsModalStyles.statNum}>{totalDays}</Text>
              <Text style={statsModalStyles.statLabel}>{labels.statsSummaryTotalDays}</Text>
            </View>
          </View>
          <View style={statsModalStyles.calGrid}>
            {weekDays.map((d, i) => (
              <Text key={i} style={statsModalStyles.calWeekDay}>{d}</Text>
            ))}
            {cells.map((day, i) => {
              if (day === null) return <View key={`empty-${i}`} />;
              const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const done = checkedSet.has(dateStr);
              return (
                <View key={day} style={statsModalStyles.calCell}>
                  <View style={[statsModalStyles.calBadge, done ? statsModalStyles.calBadgeDone : statsModalStyles.calBadgeMiss]}>
                    {done ? <Check color="#FFFFFF" size={12} /> : <X color="#FF8C00" size={12} />}
                  </View>
                  <Text style={[statsModalStyles.calDayNum, done && statsModalStyles.calDayNumDone]}>{day}</Text>
                </View>
              );
            })}
          </View>
        </Pressable>
      </TouchableOpacity>
    </Modal>
  );
}

// ─── Make-up Card Modal ───────────────────────────────────────────────────────

function MakeUpCardModal({
  visible,
  onClose,
  count,
  iconPurchaseCount,
  onBuy,
  labels,
  cardImageSource,
}: {
  visible: boolean;
  onClose: () => void;
  count: number;
  iconPurchaseCount: number;
  onBuy: () => void;
  labels: HomeCopy;
  cardImageSource: number;
}) {
  const atIconLimit = iconPurchaseCount >= MAX_ICON_MAKE_UP_PURCHASES;
  const purchaseCount = Math.min(iconPurchaseCount, 2);
  const prices = ["$0.99", "$1.99", "$2.99"];
  const price = prices[purchaseCount] ?? "$2.99";

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={makeUpModalStyles.overlay} onPress={onClose} activeOpacity={1}>
        <Pressable style={makeUpModalStyles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={makeUpModalStyles.header}>
            <Text style={makeUpModalStyles.title}>{labels.makeUpTitle}</Text>
            <Pressable style={makeUpModalStyles.closeBtn} onPress={onClose}>
              <X color={palette.ink} size={18} />
            </Pressable>
          </View>
          <View style={makeUpModalStyles.cardRow}>
            <Image
              source={cardImageSource}
              style={makeUpModalStyles.cardImg}
              resizeMode="contain"
            />
            <View style={makeUpModalStyles.cardInfo}>
              <Text style={makeUpModalStyles.cardLabel}>{labels.makeUpCard}</Text>
              <Text style={makeUpModalStyles.cardCount}>
                {count > 0 ? labels.makeUpOwned.replace("{n}", String(count)) : labels.makeUpOwnedZero}
              </Text>
            </View>
          </View>
          <Pressable
            style={[makeUpModalStyles.buyButton, atIconLimit && makeUpModalStyles.buyButtonDisabled]}
            onPress={onBuy}
            disabled={atIconLimit}
          >
            {!atIconLimit && (
              <LinearGradient colors={["#FF6B8A", "#FF4081"]} style={StyleSheet.absoluteFill} />
            )}
            <Text style={makeUpModalStyles.buyButtonText}>{labels.makeUpBuy}</Text>
            {!atIconLimit && (
              <View style={makeUpModalStyles.buyBadge}>
                <Text style={makeUpModalStyles.buyBadgeText}>{price}</Text>
              </View>
            )}
          </Pressable>
          <Text style={makeUpModalStyles.tip}>{atIconLimit ? labels.makeUpLimit : labels.makeUpTip}</Text>
        </Pressable>
      </TouchableOpacity>
    </Modal>
  );
}

// ─── Join Challenge Modal ─────────────────────────────────────────────────────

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
  const [selectedTier, setSelectedTier] = useState<1 | 2 | 3>(3);

  useEffect(() => {
    if (visible) setSelectedTier(3);
  }, [visible]);

  const tiers = [
    {
      id: 1 as const,
      price: "$0.99",
      label: labels.joinTier1Label,
      desc: labels.joinTier1Desc,
      badge: "",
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
      badgeBg: "#FF8000",
    },
    {
      id: 3 as const,
      price: "$2.99",
      label: labels.joinTier3Label,
      desc: labels.joinTier3Desc,
      badge: labels.joinTier1Badge,
      gradient: ["#A78BFA", "#7C4DFF"] as const,
      badgeBg: "#7C4DFF",
    },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={joinModalStyles.overlay}>
        <Pressable style={joinModalStyles.backdrop} onPress={onClose} />
        <View style={joinModalStyles.sheet}>
          <View style={joinModalStyles.handle} />
          <View style={joinModalStyles.header}>
            <Text style={joinModalStyles.title}>{labels.joinModalTitle}</Text>
            <Pressable style={joinModalStyles.closeBtn} onPress={onClose}>
              <X color={palette.ink} size={18} />
            </Pressable>
          </View>
          {tiers.map((tier) => {
            const isSelected = selectedTier === tier.id;
            return (
              <Pressable
                key={tier.id}
                style={[joinModalStyles.tierCard, isSelected && joinModalStyles.tierCardSelected]}
                onPress={() => setSelectedTier(tier.id)}
              >
                <LinearGradient
                  colors={tier.gradient as unknown as [string, string, ...string[]]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={joinModalStyles.tierLeft}
                >
                  <Text style={joinModalStyles.tierEmoji}>
                    {tier.id === 1 ? "🌱" : tier.id === 2 ? "🌿" : "🏆"}
                  </Text>
                </LinearGradient>
                <View style={joinModalStyles.tierInfo}>
                  <View style={joinModalStyles.tierLabelRow}>
                    <Text style={joinModalStyles.tierLabel}>{tier.label}</Text>
                    {tier.badge ? (
                      <View style={[joinModalStyles.tierBadge, { backgroundColor: tier.badgeBg }]}>
                        <Text style={joinModalStyles.tierBadgeText}>{tier.badge}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={joinModalStyles.tierDesc}>{tier.desc}</Text>
                </View>
                <View style={joinModalStyles.tierRight}>
                  <Text style={joinModalStyles.tierPrice}>{tier.price}</Text>
                  <View style={[joinModalStyles.radio, isSelected && joinModalStyles.radioSelected]}>
                    {isSelected && <View style={joinModalStyles.radioDot} />}
                  </View>
                </View>
              </Pressable>
            );
          })}
          <Pressable style={joinModalStyles.ctaButton} onPress={() => onJoin(selectedTier)}>
            <LinearGradient
              colors={["#FF6B8A", "#FF4081"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
            <Text style={joinModalStyles.ctaText}>{labels.payNow}</Text>
            <View style={joinModalStyles.ctaPrice}>
              <Text style={joinModalStyles.ctaPriceText}>
                {tiers.find((t) => t.id === selectedTier)?.price}
              </Text>
            </View>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// ─── Modal Styles ────────────────────────────────────────────────────────────

const makeUpModalStyles = StyleSheet.create({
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
  title: { fontSize: 22, fontWeight: "900", color: palette.ink },
  closeBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: palette.softGray,
    alignItems: "center", justifyContent: "center",
  },
  cardRow: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: palette.softGray, borderRadius: 20,
    padding: 16, marginBottom: 20, gap: 14,
  },
  cardImg: { width: 52, height: 52 },
  cardInfo: { flex: 1 },
  cardLabel: { fontSize: 14, fontWeight: "700", color: palette.softInk },
  cardCount: { fontSize: 20, fontWeight: "900", color: palette.ink, marginTop: 4 },
  buyButtonDisabled: {
    backgroundColor: "#C8C8C8",
    opacity: 0.85,
  },
  buyButton: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    borderRadius: 999, paddingVertical: 16, paddingHorizontal: 20, gap: 8,
    overflow: "hidden",
    shadowColor: "#FF3366", shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28, shadowRadius: 12,
  },
  buyButtonText: { color: "#FFFFFF", fontSize: 17, fontWeight: "900" },
  buyBadge: {
    backgroundColor: "rgba(255,255,255,0.25)", borderRadius: 999,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  buyBadgeText: { color: "#FFFFFF", fontSize: 13, fontWeight: "900" },
  tip: { fontSize: 12, color: palette.softInk, textAlign: "center", marginTop: 12, fontWeight: "600" },
});

const joinModalStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "transparent", justifyContent: "flex-end" },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.45)" },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 20, paddingBottom: 40, paddingTop: 12,
    shadowColor: "#000", shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15, shadowRadius: 24,
  },
  handle: {
    width: 40, height: 5, borderRadius: 3,
    backgroundColor: "#D0D5DD", alignSelf: "center", marginBottom: 16,
  },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20,
  },
  title: { fontSize: 20, fontWeight: "900", color: palette.ink },
  closeBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: palette.softGray,
    alignItems: "center", justifyContent: "center",
  },
  tierCard: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#FFFFFF", borderRadius: 18, borderWidth: 2, borderColor: "#E8E8E8",
    marginBottom: 12, overflow: "hidden",
  },
  tierCardSelected: {
    borderColor: palette.accentDark,
    shadowColor: palette.accentDark, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25, shadowRadius: 8, elevation: 3,
  },
  tierLeft: { width: 56, height: 72, alignItems: "center", justifyContent: "center" },
  tierEmoji: { fontSize: 24 },
  tierInfo: { flex: 1, paddingVertical: 14, paddingHorizontal: 12 },
  tierLabelRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  tierLabel: { fontSize: 15, fontWeight: "800", color: palette.ink },
  tierBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  tierBadgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "900" },
  tierDesc: { fontSize: 12, color: palette.softInk, fontWeight: "500" },
  tierRight: { alignItems: "center", justifyContent: "center", paddingRight: 16, gap: 8 },
  tierPrice: { fontSize: 17, fontWeight: "900", color: palette.ink },
  radio: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: "#D0D5DD",
    alignItems: "center", justifyContent: "center",
  },
  radioSelected: { borderColor: palette.accentDark },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: palette.accentDark },
  ctaButton: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    borderRadius: 999, paddingVertical: 18, paddingHorizontal: 20, gap: 10,
    overflow: "hidden",
    shadowColor: palette.coral, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 4,
  },
  ctaText: { color: "#FFFFFF", fontSize: 17, fontWeight: "900" },
  ctaPrice: {
    backgroundColor: "rgba(255,255,255,0.25)", borderRadius: 999,
    paddingHorizontal: 12, paddingVertical: 4,
  },
  ctaPriceText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },
});

const statsModalStyles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center", alignItems: "center", padding: 24,
  },
  sheet: {
    backgroundColor: "#FFFFFF", borderRadius: 28, padding: 24,
    width: "100%", maxWidth: 360,
    shadowColor: "#000", shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25, shadowRadius: 32,
  },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  title: { fontSize: 22, fontWeight: "900", color: palette.ink },
  subtitle: { fontSize: 13, color: palette.softInk, marginTop: 3, fontWeight: "600" },
  closeBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: palette.softGray,
    alignItems: "center", justifyContent: "center",
  },
  summaryRow: { flexDirection: "row", gap: 12, marginBottom: 24 },
  statBox: {
    flex: 1, backgroundColor: palette.softGray, borderRadius: 16,
    paddingVertical: 14, alignItems: "center",
  },
  statNum: { fontSize: 28, fontWeight: "900", color: palette.orange },
  statLabel: { fontSize: 11, color: palette.softInk, fontWeight: "700", marginTop: 2 },
  calGrid: { flexDirection: "row", flexWrap: "wrap" },
  calWeekDay: {
    width: `${100 / 7}%`, textAlign: "center",
    fontSize: 12, fontWeight: "800", color: palette.sunDeep, paddingVertical: 6,
  },
  calCell: { width: `${100 / 7}%`, alignItems: "center", paddingVertical: 4 },
  calBadge: {
    width: 26, height: 26, borderRadius: 13,
    alignItems: "center", justifyContent: "center", marginBottom: 2,
  },
  calBadgeDone: { backgroundColor: "#FF8C00" },
  calBadgeMiss: { backgroundColor: "rgba(255, 140, 0, 0.22)" },
  calDayNum: { fontSize: 11, fontWeight: "700", color: palette.softInk },
  calDayNumDone: { color: palette.orange, fontWeight: "800" },
});

// ─── Main Component ──────────────────────────────────────────────────────────

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const rootNav = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
  const { isParticipant, isVIP, challengeProgress, setParticipant, setChallengeProgress } = useSession();
  const { locale } = useLocale();
  const { unreadCount: notifUnread } = useNotificationsInbox();
  const [streak, setStreak] = useState(0);
  const [statsModalVisible, setStatsModalVisible] = useState(false);
  const [makeUpModalVisible, setMakeUpModalVisible] = useState(false);
  const [joinModalVisible, setJoinModalVisible] = useState(false);
  const [buttonPulse] = useState(() => new Animated.Value(1));
  const [devErrorActive, setDevErrorActive] = useState(false);
  const [devErrorFlash] = useState(() => new Animated.Value(1));
  const [devFlowModal, setDevFlowModal] = useState<
    "none" | "missed" | "noCard" | "useAfterBuy" | "success"
  >("none");
  const [devAwaitUseAfterBuy, setDevAwaitUseAfterBuy] = useState(false);
  const text = copy[locale];
  const homeBgSource = locale === "en" ? HOME_BG_EN : HOME_BG_ZH;
  const makeUpCardSource = locale === "en" ? MAKE_UP_CARD_EN : MAKE_UP_CARD_ZH;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(buttonPulse, { toValue: 1.06, duration: 900, useNativeDriver: true }),
        Animated.timing(buttonPulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [buttonPulse]);

  useEffect(() => {
    if (!devErrorActive) {
      devErrorFlash.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(devErrorFlash, { toValue: 0.96, duration: 500, useNativeDriver: true }),
        Animated.timing(devErrorFlash, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [devErrorActive, devErrorFlash]);

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      void (async () => {
        const checkins = await storage.getCheckins();
        if (mounted) setStreak(checkinStreakFromDates(checkins));
      })();
      return () => { mounted = false; };
    }, []),
  );

  const handleJoin = useCallback(() => {
    setJoinModalVisible(true);
  }, []);

  const handleCheckIn = useCallback(async () => {
    const key = dateKey(new Date());
    const checkIns = challengeProgress.checkIns ?? [];
    if (checkIns.includes(key)) return;
    const newCheckIns = [...checkIns, key];
    await setChallengeProgress({ ...challengeProgress, checkIns: newCheckIns });
    await storage.addCheckin(key);
    setStreak(checkinStreakFromDates(newCheckIns));
  }, [challengeProgress, setChallengeProgress]);

  const runDevMakeUpFlow = useCallback(() => {
    if (!isParticipant) return;
    setStatsModalVisible(true);
    setTimeout(() => {
      setDevFlowModal("missed");
    }, 350);
  }, [challengeProgress, isParticipant, setChallengeProgress, text]);

  const handleDevUseMakeUpCard = useCallback(() => {
    const ownedCards = challengeProgress.makeUpCards ?? 0;
    if (ownedCards > 0) {
      const yKey = yesterdayKey();
      const currentCheckIns = challengeProgress.checkIns ?? [];
      const alreadyMadeUp = currentCheckIns.includes(yKey);
      const newCheckIns = alreadyMadeUp ? currentCheckIns : [...currentCheckIns, yKey];
      void setChallengeProgress({
        ...challengeProgress,
        makeUpCards: Math.max(0, ownedCards - 1),
        checkIns: newCheckIns,
      });
      void storage.addCheckin(yKey);
      setStreak(checkinStreakFromDates(newCheckIns));
      setDevErrorActive(false);
      setDevFlowModal("success");
      return;
    }
    setDevFlowModal("noCard");
  }, [challengeProgress, setChallengeProgress]);

  // ─── Participant View ───────────────────────────────────────────────────────
  if (isParticipant) {
    const currentDay = Math.max(1, challengeProgress.currentDay);
    const todayCheckedIn = (challengeProgress.checkIns ?? []).includes(dateKey(new Date()));

    return (
      <ImageBackground
        source={homeBgSource}
        style={StyleSheet.absoluteFill}
        imageStyle={{ backgroundColor: "#FCF0DB" }}
        resizeMode="contain"
      >
        <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
        <View style={pStyles.root}>
        <View style={[pStyles.inner, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 16 }]} pointerEvents="box-none">
          {/* Top bar */}
          <View style={pStyles.topBar}>

            <View />
            <Pressable
              style={pStyles.iconButton}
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
              {notifUnread > 0 && (
                <View style={pStyles.notifBadge}>
                  <Text style={pStyles.notifBadgeText}>
                    {notifUnread > 9 ? "9+" : String(notifUnread)}
                  </Text>
                </View>
              )}
            </Pressable>
          </View>

      

          {/* Hero poster - background image as poster base */}
          

        </View>

        <View style={[pStyles.bottomActions, { paddingBottom: insets.bottom + 10 }]}>
          <Animated.View
            style={devErrorActive ? { transform: [{ scale: devErrorFlash }] } : undefined}
          >
            <Pressable
              style={[
                pStyles.checkInMainButton,
                todayCheckedIn && pStyles.checkInMainButtonDone,
                devErrorActive && pStyles.checkInMainButtonError,
              ]}
              onPress={() => {
                if (todayCheckedIn) return;
                if (devErrorActive) {
                  runDevMakeUpFlow();
                  return;
                }
                void handleCheckIn();
              }}
              disabled={todayCheckedIn}
            >
              {!todayCheckedIn && !devErrorActive && (
                <LinearGradient
                  colors={["#FF8C00", "#FF6B00"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
              )}
              {devErrorActive && !todayCheckedIn && (
                <LinearGradient
                  colors={["#EF4444", "#DC2626"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
              )}
              {todayCheckedIn ? (
                <View style={pStyles.checkInMainDoneInner}>
                  <CheckCircle2 color="#FFFFFF" size={20} />
                  <Text style={pStyles.checkInMainButtonText}>{text.checkInDone}</Text>
                </View>
              ) : (
                <Text style={pStyles.checkInMainButtonText}>
                  {devErrorActive ? text.devFixCta : text.checkIn}
                </Text>
              )}
            </Pressable>
          </Animated.View>
        </View>

        <Pressable
          style={[pStyles.statsEdgeButton, { top: insets.top + SCREEN_HEIGHT * 0.38 }]}
          onPress={() => setStatsModalVisible(true)}
          accessibilityLabel={text.stats}
        >
          {(locale === "zh" ? text.stats.split("") : text.stats.split(" ")).map((segment, i) => (
            <Text key={`${segment}-${i}`} style={pStyles.statsEdgeChar}>
              {segment}
            </Text>
          ))}
        </Pressable>

        <Pressable
          style={[
            pStyles.makeUpEdgeButton,
            { top: insets.top + SCREEN_HEIGHT * MAKE_UP_ICON_TOP_BASE + MAKE_UP_ICON_TOP_EXTRA },
          ]}
          onPress={() => setMakeUpModalVisible(true)}
          accessibilityLabel={text.makeUpCard}
          hitSlop={10}
        >
          <Image source={makeUpCardSource} style={pStyles.makeUpEdgeIcon} resizeMode="contain" />
        </Pressable>

        {!todayCheckedIn && (
          <Pressable
            style={[pStyles.devFixButton, { top: insets.top + 110 }]}
            onPress={() => setDevErrorActive(true)}
            accessibilityLabel={text.devFixButton}
          >
            <Text style={pStyles.devFixButtonText}>{text.devFixButton}</Text>
          </Pressable>
        )}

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
          count={challengeProgress.makeUpCards ?? 0}
          iconPurchaseCount={challengeProgress.iconPurchasedMakeUpCards ?? 0}
          labels={text}
          cardImageSource={makeUpCardSource}
          onBuy={() => {
            const iconCount = challengeProgress.iconPurchasedMakeUpCards ?? 0;
            if (iconCount >= MAX_ICON_MAKE_UP_PURCHASES) return;
            void setChallengeProgress({
              ...challengeProgress,
              makeUpCards: (challengeProgress.makeUpCards ?? 0) + 1,
              iconPurchasedMakeUpCards: iconCount + 1,
            });
            setMakeUpModalVisible(false);
            if (devAwaitUseAfterBuy) {
              setDevAwaitUseAfterBuy(false);
              setDevFlowModal("useAfterBuy");
            }
          }}
        />

        <Modal
          visible={devFlowModal !== "none"}
          transparent
          animationType="fade"
          onRequestClose={() => setDevFlowModal("none")}
        >
          <TouchableOpacity
            style={devFlowStyles.overlay}
            activeOpacity={1}
            onPress={() => setDevFlowModal("none")}
          >
            <Pressable style={devFlowStyles.sheet} onPress={(e) => e.stopPropagation()}>
              {devFlowModal === "missed" && (
                <>
                  <Text style={devFlowStyles.title}>{text.devMissedTitle}</Text>
                  <Text style={devFlowStyles.body}>{text.devMissedBody}</Text>
                  <View style={devFlowStyles.row}>
                    <Pressable
                      style={[devFlowStyles.btn, devFlowStyles.btnGhost]}
                      onPress={() => setDevFlowModal("none")}
                    >
                      <Text style={devFlowStyles.btnGhostText}>{text.devCancel}</Text>
                    </Pressable>
                    <Pressable
                      style={[devFlowStyles.btn, devFlowStyles.btnPrimary]}
                      onPress={handleDevUseMakeUpCard}
                    >
                      <Text style={devFlowStyles.btnPrimaryText}>{text.devUseCard}</Text>
                    </Pressable>
                  </View>
                </>
              )}

              {devFlowModal === "noCard" && (
                <>
                  <Text style={devFlowStyles.title}>{text.devNoCardTitle}</Text>
                  <Text style={devFlowStyles.body}>{text.devNoCardBody}</Text>
                  <View style={devFlowStyles.row}>
                    <Pressable
                      style={[devFlowStyles.btn, devFlowStyles.btnGhost]}
                      onPress={() => setDevFlowModal("none")}
                    >
                      <Text style={devFlowStyles.btnGhostText}>{text.devCancel}</Text>
                    </Pressable>
                    <Pressable
                      style={[devFlowStyles.btn, devFlowStyles.btnPrimary]}
                      onPress={() => {
                        setDevFlowModal("none");
                        setDevAwaitUseAfterBuy(true);
                        setMakeUpModalVisible(true);
                      }}
                    >
                      <Text style={devFlowStyles.btnPrimaryText}>{text.makeUpBuy}</Text>
                    </Pressable>
                  </View>
                </>
              )}

              {devFlowModal === "useAfterBuy" && (
                <>
                  <Text style={devFlowStyles.title}>{text.devUseAfterBuyTitle}</Text>
                  <Text style={devFlowStyles.body}>{text.devUseAfterBuyBody}</Text>
                  <View style={devFlowStyles.row}>
                    <Pressable
                      style={[devFlowStyles.btn, devFlowStyles.btnGhost]}
                      onPress={() => {
                        setDevFlowModal("none");
                        setStatsModalVisible(false);
                      }}
                    >
                      <Text style={devFlowStyles.btnGhostText}>{text.devNotNow}</Text>
                    </Pressable>
                    <Pressable
                      style={[devFlowStyles.btn, devFlowStyles.btnPrimary]}
                      onPress={() => {
                        setDevFlowModal("none");
                        handleDevUseMakeUpCard();
                      }}
                    >
                      <Text style={devFlowStyles.btnPrimaryText}>{text.devUseCard}</Text>
                    </Pressable>
                  </View>
                </>
              )}

              {devFlowModal === "success" && (
                <>
                  <Text style={devFlowStyles.title}>{text.devMakeUpSuccessTitle}</Text>
                  <Text style={devFlowStyles.body}>{text.devMakeUpSuccessBody}</Text>
                  <Pressable
                    style={[devFlowStyles.btn, devFlowStyles.btnPrimary, devFlowStyles.btnSingle]}
                    onPress={() => setDevFlowModal("none")}
                  >
                    <Text style={devFlowStyles.btnPrimaryTextStrong}>
                      {text.devOk || (locale === "zh" ? "知道了" : "OK")}
                    </Text>
                  </Pressable>
                </>
              )}
            </Pressable>
          </TouchableOpacity>
        </Modal>
      </View>
    </ImageBackground>
  );
  }

  // ─── Non-Participant View ─────────────────────────────────────────────────
  return (
    <ImageBackground
      source={homeBgSource}
      style={StyleSheet.absoluteFill}
      imageStyle={{ backgroundColor: "#FCF0DB" }}
      resizeMode="contain"
    >
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
      <View style={styles.root}>
      {/* Bottom CTA Button */}
      <Animated.View
        style={[
          styles.ctaContainer,
          { paddingBottom: insets.bottom + 9, transform: [{ scale: buttonPulse }] },
        ]}
      >
        <Pressable style={styles.ctaButton} onPress={handleJoin}>
          <LinearGradient
            colors={["#FF8C00", "#FF6B00"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.ctaButtonText}>{text.cta}</Text>
        </Pressable>
      </Animated.View>

      <JoinChallengeModal
        visible={joinModalVisible}
        onClose={() => setJoinModalVisible(false)}
        labels={text}
        onJoin={(tier) => {
          const packageCards = tier === 1 ? 0 : tier === 2 ? 1 : 3;
          void setParticipant(true);
          void setChallengeProgress({
            ...challengeProgress,
            makeUpCards: packageCards,
            iconPurchasedMakeUpCards: 0,
          });
          setJoinModalVisible(false);
        }}
      />
    </View>
    </ImageBackground>
  );
}

// ─── Non-Participant Styles ──────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  ctaContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 40,
    paddingBottom: 12,
  },
  ctaButton: {
    alignItems: "center",
    borderRadius: 24,
    justifyContent: "center",
    overflow: "hidden",
    paddingVertical: 14,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.6)",
    shadowColor: "#CC5500",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  ctaButtonText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
});

// ─── Participant Styles ──────────────────────────────────────────────────────

const pStyles = StyleSheet.create({
  root: {
    flex: 1,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 16,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 14,
  },
  kicker: {
    color: palette.softInk,
    fontSize: 13,
    fontWeight: "800",
  },
  participantHeadline: {
    color: palette.ink,
    fontSize: 25,
    fontWeight: "900",
    marginTop: 2,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.76)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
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
  vipRibbon: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    gap: 7,
    marginBottom: 12,
    paddingHorizontal: 13,
    paddingVertical: 8,
    alignSelf: "flex-start",
  },
  vipRibbonText: {
    color: palette.ink,
    fontSize: 13,
    fontWeight: "900",
  },
  heroPoster: {
    borderRadius: 30,
    overflow: "hidden",
    minHeight: 420,
    maxHeight: 520,
    flex: 1,
    borderColor: "rgba(255,255,255,0.86)",
    borderWidth: 2,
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
  heroContent: {
    flex: 1,
    justifyContent: "space-between",
    zIndex: 1,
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
  todayTaskSection: {
    backgroundColor: "rgba(255,255,255,0.72)",
    borderColor: "rgba(255,255,255,0.9)",
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 16,
    shadowColor: "#CC5500",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
  },
  todayTaskTag: {
    alignItems: "center",
    backgroundColor: palette.accentDark,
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
  statsInlineButton: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.88)",
    borderColor: palette.accentDark,
    borderRadius: 999,
    borderWidth: 1.5,
    flexDirection: "row",
    gap: 4,
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  statsInlineText: {
    color: palette.accentDark,
    fontSize: 13,
    fontWeight: "800",
  },
  meditateButton: {
    alignItems: "center",
    borderColor: "rgba(255,255,255,0.9)",
    borderRadius: 22,
    borderWidth: 2,
    justifyContent: "center",
    overflow: "hidden",
    paddingVertical: 16,
    shadowColor: "#CC5500",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
  },
  meditateButtonDone: {
    borderColor: palette.accentDark,
    shadowOpacity: 0,
  },
  meditateTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
    lineHeight: 21,
  },
  meditateTitleDone: {
    color: palette.accentDark,
  },
  makeUpEdgeButton: {
    position: "absolute",
    right: 0,
    width: 56,
    height: 56,
    zIndex: 20,
    elevation: 20,
  },
  makeUpEdgeIcon: {
    width: 56,
    height: 56,
  },
  bottomActions: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 40,
  },
  checkInMainButton: {
    alignItems: "center",
    borderRadius: 24,
    justifyContent: "center",
    overflow: "hidden",
    paddingVertical: 14,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.6)",
    shadowColor: "#CC5500",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  checkInMainButtonDone: {
    backgroundColor: palette.coral,
    borderColor: palette.coral,
    shadowOpacity: 0,
  },
  checkInMainButtonError: {
    borderColor: "rgba(255,255,255,0.9)",
    shadowColor: "#B91C1C",
  },
  checkInMainDoneInner: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  checkInMainButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  statsEdgeButton: {
    position: "absolute",
    right: 0,
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.92)",
    borderColor: "#FF8C00",
    borderWidth: 1.5,
    borderRightWidth: 0,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: 6,
    gap: 3,
    shadowColor: "#CC5500",
    shadowOffset: { width: -2, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  statsEdgeChar: {
    color: "#FF8C00",
    fontSize: 12,
    fontWeight: "800",
    lineHeight: 14,
    textAlign: "center",
  },
  devFixButton: {
    position: "absolute",
    right: 12,
    zIndex: 30,
    elevation: 30,
    backgroundColor: "#111827",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.45)",
  },
  devFixButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
});

const devFlowStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  sheet: {
    width: "100%",
    maxWidth: 340,
    // minHeight: 190,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 45,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.22,
    shadowRadius: 26,
  },
  title: {
    fontSize: 20,
    fontWeight: "900",
    color: palette.ink,
  },
  body: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: palette.softInk,
    fontWeight: "600",
  },
  row: {
    marginTop: 18,
    flexDirection: "row",
    gap: 10,
  },
  btn: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  btnGhost: {
    backgroundColor: "#F3F4F6",
  },
  btnGhostText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#374151",
  },
  btnPrimary: {
    backgroundColor: "#EF4444",
  },
  btnPrimaryText: {
    fontSize: 14,
    fontWeight: "900",
    color: "#FFFFFF",
  },
  btnPrimaryTextStrong: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: "800",
    color: "#FFFFFF",
    textAlign: "center",
    includeFontPadding: false,
    textShadowColor: "rgba(0,0,0,0.25)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1.5,
  },
  btnSingle: {
    marginTop: 18,
    minHeight: 44,
  },
});
