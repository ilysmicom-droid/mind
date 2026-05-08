import { View, Text, Pressable, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ChevronLeft } from "lucide-react-native";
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
      <View style={styles.row}>
        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.85 }]}
          onPress={onGoBack}
        >
          <ChevronLeft color={colors.foreground} size={22} />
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
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 14, zIndex: 1 },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  textBlock: { flex: 1 },
  title: { color: colors.foreground, fontWeight: "800", fontSize: 18 },
  sub: { color: colors.mutedForeground, fontSize: 12, marginTop: 4 },
});
