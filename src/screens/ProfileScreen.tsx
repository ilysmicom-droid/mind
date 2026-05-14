import type { ReactNode } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  Bell,
  Shield,
  HelpCircle,
  Languages,
  ChevronRight,
  User,
  Sparkles,
  Flame,
  LogIn,
  UserPlus,
  LogOut,
} from "lucide-react-native";
import { colors } from "../theme/colors";
import { gradients, radii } from "../theme/tokens";
import { useLocale } from "../i18n/LocaleContext";
import { useSession } from "../context/SessionContext";
import type { MainTabParamList } from "../navigation/types";
import type { RootStackParamList } from "../navigation/types";

export default function ProfileScreen() {
  const { locale, toggleLocale, profile: t } = useLocale();
  const { user, isVIP, isParticipant, logout, ready } = useSession();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const rootNav = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();

  const displayName = user
    ? user.nickname?.trim() || user.email || t.userName
    : "";
  const displayEmail = user?.email;

  const confirmLogout = () => {
    Alert.alert(t.logoutTitle, t.logoutMessage, [
      { text: t.cancel, style: "cancel" },
      { text: t.logoutConfirm, style: "destructive", onPress: () => void logout() },
    ]);
  };

  return (
    <View style={styles.root}>
      <View style={styles.bg} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <LinearGradient colors={[...gradients.heroStrip]} style={StyleSheet.absoluteFill} />
          
          {/* 装饰性元素 */}
          <View style={styles.headerDecor}>
            <Text style={styles.headerDecorEmoji}>{isVIP ? "👑" : "✨"}</Text>
            <Text style={styles.headerDecorText}>
              {ready && isVIP ? t.headerVip : ready && user ? t.headerSignedIn : t.headerGuest}
            </Text>
            <Text style={styles.headerDecorEmoji}>✨</Text>
          </View>
          
          <Text style={styles.headerTitle}>{t.headerHomeTitle}</Text>
          <Text style={styles.headerSub}>{t.headerHomeSub}</Text>

          {user ? (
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
                  <Text style={styles.userName}>{displayName}</Text>
                  {isParticipant ? (
                    <View style={styles.participantBadge}>
                      <Flame color="#fff" size={10} fill="#fff" />
                      <Text style={styles.participantBadgeText}>{t.participantLabel}</Text>
                    </View>
                  ) : null}
                </View>
                {displayEmail ? <Text style={styles.userEmail}>{displayEmail}</Text> : null}
                <View style={styles.luckyRow}>
                  <Text style={styles.luckyEmoji}>🍀</Text>
                  <Text style={styles.luckyText}>{t.luckyLine}</Text>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.guestCard}>
              <LinearGradient
                colors={[colors.goldLight, colors.surfaceTint, "#fff"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.guestIconWrap}>
                <LinearGradient colors={[...gradients.primary]} style={styles.guestIconGradient}>
                  <User color="#fff" size={28} />
                </LinearGradient>
              </View>
              <Text style={styles.guestTitle}>{t.guestTitle}</Text>
              <Text style={styles.guestSubtitle}>{t.guestSubtitle}</Text>
              <View style={styles.guestActions}>
                <Pressable
                  style={({ pressed }) => [styles.guestBtnPrimary, pressed && { opacity: 0.92 }]}
                  onPress={() => rootNav?.navigate("Login")}
                >
                  <LinearGradient colors={[...gradients.primary]} style={styles.guestBtnPrimaryInner}>
                    <LogIn color="#fff" size={18} />
                    <Text style={styles.guestBtnPrimaryText}>{t.login}</Text>
                  </LinearGradient>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.guestBtnOutline, pressed && { opacity: 0.92 }]}
                  onPress={() => rootNav?.navigate("Register")}
                >
                  <UserPlus color={colors.primary} size={18} />
                  <Text style={styles.guestBtnOutlineText}>{t.register}</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>

        <View style={styles.body}>
          {user ? (
            <>
              <Text style={styles.sectionLabel}>👤 {t.sectionAccount}</Text>
              <View style={styles.authSignedIn}>
                <Text style={styles.vipHint}>{isVIP ? t.vipOn : t.vipOff}</Text>
                <Pressable
                  style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.9 }]}
                  onPress={confirmLogout}
                >
                  <LogOut color={colors.primary} size={18} />
                  <Text style={styles.logoutBtnText}>{t.logoutTitle}</Text>
                </Pressable>
              </View>
            </>
          ) : null}

          <Text style={styles.sectionLabel}>⚙️ {t.sectionSettings}</Text>
          <ProfileRow
            icon={<Bell color="#fff" size={20} />}
            iconBg={colors.primary}
            title={t.notifications}
            onPress={() => rootNav?.navigate("Notifications")}
          />
          <ProfileRow
            icon={<Shield color="#fff" size={20} />}
            iconBg={colors.luckyPurple}
            title={t.privacy}
            onPress={() => rootNav?.navigate("Privacy")}
          />
          <ProfileRow
            icon={<HelpCircle color="#fff" size={20} />}
            iconBg={colors.gold}
            title={t.help}
            onPress={() => rootNav?.navigate("Help")}
          />

          <Text style={[styles.sectionLabel, { marginTop: 22 }]}>{t.sectionLanguage}</Text>
          <View style={styles.langCard}>
            <View style={styles.langRow}>
              <View style={styles.langIconWrap}>
                <Languages color="#fff" size={20} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.langTitle}>{t.languageHint}</Text>
                <Text style={styles.langCurrent}>
                  {locale === "en" ? t.languageEnglish : t.languageChinese}
                </Text>
              </View>
            </View>
            <Pressable
              style={({ pressed }) => [styles.langBtn, pressed && { opacity: 0.92, transform: [{ scale: 0.98 }] }]}
              onPress={toggleLocale}
            >
              <LinearGradient colors={[...gradients.primary]} style={styles.langBtnInner}>
                <Sparkles color="#fff" size={16} />
                <Text style={styles.langBtnText}>
                  {locale === "en" ? t.btnToZh : t.btnToEn}
                </Text>
              </LinearGradient>
            </Pressable>
          </View>

          {/* 挑战权益卡片 */}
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
                <Text style={styles.challengeCardBtnText}>{isParticipant ? t.challengeBtnJoined : t.challengeBtnJoin}</Text>
              </Pressable>
            </LinearGradient>
          </View>

          <Text style={styles.version}>
            {t.version} 1.0.0 ✨
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function ProfileRow({
  icon,
  iconBg,
  title,
  onPress,
}: {
  icon: ReactNode;
  iconBg: string;
  title: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>{icon}</View>
      <Text style={styles.rowTitle}>{title}</Text>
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
  headerTitle: { color: "#fff", fontWeight: "800", fontSize: 22, zIndex: 1, textShadowColor: "rgba(0,0,0,0.2)", textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 2 },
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
    alignItems: "center",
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
  avatarWrap: {
    position: "relative",
  },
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
  userEmail: { color: colors.mutedForeground, fontSize: 13, marginTop: 4 },
  luckyRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 },
  luckyEmoji: { fontSize: 14 },
  luckyText: { color: colors.goldDark, fontSize: 11, fontWeight: "600" },
  guestCard: {
    borderRadius: 22,
    paddingVertical: 22,
    paddingHorizontal: 20,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "rgba(255,184,0,0.45)",
    zIndex: 1,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  guestIconWrap: { alignSelf: "center", marginBottom: 14 },
  guestIconGradient: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.9)",
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 3,
  },
  guestTitle: {
    color: colors.foreground,
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: 0.2,
  },
  guestSubtitle: {
    color: colors.mutedForeground,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 21,
    marginTop: 8,
    paddingHorizontal: 4,
  },
  guestActions: { marginTop: 18, gap: 10 },
  guestBtnPrimary: { borderRadius: 16, overflow: "hidden" },
  guestBtnPrimaryInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
  },
  guestBtnPrimaryText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  guestBtnOutline: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.92)",
    borderWidth: 2,
    borderColor: colors.goldLight,
  },
  guestBtnOutlineText: { color: colors.primary, fontWeight: "800", fontSize: 16 },
  body: { paddingHorizontal: 20, paddingTop: 22 },
  sectionLabel: {
    color: colors.foreground,
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: colors.goldLight,
  },
  rowIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { flex: 1, color: colors.foreground, fontSize: 15, fontWeight: "700" },
  langCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.goldLight,
  },
  langRow: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 14 },
  langIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  langTitle: { color: colors.foreground, fontSize: 15, fontWeight: "700" },
  langCurrent: { color: colors.mutedForeground, fontSize: 13, marginTop: 2 },
  langBtn: { borderRadius: 14, overflow: "hidden" },
  langBtnInner: { 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14 
  },
  langBtnText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  challengeCard: {
    marginTop: 20,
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
  authSignedIn: { marginBottom: 8, gap: 10 },
  vipHint: { color: colors.mutedForeground, fontSize: 13, fontWeight: "600" },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 14,
    borderWidth: 2,
    borderColor: colors.goldLight,
  },
  logoutBtnText: { color: colors.primary, fontWeight: "800", fontSize: 15 },
  version: {
    textAlign: "center",
    color: colors.mutedForeground,
    fontSize: 12,
    marginTop: 24,
    fontWeight: "600",
  },
});
