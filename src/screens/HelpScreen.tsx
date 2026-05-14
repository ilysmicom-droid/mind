import { View, Text, Pressable, StyleSheet, ScrollView, Linking } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HelpCircle, Mail, Sparkles } from "lucide-react-native";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { GradientStackHeader } from "../components/GradientStackHeader";
import { useLocale } from "../i18n/LocaleContext";
import { extraScreensStrings } from "../i18n/strings";

export default function HelpScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { locale } = useLocale();
  const t = extraScreensStrings[locale].help;

  return (
    <View style={styles.root}>
      <View style={styles.bg} />
      <GradientStackHeader
        title={t.title}
        subtitle={t.subtitle}
        onGoBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* 图标 */}
        <View style={styles.heroIcon}>
          <HelpCircle color="#fff" size={32} />
        </View>

        {/* FAQ列表 */}
        {t.faqs.map((faq, i) => (
          <View key={i} style={styles.faq}>
            <Text style={styles.q}>❓ {faq.q}</Text>
            <Text style={styles.a}>💡 {faq.a}</Text>
          </View>
        ))}

        {/* 联系按钮 */}
        <Pressable
          style={({ pressed }) => [styles.contact, pressed && { opacity: 0.92, transform: [{ scale: 0.98 }] }]}
          onPress={() => Linking.openURL(`mailto:${t.contactEmail}`)}
        >
          <View style={styles.contactIcon}>
            <Mail color="#fff" size={22} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.contactLabel}>{t.contactLabel}</Text>
            <Text style={styles.contactEmail}>{t.contactEmail}</Text>
          </View>
        </Pressable>
        
        {/* 底部提示 */}
        <View style={styles.tip}>
          <Sparkles color={colors.gold} size={16} />
          <Text style={styles.tipText}>{t.footerNote}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  bg: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 28 },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 22,
    borderWidth: 3,
    borderColor: "#fff",
  },
  faq: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    borderWidth: 2,
    borderColor: colors.goldLight,
  },
  q: { color: colors.foreground, fontSize: 15, fontWeight: "800", marginBottom: 10 },
  a: { color: colors.mutedForeground, fontSize: 13, lineHeight: 20 },
  contact: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 18,
    marginTop: 8,
    borderWidth: 2,
    borderColor: colors.gold,
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  contactLabel: { color: colors.foreground, fontSize: 14, fontWeight: "800" },
  contactEmail: { color: colors.primary, fontSize: 13, marginTop: 4, fontWeight: "600" },
  tip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 20,
    backgroundColor: colors.goldLight,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  tipText: { color: colors.goldDark, fontSize: 12, fontWeight: "700" },
});
