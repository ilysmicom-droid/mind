import { View, Text, Pressable, StyleSheet, ScrollView, Linking } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HelpCircle, Mail } from "lucide-react-native";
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
        <View style={styles.heroIcon}>
          <HelpCircle color={colors.primary} size={28} />
        </View>

        {t.faqs.map((faq, i) => (
          <View key={i} style={styles.faq}>
            <Text style={styles.q}>{faq.q}</Text>
            <Text style={styles.a}>{faq.a}</Text>
          </View>
        ))}

        <Pressable
          style={({ pressed }) => [styles.contact, pressed && { opacity: 0.92 }]}
          onPress={() => Linking.openURL(`mailto:${t.contactEmail}`)}
        >
          <Mail color={colors.primary} size={20} />
          <View style={{ flex: 1 }}>
            <Text style={styles.contactLabel}>{t.contactLabel}</Text>
            <Text style={styles.contactEmail}>{t.contactEmail}</Text>
          </View>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  bg: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 28 },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.surfaceTint,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  faq: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  q: { color: colors.foreground, fontSize: 14, fontWeight: "800", marginBottom: 8 },
  a: { color: colors.mutedForeground, fontSize: 12, lineHeight: 18 },
  contact: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  contactLabel: { color: colors.foreground, fontSize: 13, fontWeight: "800" },
  contactEmail: { color: colors.primary, fontSize: 12, marginTop: 4, fontWeight: "600" },
});
