import { View, Text, StyleSheet, ScrollView } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { GradientStackHeader } from "../components/GradientStackHeader";
import { useLocale } from "../i18n/LocaleContext";
import { profilePolicyStrings } from "../i18n/strings";

type Props = NativeStackScreenProps<RootStackParamList, "PolicyDocument">;

export default function PolicyDocumentScreen({ navigation, route }: Props) {
  const { kind } = route.params;
  const { locale } = useLocale();
  const doc = profilePolicyStrings[locale][kind];

  return (
    <View style={styles.root}>
      <View style={styles.bg} />
      <GradientStackHeader title={doc.title} onGoBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.paper}>
          <Text style={styles.body}>{doc.body}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  bg: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 36 },
  paper: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 20,
    borderWidth: 2,
    borderColor: colors.goldLight,
  },
  body: {
    color: colors.foreground,
    fontSize: 14,
    lineHeight: 24,
    fontWeight: "500",
  },
});
