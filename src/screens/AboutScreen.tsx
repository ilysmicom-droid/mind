import { View, Text, StyleSheet, ScrollView } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Sparkles } from "lucide-react-native";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { gradients, radii } from "../theme/tokens";
import { GradientStackHeader } from "../components/GradientStackHeader";
import { useLocale } from "../i18n/LocaleContext";
import { LinearGradient } from "expo-linear-gradient";

type Props = NativeStackScreenProps<RootStackParamList, "About">;

export default function AboutScreen({ navigation }: Props) {
  const { profile: t } = useLocale();

  return (
    <View style={styles.root}>
      <View style={styles.bg} />
      <GradientStackHeader
        title={t.rowAbout}
        subtitle={t.aboutSubtitle}
        onGoBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <LinearGradient colors={[...gradients.primary]} style={styles.heroIcon}>
            <Sparkles color="#fff" size={36} />
          </LinearGradient>
          <Text style={styles.appName}>MindStake</Text>
          <Text style={styles.versionLine}>
            {t.version} 1.0.0
          </Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.body}>{t.aboutBody}</Text>
        </View>
        <Text style={styles.copy}>{t.aboutCopyright}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  bg: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 },
  hero: { alignItems: "center", marginBottom: 22 },
  heroIcon: {
    width: 88,
    height: 88,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    borderWidth: 3,
    borderColor: colors.gold,
  },
  appName: { fontSize: 26, fontWeight: "900", color: colors.foreground, letterSpacing: 0.5 },
  versionLine: { marginTop: 6, fontSize: 13, color: colors.mutedForeground, fontWeight: "600" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 20,
    borderWidth: 2,
    borderColor: colors.goldLight,
    marginBottom: 20,
  },
  body: { fontSize: 14, lineHeight: 24, color: colors.foreground, fontWeight: "500" },
  copy: { textAlign: "center", fontSize: 12, color: colors.mutedForeground, fontWeight: "600" },
});
