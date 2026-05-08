import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Animated,
  Modal,
  Easing,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle } from "react-native-svg";
import { useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import {
  ChevronLeft,
  Play,
  Pause,
  CheckCircle,
  AlertCircle,
} from "lucide-react-native";
import type { MainTabParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { gradients, radii, spacing } from "../theme/tokens";

const phases = [
  { label: "Phase 1", range: "Day 1–7", active: false },
  { label: "Phase 2", range: "Day 8–14", active: true },
  { label: "Phase 3", range: "Day 15–21", active: false },
  { label: "Phase 4", range: "Day 22–30", active: false },
];

export default function ChallengeScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(32);
  const [showComplete, setShowComplete] = useState(false);

  const ringOuter = useMemo(() => new Animated.Value(1), []);
  const ringInner = useMemo(() => new Animated.Value(1), []);
  const playScale = useMemo(() => new Animated.Value(1), []);
  const shimmerX = useMemo(() => new Animated.Value(0), []);
  const modalOpacity = useMemo(() => new Animated.Value(0), []);
  const modalScale = useMemo(() => new Animated.Value(0.92), []);
  const modalTranslate = useMemo(() => new Animated.Value(12), []);

  useEffect(() => {
    if (!playing) {
      ringOuter.setValue(1);
      ringInner.setValue(1);
      return;
    }
    const loop = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1.06,
            duration: 1250,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 1,
            duration: 1250,
            useNativeDriver: true,
          }),
        ])
      );
    const a = loop(ringOuter, 0);
    const b = loop(ringInner, 300);
    a.start();
    b.start();
    return () => {
      a.stop();
      b.stop();
    };
  }, [playing, ringOuter, ringInner]);

  useEffect(() => {
    if (!playing) {
      shimmerX.stopAnimation();
      shimmerX.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerX, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(shimmerX, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [playing, shimmerX]);

  useEffect(() => {
    if (showComplete) {
      modalOpacity.setValue(0);
      modalScale.setValue(0.92);
      modalTranslate.setValue(12);
      Animated.parallel([
        Animated.timing(modalOpacity, {
          toValue: 1,
          duration: 240,
          useNativeDriver: true,
        }),
        Animated.spring(modalScale, {
          toValue: 1,
          friction: 7,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.spring(modalTranslate, {
          toValue: 0,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      modalOpacity.setValue(0);
      modalScale.setValue(0.92);
      modalTranslate.setValue(12);
    }
  }, [showComplete, modalOpacity, modalScale, modalTranslate]);

  const togglePlay = () => {
    setPlaying((prev) => !prev);
  };

  const barTrackWidth = Math.min(Dimensions.get("window").width - 40, 400);
  const shimmerTranslate = shimmerX.interpolate({
    inputRange: [0, 1],
    outputRange: [-64, barTrackWidth + 32],
  });

  return (
    <View style={styles.root}>
      <View style={styles.topStrip}>
        <LinearGradient colors={[...gradients.heroStrip]} style={StyleSheet.absoluteFill} />
      </View>

      <View style={styles.header}>
        <Pressable
          style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.85 }]}
          onPress={() => navigation.navigate("Home")}
        >
          <ChevronLeft color={colors.foreground} size={22} />
        </Pressable>
        <View style={styles.headerMid}>
          <Text style={styles.headerSub}>DAY 13 · PHASE 2</Text>
          <Text style={styles.headerTitle}>Body Scan Reset</Text>
        </View>
        <View style={styles.iconBtn}>
          <Text style={styles.dayBadge}>13</Text>
        </View>
      </View>

      <View style={styles.center}>
        <View style={styles.orbWrap}>
          <Svg width={220} height={220} style={StyleSheet.absoluteFill}>
            <Circle
              cx={110}
              cy={110}
              r={102}
              stroke={colors.border}
              strokeWidth={1}
              strokeDasharray="6 10"
              fill="none"
            />
          </Svg>
          <Animated.View
            style={[
              styles.ring,
              styles.ringOuter,
              { transform: [{ scale: ringOuter }] },
            ]}
          />
          <Animated.View
            style={[
              styles.ring,
              styles.ringInner,
              { transform: [{ scale: ringInner }] },
            ]}
          />
          <LinearGradient
            colors={[...gradients.orb]}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={styles.orbCore}
          >
            <LinearGradient
              colors={["rgba(255,255,255,0.35)", "transparent"]}
              style={styles.orbSheen}
            />
            <Text style={styles.timeLbl}>TIME LEFT</Text>
            <Text style={styles.timeBig}>7:24</Text>
            <Text style={styles.timeSub}>of 10:00</Text>
          </LinearGradient>
        </View>

        <View style={styles.notice}>
          <AlertCircle color={colors.msGold} size={18} />
          <Text style={styles.noticeText}>
            Stillness check active — keep your phone flat and still
          </Text>
        </View>

        <View style={styles.barSection}>
          <View style={styles.barLabels}>
            <Text style={styles.barMuted}>Progress</Text>
            <Text style={styles.barPct}>{progress}%</Text>
          </View>
          <View style={styles.barTrack}>
            <LinearGradient
              colors={[...gradients.barFill]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={[styles.barFill, { width: `${progress}%` }]}
            />
            {playing ? (
              <View style={styles.barShimmerClip} pointerEvents="none">
                <Animated.View
                  style={[
                    styles.barShimmerMove,
                    { transform: [{ translateX: shimmerTranslate }] },
                  ]}
                >
                  <LinearGradient
                    colors={[...gradients.shimmer]}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.barShimmerGrad}
                  />
                </Animated.View>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.controls}>
          <Pressable
            style={({ pressed }) => [styles.smallCtrl, pressed && { opacity: 0.88, transform: [{ scale: 0.96 }] }]}
            onPress={() => setProgress((p) => Math.max(0, p - 10))}
          >
            <Text style={styles.smallCtrlTxt}>-10s</Text>
          </Pressable>
          <Pressable
            onPress={togglePlay}
            onPressIn={() => {
              Animated.spring(playScale, {
                toValue: 0.94,
                friction: 5,
                useNativeDriver: true,
              }).start();
            }}
            onPressOut={() => {
              Animated.spring(playScale, {
                toValue: 1,
                friction: 4,
                useNativeDriver: true,
              }).start();
            }}
          >
            <Animated.View style={[styles.playShadow, { transform: [{ scale: playScale }] }]}>
              <LinearGradient
                colors={[...gradients.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.playMain}
              >
                {playing ? (
                  <Pause color="#fff" size={36} />
                ) : (
                  <View style={{ marginLeft: 4 }}>
                    <Play color="#fff" size={36} />
                  </View>
                )}
              </LinearGradient>
            </Animated.View>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.smallCtrl, pressed && { opacity: 0.88, transform: [{ scale: 0.96 }] }]}
            onPress={() => setProgress((p) => Math.min(100, p + 10))}
          >
            <Text style={styles.smallCtrlTxt}>+10s</Text>
          </Pressable>
        </View>

        <View style={styles.completeBtnWrap}>
          <Pressable
            style={({ pressed }) => [styles.completeBtn, pressed && { opacity: 0.95 }]}
            onPress={() => setShowComplete(true)}
          >
            <LinearGradient colors={[...gradients.gold]} style={styles.completeInner}>
              <CheckCircle color="#fff" size={20} />
              <Text style={styles.completeTxt}>Mark Day Complete ✓</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>

      <View style={styles.phaseStrip}>
        <View style={styles.phaseGlass}>
          {phases.map((ph, i) => (
            <View key={i} style={styles.phaseCellWrap}>
              {ph.active ? (
                <View style={styles.phaseCellActive}>
                  <Text style={styles.phaseLblActive}>{ph.label}</Text>
                  <Text style={styles.phaseRangeOn}>{ph.range}</Text>
                </View>
              ) : (
                <View style={styles.phaseCellIdle}>
                  <Text style={styles.phaseLblIdle}>{ph.label}</Text>
                  <Text style={styles.phaseRangeOff}>{ph.range}</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </View>

      <Modal visible={showComplete} transparent animationType="none" onRequestClose={() => setShowComplete(false)}>
        <Animated.View style={[styles.modalBg, { opacity: modalOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setShowComplete(false)} />
          <Animated.View
            style={[
              styles.modalCard,
              {
                opacity: modalOpacity,
                transform: [{ scale: modalScale }, { translateY: modalTranslate }],
              },
            ]}
          >
            <View style={styles.modalIcon}>
              <CheckCircle color={colors.msGold} size={36} />
            </View>
            <Text style={styles.modalTitle}>Day 13 Done!</Text>
            <Text style={styles.modalBody}>
              You&apos;re 57% of the way to your $15 reward. Keep the streak alive!
            </Text>
            <View style={styles.modalBanner}>
              <Text style={styles.modalBannerTxt}>17 days left to win $15.00</Text>
            </View>
            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalBtnViolet}
                onPress={() => {
                  setShowComplete(false);
                  navigation.navigate("Progress");
                }}
              >
                <LinearGradient colors={[...gradients.primary]} style={styles.modalBtnFill}>
                  <Text style={styles.modalBtnTxt}>View Progress</Text>
                </LinearGradient>
              </Pressable>
              <Pressable
                style={styles.modalBtnGhost}
                onPress={() => {
                  setShowComplete(false);
                  navigation.navigate("Home");
                }}
              >
                <Text style={styles.modalBtnGhostTxt}>Go Home</Text>
              </Pressable>
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  topStrip: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    borderBottomLeftRadius: radii.xl,
    borderBottomRightRadius: radii.xl,
    overflow: "hidden",
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 48,
    marginBottom: 8,
    zIndex: 1,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerMid: { alignItems: "center" },
  headerSub: { color: colors.mutedForeground, fontSize: 10, letterSpacing: 1 },
  headerTitle: { color: colors.foreground, fontWeight: "800", fontSize: 14 },
  dayBadge: { color: colors.primary, fontWeight: "800", fontSize: 12 },
  center: { flex: 1, paddingHorizontal: 20, alignItems: "center" },
  orbWrap: {
    width: 220,
    height: 220,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
    marginTop: 12,
  },
  ring: {
    position: "absolute",
    borderRadius: 999,
    borderWidth: 2,
    borderColor: colors.surfaceTint,
  },
  ringOuter: {
    width: 200,
    height: 200,
    opacity: 0.9,
  },
  ringInner: {
    width: 176,
    height: 176,
    opacity: 0.95,
  },
  orbCore: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  orbSheen: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: "48%",
    borderTopLeftRadius: 80,
    borderTopRightRadius: 80,
  },
  timeLbl: { color: "rgba(255,255,255,0.85)", fontSize: 10, letterSpacing: 1, zIndex: 1 },
  timeBig: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 38,
    marginVertical: 4,
    zIndex: 1,
  },
  timeSub: { color: "rgba(255,255,255,0.75)", fontSize: 12, zIndex: 1 },
  notice: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noticeText: { flex: 1, color: colors.foreground, fontSize: 12, lineHeight: 17 },
  barSection: { width: "100%", marginBottom: 22 },
  barLabels: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  barMuted: { color: colors.mutedForeground, fontSize: 11 },
  barPct: { color: colors.foreground, fontSize: 11, fontWeight: "800" },
  barTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.surfaceMuted,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  barFill: { height: "100%", borderRadius: 5 },
  barShimmerClip: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 5,
    overflow: "hidden",
  },
  barShimmerMove: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 72,
  },
  barShimmerGrad: { flex: 1, width: 72, height: "100%" },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 28,
    marginBottom: 22,
  },
  smallCtrl: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  smallCtrlTxt: { color: colors.foreground, fontSize: 11, fontWeight: "800" },
  playShadow: {
    borderRadius: 42,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  playMain: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: "center",
    justifyContent: "center",
  },
  completeBtnWrap: { width: "100%", borderRadius: radii.lg, marginBottom: 12 },
  completeBtn: { width: "100%", borderRadius: radii.lg, overflow: "hidden" },
  completeInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
  },
  completeTxt: { color: "#fff", fontWeight: "800", fontSize: 14 },
  phaseStrip: { paddingHorizontal: 20, paddingBottom: 22 },
  phaseGlass: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  phaseCellWrap: { flex: 1, borderRadius: 12, overflow: "hidden" },
  phaseCellActive: {
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: colors.surfaceTint,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  phaseCellIdle: {
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  phaseLblActive: { color: colors.primary, fontSize: 9, fontWeight: "800" },
  phaseLblIdle: { color: colors.mutedForeground, fontSize: 9, fontWeight: "800" },
  phaseRangeOn: { color: colors.foreground, fontSize: 8, marginTop: 2 },
  phaseRangeOff: { color: colors.mutedForeground, fontSize: 8, marginTop: 2 },
  modalBg: {
    flex: 1,
    backgroundColor: "rgba(26,31,46,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: colors.card,
    borderRadius: 26,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 2,
  },
  modalIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    backgroundColor: colors.msGoldLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTitle: { color: colors.foreground, fontWeight: "800", fontSize: 20, marginBottom: 8 },
  modalBody: {
    color: colors.mutedForeground,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 18,
  },
  modalBanner: {
    width: "100%",
    borderRadius: 14,
    paddingVertical: 12,
    marginBottom: 16,
    backgroundColor: colors.msGoldLight,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalBannerTxt: { color: colors.foreground, fontWeight: "800", fontSize: 13, textAlign: "center" },
  modalActions: { flexDirection: "row", gap: 10, width: "100%" },
  modalBtnViolet: { flex: 1, borderRadius: 14, overflow: "hidden" },
  modalBtnFill: { paddingVertical: 14, alignItems: "center" },
  modalBtnTxt: { color: "#fff", fontWeight: "800", fontSize: 14 },
  modalBtnGhost: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    backgroundColor: colors.backgroundElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalBtnGhostTxt: { color: colors.foreground, fontWeight: "800", fontSize: 14 },
});
