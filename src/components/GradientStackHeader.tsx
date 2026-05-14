import { View, Text, Pressable, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ChevronLeft, Sparkles } from "lucide-react-native";
import { colors } from "../theme/colors";
import { gradients, radii } from "../theme/tokens";

type Props = {
  title: string;
  subtitle?: string;
  onGoBack: () => void;
};

export function GradientStackHeader({ title, subtitle, onGoBack }: Props) {
  return (
    <View style={styles.wrap}>
      <LinearGradient colors={[...gradients.heroStrip]} style={StyleSheet.absoluteFill} />
      
      {/* 装饰元素 */}
      <View style={styles.decorRow}>
        <Sparkles color="#fff" size={14} />
        <Text style={styles.decorText}>MindStake</Text>
        <Sparkles color="#fff" size={14} />
      </View>
      
      <View style={styles.row}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.85 }]}
          onPress={onGoBack}
        >
          <ChevronLeft color={colors.primary} size={22} />
        </Pressable>
        <View style={styles.textBlock}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 20,
    borderBottomLeftRadius: radii.xl,
    borderBottomRightRadius: radii.xl,
    overflow: "hidden",
  },
  decorRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 10,
    zIndex: 1,
  },
  decorText: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 12,
    fontWeight: "700",
  },
  row: { flexDirection: "row", alignItems: "center", gap: 14, zIndex: 1 },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.gold,
  },
  textBlock: { flex: 1 },
  title: { color: "#fff", fontWeight: "800", fontSize: 20, textShadowColor: "rgba(0,0,0,0.15)", textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 2 },
  sub: { color: "rgba(255,255,255,0.85)", fontSize: 13, marginTop: 4, fontWeight: "600" },
});
