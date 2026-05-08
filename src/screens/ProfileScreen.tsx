import type { ReactNode } from "react";
import { View, Text, Pressable, StyleSheet, ScrollView } from "react-native";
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
} from "lucide-react-native";
import { colors } from "../theme/colors";
import { gradients, radii } from "../theme/tokens";
import { useLocale } from "../i18n/LocaleContext";
import type { MainTabParamList } from "../navigation/types";
import type { RootStackParamList } from "../navigation/types";

export default function ProfileScreen() {
  const { locale, toggleLocale, profile: t } = useLocale();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const rootNav = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={styles.root}>
      <View style={styles.bg} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <LinearGradient colors={[...gradients.heroStrip]} style={StyleSheet.absoluteFill} />
          <Text style={styles.headerTitle}>{t.title}</Text>
          <Text style={styles.headerSub}>{t.subtitle}</Text>

          <View style={styles.userCard}>
            <View style={styles.avatar}>
              <User color={colors.primary} size={28} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{t.userName}</Text>
              <Text style={styles.userEmail}>{t.userEmail}</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.sectionLabel}>{t.sectionApp}</Text>
          <ProfileRow
            icon={<Bell color={colors.primary} size={20} />}
            title={t.notifications}
            onPress={() => rootNav?.navigate("Notifications")}
          />
          <ProfileRow
            icon={<Shield color={colors.primary} size={20} />}
            title={t.privacy}
            onPress={() => rootNav?.navigate("Privacy")}
          />
          <ProfileRow
            icon={<HelpCircle color={colors.primary} size={20} />}
            title={t.help}
            onPress={() => rootNav?.navigate("Help")}
          />

          <Text style={[styles.sectionLabel, { marginTop: 22 }]}>{t.sectionLanguage}</Text>
          <View style={styles.langCard}>
            <View style={styles.langRow}>
              <View style={styles.langIconWrap}>
                <Languages color={colors.primary} size={20} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.langTitle}>{t.languageHint}</Text>
                <Text style={styles.langCurrent}>
                  {locale === "en" ? "English" : "中文"}
                </Text>
              </View>
            </View>
            <Pressable
              style={({ pressed }) => [styles.langBtn, pressed && { opacity: 0.92 }]}
              onPress={toggleLocale}
            >
              <LinearGradient colors={[colors.primary, colors.msViolet]} style={styles.langBtnInner}>
                <Text style={styles.langBtnText}>
                  {locale === "en" ? t.btnToZh : t.btnToEn}
                </Text>
              </LinearGradient>
            </Pressable>
          </View>

          <Text style={styles.version}>
            {t.version} 1.0.0
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function ProfileRow({
  icon,
  title,
  onPress,
}: {
  icon: ReactNode;
  title: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.9 }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.rowIcon}>{icon}</View>
      <Text style={styles.rowTitle}>{title}</Text>
      <ChevronRight color={colors.mutedForeground} size={18} />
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
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  headerTitle: { color: colors.foreground, fontWeight: "800", fontSize: 20, zIndex: 1 },
  headerSub: {
    color: colors.mutedForeground,
    fontSize: 12,
    marginTop: 6,
    marginBottom: 20,
    zIndex: 1,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 1,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceTint,
    borderWidth: 1,
    borderColor: colors.border,
  },
  userName: { color: colors.foreground, fontWeight: "800", fontSize: 16 },
  userEmail: { color: colors.mutedForeground, fontSize: 12, marginTop: 4 },
  body: { paddingHorizontal: 20, paddingTop: 22 },
  sectionLabel: {
    color: colors.mutedForeground,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { flex: 1, color: colors.foreground, fontSize: 14, fontWeight: "700" },
  langCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  langRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  langIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
  },
  langTitle: { color: colors.foreground, fontSize: 14, fontWeight: "700" },
  langCurrent: { color: colors.mutedForeground, fontSize: 12, marginTop: 2 },
  langBtn: { borderRadius: 14, overflow: "hidden" },
  langBtnInner: { paddingVertical: 14, alignItems: "center", justifyContent: "center" },
  langBtnText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  version: {
    textAlign: "center",
    color: colors.mutedForeground,
    fontSize: 11,
    marginTop: 24,
  },
});
