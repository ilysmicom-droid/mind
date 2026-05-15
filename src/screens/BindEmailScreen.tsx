import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { ChevronLeft } from "lucide-react-native";
import type { RootStackParamList } from "../navigation/types";
import { useSession } from "../context/SessionContext";
import { useLocale } from "../i18n/LocaleContext";
import { authStrings } from "../i18n/strings";
import { colors } from "../theme/colors";
import { gradients, radii, spacing } from "../theme/tokens";

type Props = NativeStackScreenProps<RootStackParamList, "BindEmail">;

export default function BindEmailScreen({ navigation }: Props) {
  const { bindEmail } = useSession();
  const { locale, profile: p } = useLocale();
  const a = authStrings[locale];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    try {
      setBusy(true);
      await bindEmail({ email, password, nickname: nickname.trim() || undefined });
      Alert.alert(p.bindEmailSuccessTitle ?? "绑定成功", p.bindEmailSuccessBody ?? "邮箱已成功绑定。", [
        { text: p.bindEmailSuccessBtn ?? "好的", onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      const msg =
        e instanceof Error && e.message === "AUTH_EMPTY_FIELDS"
          ? a.emptyFields
          : e instanceof Error
            ? e.message
            : a.retryGeneric;
      Alert.alert(a.failRegisterTitle, msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <LinearGradient colors={[...gradients.heroStrip]} style={StyleSheet.absoluteFill} />
      <Pressable
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.85 }]}
        onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.replace("Main"))}
      >
        <ChevronLeft color="#fff" size={26} />
        <Text style={styles.backText}>{a.back}</Text>
      </Pressable>

      <View style={styles.card}>
        <Text style={styles.title}>{p.bindEmail}</Text>
        <Text style={styles.hint}>{p.bindEmailHint ?? "绑定邮箱后可在新设备登录，数据同步不丢失。"}</Text>

        <Text style={styles.label}>{a.labelNickname}</Text>
        <TextInput
          style={styles.input}
          placeholder={a.placeholderNickname}
          placeholderTextColor={colors.mutedForeground}
          value={nickname}
          onChangeText={setNickname}
        />

        <Text style={styles.label}>{a.labelEmail}</Text>
        <TextInput
          style={styles.input}
          placeholder="you@example.com"
          placeholderTextColor={colors.mutedForeground}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>{a.labelPassword}</Text>
        <TextInput
          style={styles.input}
          placeholder={a.placeholderPassword}
          placeholderTextColor={colors.mutedForeground}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.92 }]}
          onPress={onSubmit}
          disabled={busy}
        >
          <LinearGradient colors={[...gradients.primary]} style={styles.primaryBtnInner}>
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>{p.bindEmailConfirm ?? "确认绑定"}</Text>
            )}
          </LinearGradient>
        </Pressable>

        <Pressable onPress={() => navigation.goBack()} style={styles.linkRow}>
          <Text style={styles.link}>{p.bindEmailLater ?? "稍后再绑"}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingTop: 56, paddingHorizontal: spacing.lg },
  back: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: spacing.lg },
  backText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  card: {
    backgroundColor: "#fff",
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: 4,
  },
  title: { fontSize: 22, fontWeight: "800", color: colors.foreground },
  hint: { fontSize: 13, color: colors.mutedForeground, marginBottom: spacing.md },
  label: { fontSize: 13, fontWeight: "600", color: colors.foreground, marginTop: spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: colors.border ?? "#e5e5e5",
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.foreground,
    marginTop: 6,
  },
  primaryBtn: { marginTop: spacing.lg, borderRadius: radii.lg, overflow: "hidden" },
  primaryBtnInner: { paddingVertical: 14, alignItems: "center", justifyContent: "center" },
  primaryBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  linkRow: { marginTop: spacing.md, alignItems: "center" },
  link: { color: colors.primary, fontSize: 14, fontWeight: "600" },
});
