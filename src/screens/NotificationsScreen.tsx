import { View, Text, Pressable, StyleSheet, ScrollView, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Bell, CheckCircle, Sparkles } from "lucide-react-native";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { GradientStackHeader } from "../components/GradientStackHeader";
import { useLocale } from "../i18n/LocaleContext";
import { extraScreensStrings } from "../i18n/strings";
import { useNotificationsInbox } from "../context/NotificationsInboxContext";

export default function NotificationsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { locale } = useLocale();
  const t = extraScreensStrings[locale].notifications;
  const { isItemRead, markItemRead, markAllRead } = useNotificationsInbox();

  return (
    <View style={styles.root}>
      <View style={styles.bg} />
      <GradientStackHeader
        title={t.title}
        subtitle={t.subtitle}
        onGoBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* 全部已读按钮 */}
        <Pressable
          style={({ pressed }) => [styles.markAll, pressed && { opacity: 0.92 }]}
          onPress={() => {
            markAllRead();
            Alert.alert(t.markAll, t.markAllDone);
          }}
        >
          <CheckCircle color={colors.gold} size={16} />
          <Text style={styles.markAllText}>{t.markAll}</Text>
        </Pressable>

        {/* 通知列表 */}
        {t.items.map((item, i) => {
          const read = isItemRead(i);
          return (
            <Pressable
              key={i}
              onPress={() => markItemRead(i)}
              style={({ pressed }) => [pressed && { opacity: 0.96 }]}
            >
              <View style={[styles.card, read && styles.cardRead]}>
                <View style={[styles.cardIcon, read && styles.cardIconRead]}>
                  <Bell color="#fff" size={18} />
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.cardTop}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardTime}>{item.time}</Text>
                  </View>
                  <Text style={styles.cardBodyText}>{item.body}</Text>
                </View>
              </View>
            </Pressable>
          );
        })}
        
        {/* 底部提示 */}
        <View style={styles.footer}>
          <Sparkles color={colors.gold} size={14} />
          <Text style={styles.footerText}>{t.footerNote}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  bg: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 28 },
  markAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-end",
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 14,
    borderRadius: 14,
    backgroundColor: colors.goldLight,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  markAllText: { color: colors.goldDark, fontSize: 13, fontWeight: "700" },
  card: {
    flexDirection: "row",
    gap: 14,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: colors.goldLight,
  },
  cardRead: {
    opacity: 0.62,
    borderColor: "rgba(212, 175, 55, 0.35)",
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  cardIconRead: {
    backgroundColor: colors.mutedForeground,
  },
  cardBody: { flex: 1 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 8 },
  cardTitle: { flex: 1, color: colors.foreground, fontSize: 15, fontWeight: "800" },
  cardTime: { color: colors.mutedForeground, fontSize: 11, fontWeight: "600" },
  cardBodyText: { color: colors.mutedForeground, fontSize: 13, lineHeight: 20, marginTop: 6 },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 16,
    paddingVertical: 10,
  },
  footerText: { color: colors.goldDark, fontSize: 11, fontWeight: "600" },
});
