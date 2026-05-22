import type { ReactNode } from "react";
import { useRef, useState, useEffect } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  Languages,
  User,
  Sparkles,
  Flame,
  ChevronRight,
  Trash2,
  HelpCircle,
  FileText,
  Shield,
  ListChecks,
  Lock,
  Info,
  LogOut,
} from "lucide-react-native";
import { colors } from "../theme/colors";
import { gradients, radii } from "../theme/tokens";
import { useLocale } from "../i18n/LocaleContext";
import { authStrings } from "../i18n/strings";
import { useSession } from "../context/SessionContext";
import type { MainTabParamList, PolicyDocumentKind, RootStackParamList } from "../navigation/types";

function randomFakeCacheLabel(): string {
  const mb = Math.random() * 140 + 16;
  return `${mb.toFixed(1)} MB`;
}

export default function ProfileScreen() {
  const { locale, toggleLocale, profile: t } = useLocale();
  const auth = authStrings[locale];
  const { user, isVIP, isParticipant, logout, challengeProgress, ready, devFactoryReset } = useSession();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const rootNav = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();

  // Best streak: compute from checkIns
  const totalCheckins = challengeProgress.checkIns.length;
  const currentStreak = challengeProgress.currentDay;

  const displayName = user
    ? user.isGuest
      ? `${t.deviceUserTitle} #${user.deviceId}`
      : (user.nickname?.trim() || user.email || t.deviceUserTitle)
    : "";

  const emailLine = user?.isGuest
    ? t.emailUnbound
    : user?.email
      ? t.emailBound.replace("{email}", user.email)
      : "";

  const confirmClearData = () => {
    Alert.alert(t.clearDataConfirmTitle, t.clearDataConfirmMessage, [
      { text: t.cancel, style: "cancel" },
      {
        text: t.clearDataConfirmBtn,
        style: "destructive",
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const cacheRegenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [fakeCacheSize, setFakeCacheSize] = useState(randomFakeCacheLabel);

  useEffect(() => {
    return () => {
      if (cacheRegenTimerRef.current) clearTimeout(cacheRegenTimerRef.current);
    };
  }, []);

  const scheduleFakeCacheRegen = () => {
    if (cacheRegenTimerRef.current) clearTimeout(cacheRegenTimerRef.current);
    const delay = 2000 + Math.random() * 5000;
    cacheRegenTimerRef.current = setTimeout(() => {
      setFakeCacheSize(randomFakeCacheLabel());
      cacheRegenTimerRef.current = null;
    }, delay);
  };

  const confirmClearCache = () => {
    Alert.alert(t.cacheClearTitle, t.cacheClearMessage, [
      { text: t.cancel, style: "cancel" },
      {
        text: t.cacheClearBtn,
        onPress: () => {
          setFakeCacheSize(t.cacheSizeZero);
          Alert.alert(t.cacheClearDoneTitle, t.cacheClearDoneBody);
          scheduleFakeCacheRegen();
        },
      },
    ]);
  };

  const confirmLogout = () => {
    Alert.alert(t.logoutTitle, t.logoutMessage, [
      { text: t.cancel, style: "cancel" },
      {
        text: t.logoutConfirm,
        style: "destructive",
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const isSignedIn = Boolean(user && !user.isGuest);

  const goPolicy = (kind: PolicyDocumentKind) => {
    rootNav?.navigate("PolicyDocument", { kind });
  };

  const DEV_VERSION_TAPS = 7;
  const DEV_VERSION_WINDOW_MS = 600;
  const devVersionTapRef = useRef({ count: 0, lastAt: 0 });

  const onVersionPress = () => {
    const now = Date.now();
    if (now - devVersionTapRef.current.lastAt > DEV_VERSION_WINDOW_MS) {
      devVersionTapRef.current.count = 0;
    }
    devVersionTapRef.current.lastAt = now;
    devVersionTapRef.current.count += 1;
    if (devVersionTapRef.current.count < DEV_VERSION_TAPS) return;
    devVersionTapRef.current.count = 0;
    Alert.alert(t.devResetTitle, t.devResetMessage, [
      { text: t.cancel, style: "cancel" },
      {
        text: t.devResetConfirm,
        style: "destructive",
        onPress: async () => {
          await devFactoryReset();
          Alert.alert(t.devResetDoneTitle, t.devResetDoneBody);
        },
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <View style={styles.bg} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <LinearGradient colors={[...gradients.heroStrip]} style={StyleSheet.absoluteFill} />

          <View style={styles.headerDecor}>
            <Text style={styles.headerDecorEmoji}>{isVIP ? "👑" : "✨"}</Text>
            <Text style={styles.headerDecorText}>
              {ready && isVIP ? t.headerVip : ready && user ? t.headerSignedIn : t.headerGuest}
            </Text>
            <Text style={styles.headerDecorEmoji}>✨</Text>
          </View>

          <Text style={styles.headerTitle}>{t.headerHomeTitle}</Text>
          <Text style={styles.headerSub}>{t.headerHomeSub}</Text>

          {/* User card */}
          <View style={styles.userCard}>
            <View style={styles.avatarWrap}>
              <View style={styles.avatar}>
                <User color="#fff" size={30} />
              </View>
              {isParticipant ? (
                <View style={styles.participantRing}>
                  <Flame color={colors.gold} size={12} />
                </View>
              ) : null}
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.userNameRow}>
                <Text style={styles.userName} numberOfLines={1}>{displayName}</Text>
                {isParticipant ? (
                  <View style={styles.participantBadge}>
                    <Flame color="#fff" size={10} fill="#fff" />
                    <Text style={styles.participantBadgeText}>{t.participantLabel}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.emailLine} numberOfLines={1}>{emailLine}</Text>

              {/* Bind email — only shown when guest */}
              {user?.isGuest ? (
                <Pressable
                  style={({ pressed }) => [styles.bindEmailLink, pressed && { opacity: 0.7 }]}
                  onPress={() => rootNav?.navigate("BindEmail")}
                >
                  <Text style={styles.bindEmailLinkText}>
                    {t.bindEmail} ↗
                  </Text>
                </Pressable>
              ) : null}

              {user?.isGuest ? (
                <Pressable
                  style={({ pressed }) => [styles.loginHintLink, pressed && { opacity: 0.5 }]}
                  onPress={() => rootNav?.navigate("Login")}
                  hitSlop={8}
                >
                  <Text style={styles.loginHintText}>{auth.linkToLogin}</Text>
                </Pressable>
              ) : null}

              <View style={styles.luckyRow}>
                <Text style={styles.luckyEmoji}>🍀</Text>
                <Text style={styles.luckyText}>{t.luckyLine}</Text>
              </View>
            </View>
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalCheckins}</Text>
              <Text style={styles.statLabel}>{t.totalCheckins}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{currentStreak}{t.daysUnit}</Text>
              <Text style={styles.statLabel}>{t.bestStreak}</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          {/* VIP hint */}
          <View style={styles.vipHintRow}>
            <Text style={styles.vipHint}>{isVIP ? t.vipStatusOn : t.vipStatusOff}</Text>
          </View>

          {/* Challenge card */}
          <View style={styles.challengeCard}>
            <LinearGradient colors={[colors.gold, colors.goldLight]} style={styles.challengeCardInner}>
              <View style={styles.challengeCardLeft}>
                <Flame color="#fff" size={28} fill="#fff" />
                <View style={styles.challengeCardText}>
                  <Text style={styles.challengeCardTitle}>
                    {isParticipant ? t.challengeJoinedTitle : t.challengeJoinTitle}
                  </Text>
                  <Text style={styles.challengeCardSub}>
                    {isParticipant ? t.challengeJoinedSub : t.challengeJoinSub}
                  </Text>
                </View>
              </View>
              <Pressable
                style={[styles.challengeCardBtn, isParticipant && { opacity: 0.85 }]}
                onPress={() => rootNav?.navigate("Upgrade")}
                disabled={isParticipant}
              >
                <Text style={styles.challengeCardBtnText}>
                  {isParticipant ? t.challengeBtnJoined : t.challengeBtnJoin}
                </Text>
              </Pressable>
            </LinearGradient>
          </View>

          {/* Language — compact row */}
          <Text style={styles.sectionLabel}>{t.sectionLanguage}</Text>
          <View style={styles.langCard}>
            <View style={styles.langRowCompact}>
              <View style={styles.langIconWrap}>
                <Languages color="#fff" size={20} />
              </View>
              <View style={styles.langTextCol}>
                <Text style={styles.langTitle}>{t.languageHint}</Text>
                <Text style={styles.langCurrent}>
                  {locale === "en" ? t.languageEnglish : t.languageChinese}
                </Text>
              </View>
              <Pressable
                style={({ pressed }) => [styles.langSwitchBtn, pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] }]}
                onPress={toggleLocale}
              >
                <LinearGradient colors={[...gradients.primary]} style={styles.langSwitchInner}>
                  <Sparkles color="#fff" size={14} />
                  <Text style={styles.langSwitchText} numberOfLines={1}>
                    {locale === "en" ? t.btnToZh : t.btnToEn}
                  </Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>

          {/* More services */}
          <Text style={[styles.sectionLabel, styles.sectionLabelSpaced]}>{t.sectionMore}</Text>
          <View style={styles.menuGroup}>
            <MenuRow
              icon={<Trash2 color={colors.primary} size={20} />}
              iconBg={colors.msDangerLight}
              title={t.rowClearCache}
              trailing={<Text style={styles.menuCacheMeta}>{fakeCacheSize}</Text>}
              onPress={confirmClearCache}
            />
            <MenuRow
              icon={<HelpCircle color="#fff" size={20} />}
              iconBg={colors.primary}
              title={t.rowHelpFeedback}
              onPress={() => rootNav?.navigate("Help")}
            />
            <MenuRow
              icon={<FileText color="#fff" size={20} />}
              iconBg={colors.gold}
              title={t.rowUserAgreement}
              onPress={() => goPolicy("userAgreement")}
            />
            <MenuRow
              icon={<Shield color="#fff" size={20} />}
              iconBg={colors.luckyPurple}
              title={t.rowPrivacyCollect}
              onPress={() => goPolicy("privacyCollect")}
            />
            <MenuRow
              icon={<ListChecks color="#fff" size={20} />}
              iconBg={colors.msSuccess}
              title={t.rowPersonalInfoList}
              onPress={() => goPolicy("personalInfoList")}
            />
            <MenuRow
              icon={<Lock color="#fff" size={20} />}
              iconBg={colors.foreground}
              title={t.rowSecurityTerms}
              onPress={() => goPolicy("securityTerms")}
            />
            <MenuRow
              icon={<Info color="#fff" size={20} />}
              iconBg={colors.goldDark}
              title={t.rowAbout}
              onPress={() => rootNav?.navigate("About")}
              isLast={!isSignedIn}
            />
            {isSignedIn ? (
              <MenuRow
                icon={<LogOut color={colors.primary} size={20} />}
                iconBg={colors.msDangerLight}
                title={t.logoutTitle}
                onPress={confirmLogout}
                isLast
              />
            ) : null}
          </View>

          {/* Clear account data */}
          {/* <Pressable
            style={({ pressed }) => [styles.clearDataBtn, pressed && { opacity: 0.7 }]}
            onPress={confirmClearData}
          >
            <Text style={styles.clearDataBtnText}>{t.clearData}</Text>
          </Pressable> */}

          <Pressable
            onPress={onVersionPress}
            hitSlop={{ top: 14, bottom: 14, left: 40, right: 40 }}
            style={({ pressed }) => [styles.versionPress, pressed && { opacity: 0.75 }]}
          >
            <Text style={styles.version}>{t.version} 1.0.0 ✨</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function MenuRow({
  icon,
  iconBg,
  title,
  onPress,
  isLast,
  trailing,
}: {
  icon: ReactNode;
  iconBg: string;
  title: string;
  onPress: () => void;
  isLast?: boolean;
  trailing?: ReactNode;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.menuRow,
        !isLast ? styles.menuRowBorder : null,
        pressed && { opacity: 0.88 },
      ]}
      onPress={onPress}
    >
      <View style={[styles.menuIconWrap, { backgroundColor: iconBg }]}>{icon}</View>
      <Text style={styles.menuTitle}>{title}</Text>
      {trailing}
      <ChevronRight color={colors.gold} size={20} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  bg: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.background },
  scroll: { paddingBottom: 28 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 24,
    borderBottomLeftRadius: radii.xl,
    borderBottomRightRadius: radii.xl,
    overflow: "hidden",
  },
  headerDecor: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 8,
    zIndex: 1,
  },
  headerDecorEmoji: { fontSize: 20 },
  headerDecorText: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
    fontWeight: "700",
  },
  headerTitle: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 22,
    zIndex: 1,
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  headerSub: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
    marginTop: 6,
    marginBottom: 20,
    zIndex: 1,
    fontWeight: "600",
  },
  userCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
    borderWidth: 2,
    borderColor: colors.gold,
    zIndex: 1,
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarWrap: { position: "relative" },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.gold,
  },
  participantRing: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.gold,
  },
  userNameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  userName: { color: colors.foreground, fontWeight: "800", fontSize: 18 },
  participantBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  participantBadgeText: { color: "#fff", fontSize: 9, fontWeight: "800" },
  emailLine: { color: colors.mutedForeground, fontSize: 13, marginTop: 4 },
  bindEmailLink: { marginTop: 6, alignSelf: "flex-start" },
  bindEmailLinkText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "600",
  },
  loginHintLink: { marginTop: 2, alignSelf: "flex-end" },
  loginHintText: {
    color: colors.mutedForeground,
    fontSize: 10,
    fontWeight: "400",
    opacity: 0.55,
  },
  luckyRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 },
  luckyEmoji: { fontSize: 14 },
  luckyText: { color: colors.goldDark, fontSize: 11, fontWeight: "600" },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 24,
    zIndex: 1,
  },
  statItem: { flex: 1, alignItems: "center" },
  statDivider: { width: 1, height: 30, backgroundColor: "rgba(255,255,255,0.35)" },
  statValue: { color: "#fff", fontSize: 20, fontWeight: "800" },
  statLabel: { color: "rgba(255,255,255,0.8)", fontSize: 11, fontWeight: "600", marginTop: 2 },
  body: { paddingHorizontal: 20, paddingTop: 22 },
  vipHintRow: { marginBottom: 10 },
  vipHint: { color: colors.mutedForeground, fontSize: 13, fontWeight: "600" },
  challengeCard: {
    marginBottom: 22,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  challengeCardInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 18,
  },
  challengeCardLeft: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  challengeCardText: {},
  challengeCardTitle: { color: "#fff", fontSize: 16, fontWeight: "800" },
  challengeCardSub: { color: "rgba(255,255,255,0.85)", fontSize: 12, marginTop: 4 },
  challengeCardBtn: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  challengeCardBtnText: { color: colors.primary, fontWeight: "800", fontSize: 13 },
  sectionLabel: {
    color: colors.foreground,
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 10,
    letterSpacing: 0.3,
  },
  sectionLabelSpaced: { marginTop: 6 },
  langCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 2,
    borderColor: colors.goldLight,
    marginBottom: 20,
  },
  langRowCompact: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  langIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  langTextCol: { flex: 1, minWidth: 0 },
  langTitle: { color: colors.foreground, fontSize: 15, fontWeight: "700" },
  langCurrent: { color: colors.mutedForeground, fontSize: 12, marginTop: 2, fontWeight: "600" },
  langSwitchBtn: {
    borderRadius: 14,
    overflow: "hidden",
    maxWidth: "42%",
    flexShrink: 0,
  },
  langSwitchInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  langSwitchText: { color: "#fff", fontWeight: "800", fontSize: 12 },
  menuGroup: {
    backgroundColor: "#fff",
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.goldLight,
    overflow: "hidden",
    marginBottom: 18,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 13,
    paddingHorizontal: 14,
    backgroundColor: "#fff",
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  menuIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  menuTitle: { flex: 1, color: colors.foreground, fontSize: 15, fontWeight: "700" },
  menuCacheMeta: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.mutedForeground,
    marginRight: 2,
    minWidth: 56,
    textAlign: "right",
  },
  clearDataBtn: { marginTop: 8, alignItems: "center" },
  clearDataBtnText: { color: colors.mutedForeground, fontSize: 12, fontWeight: "500" },
  versionPress: { alignItems: "center", paddingVertical: 10 },
  version: {
    textAlign: "center",
    color: colors.mutedForeground,
    fontSize: 12,
    marginTop: 8,
    fontWeight: "600",
  },
});
