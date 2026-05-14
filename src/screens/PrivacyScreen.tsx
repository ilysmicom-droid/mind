import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Shield, Sparkles, Lock } from "lucide-react-native";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { GradientStackHeader } from "../components/GradientStackHeader";
import { useLocale } from "../i18n/LocaleContext";
import { extraScreensStrings } from "../i18n/strings";

export default function PrivacyScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { locale } = useLocale();
  const t = extraScreensStrings[locale].privacy;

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
          <Shield color="#fff" size={32} />
        </View>
        
        {t.blocks.map((block, i) => (
          <View key={i} style={styles.block}>
            <View style={styles.blockHeader}>
              <Lock color={colors.gold} size={18} />
              <Text style={styles.heading}>{block.heading}</Text>
            </View>
            <Text style={styles.body}>{block.body}</Text>
          </View>
        ))}
        
        {/* 底部提示 */}
        <View style={styles.footer}>
          <Sparkles color={colors.gold} size={16} />
          <Text style={styles.footerText}>{t.footerNote}</Text>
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
  block: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    borderWidth: 2,
    borderColor: colors.goldLight,
  },
  blockHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  heading: { color: colors.foreground, fontSize: 15, fontWeight: "800" },
  body: { color: colors.mutedForeground, fontSize: 13, lineHeight: 20 },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 20,
    backgroundColor: colors.goldLight,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  footerText: { color: colors.goldDark, fontSize: 12, fontWeight: "700" },
});
