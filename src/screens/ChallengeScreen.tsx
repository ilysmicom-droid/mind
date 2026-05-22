import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Dimensions,
  FlatList,
  Vibration,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import {
  ChevronLeft,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Music2,
  X,
  Clock,
  Heart,
  Flame,
  Sparkles,
  Wind,
  Moon,
  Sun,
  Waves,
  CloudRain,
  Bird,
  Crown,
  Video,
} from "lucide-react-native";
import type { MainTabParamList } from "../navigation/types";
import { gradients, radii, spacing, shadows } from "../theme/tokens";
import { useSession } from "../context/SessionContext";
import { storage } from "../utils/storage";
import { useLocale } from "../i18n/LocaleContext";
import type { AppLocale } from "../i18n/strings";
import { challengeStrings } from "../i18n/strings";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const c = {
  bgStart: "#FCF0DB",
  bgMid: "#FFF3D6",
  bgEnd: "#FFE8B8",
  accent: "#FFC942",
  accentDark: "#FF8C00",
  warm: "#FFBA5C",
  warmDeep: "#E88B00",
  coral: "#FF6B8A",
  ink: "#17211E",
  softInk: "#5D7068",
  softGray: "#F5E6C8",
  cream: "#FFF8E1",
  white: "#FFFFFF",
  gold: "#FFC942",
  goldLight: "#FFE37A",
} as const;

const TRACK_META = [
  { id: "1", duration: "15:00", icon: Sun, audioUrl: "" },
  { id: "2", duration: "20:00", icon: Waves, audioUrl: "" },
  { id: "3", duration: "18:00", icon: Bird, audioUrl: "" },
  { id: "4", duration: "25:00", icon: CloudRain, audioUrl: "" },
  { id: "5", duration: "30:00", icon: Moon, audioUrl: "" },
  { id: "6", duration: "12:00", icon: Wind, audioUrl: "" },
] as const;

type BuiltTrack = (typeof TRACK_META)[number] & { title: string; subtitle: string };

function buildTracks(locale: AppLocale): BuiltTrack[] {
  const labels = challengeStrings[locale].tracks;
  return TRACK_META.map((row, i) => ({
    ...row,
    title: labels[i].title,
    subtitle: labels[i].subtitle,
  }));
}

function missedDaysLabel(currentDay: number, ch: (typeof challengeStrings)[AppLocale]): string {
  let n = currentDay - 15;
  if (currentDay === 20) n = 1;
  else if (currentDay === 25) n = 5;
  else if (currentDay === 29) n = 9;
  const tpl = n === 1 ? ch.dayUnit : ch.dayUnitPlural;
  return tpl.replace("{n}", String(n));
}

// 呼吸动画光圈组件
const BreathRing = ({ isPlaying, progress }: { isPlaying: boolean; progress: number }) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    if (isPlaying) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.12, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.3, { duration: 4000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    } else {
      scale.value = withTiming(1, { duration: 500 });
      opacity.value = withTiming(0.35, { duration: 500 });
    }
  }, [isPlaying]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }], opacity: opacity.value }));

  return (
    <View style={breathStyles.ringWrap} pointerEvents="none">
      <Animated.View style={[breathStyles.ring, breathStyles.ringOuter, animatedStyle]} />
      <Animated.View style={[breathStyles.ring, breathStyles.ringMid, animatedStyle]} />
    </View>
  );
};

const breathStyles = StyleSheet.create({
  ringWrap: { position: "absolute", width: 240, height: 240, alignItems: "center", justifyContent: "center" },
  ring: { position: "absolute", borderRadius: 120, borderWidth: 2, borderColor: c.accent },
  ringOuter: { width: 240, height: 240, opacity: 0.25 },
  ringMid: { width: 200, height: 200, opacity: 0.4, borderStyle: "dashed" },
});

// 曲目卡片
const TrackCard = ({
  track,
  isActive,
  isPlaying,
  onPress,
  onLike,
}: {
  track: BuiltTrack;
  isActive: boolean;
  isPlaying: boolean;
  onPress: () => void;
  onLike: () => void;
}) => {
  const { locale } = useLocale();
  const ch = challengeStrings[locale];
  const scale = useSharedValue(1);
  const liked = useSharedValue(0);
  const IconComponent = track.icon;

  const handlePressIn = () => { scale.value = withSpring(0.97, { damping: 15 }); };
  const handlePressOut = () => { scale.value = withSpring(1, { damping: 15 }); };
  const handleLike = () => {
    liked.value = withSequence(withSpring(1.3, { damping: 10 }), withSpring(1, { damping: 15 }));
    onLike();
  };

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: liked.value }] }));

  return (
    <Pressable onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <Animated.View style={animatedStyle}>
        <LinearGradient
          colors={isActive ? [c.cream, "#FFF5CC"] : [c.white, c.softGray]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[trackStyles.card, isActive && trackStyles.cardActive]}
        >
          <View style={[trackStyles.iconWrap, isActive && { backgroundColor: c.accent + "30" }]}>
            <IconComponent size={22} color={isActive ? c.accentDark : c.softInk} />
          </View>
          <View style={trackStyles.info}>
            <Text style={[trackStyles.title, isActive && trackStyles.titleActive]}>{track.title}</Text>
            <Text style={[trackStyles.sub, isActive && trackStyles.subActive]}>{track.subtitle}</Text>
          </View>
          <View style={trackStyles.right}>
            <View style={trackStyles.duration}>
              <Clock size={11} color={c.softInk} />
              <Text style={trackStyles.durationText}>{track.duration}</Text>
            </View>
            <Pressable onPress={handleLike} hitSlop={12}>
              <Animated.View style={heartStyle}>
                <Heart size={16} color={isActive ? c.coral : c.softInk} fill={isActive ? c.coral : "transparent"} />
              </Animated.View>
            </Pressable>
          </View>
          {isActive && (
            <View style={trackStyles.activeBadge}>
              <Text style={trackStyles.activeBadgeText}>{isPlaying ? ch.playing : ch.paused}</Text>
            </View>
          )}
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
};

const trackStyles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderRadius: radii.lg,
    ...shadows.cardSoft,
  },
  cardActive: {
    borderWidth: 1.5,
    borderColor: c.accent,
    ...shadows.cardLift,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: c.softGray,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  info: { flex: 1 },
  title: { fontSize: 14, fontWeight: "700", color: c.ink },
  titleActive: { color: c.ink },
  sub: { fontSize: 12, color: c.softInk, marginTop: 2 },
  subActive: { color: c.softInk },
  right: { alignItems: "flex-end", gap: spacing.sm },
  duration: { flexDirection: "row", alignItems: "center", gap: 3 },
  durationText: { fontSize: 12, color: c.softInk, fontWeight: "600" },
  activeBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: c.accent,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  activeBadgeText: { color: c.white, fontSize: 10, fontWeight: "700" },
});

// 播放列表弹窗
const PlaylistModal = ({
  visible,
  tracks,
  currentTrackId,
  isPlaying,
  onSelectTrack,
  onClose,
}: {
  visible: boolean;
  tracks: BuiltTrack[];
  currentTrackId: string;
  isPlaying: boolean;
  onSelectTrack: (trackId: string) => void;
  onClose: () => void;
}) => {
  const { locale } = useLocale();
  const ch = challengeStrings[locale];
  if (!visible) return null;

  return (
    <View style={modalStyles.overlay}>
      <Pressable style={modalStyles.backdrop} onPress={onClose} />
      <View style={modalStyles.container}>
        <View style={modalStyles.header}>
          <View style={modalStyles.handle} />
          <View style={modalStyles.titleRow}>
            <Music2 size={22} color={c.accentDark} />
            <Text style={modalStyles.title}>{ch.playlistTitle}</Text>
          </View>
          <Pressable onPress={onClose} hitSlop={12}>
            <X size={22} color={c.ink} />
          </Pressable>
        </View>
        <FlatList
          data={tracks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TrackCard
              track={item}
              isActive={item.id === currentTrackId}
              isPlaying={isPlaying}
              onPress={() => onSelectTrack(item.id)}
              onLike={() => Vibration.vibrate(10)}
            />
          )}
          contentContainerStyle={modalStyles.content}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

const modalStyles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: "flex-end" },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.4)" },
  container: {
    backgroundColor: c.white,
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    maxHeight: SCREEN_HEIGHT * 0.75,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: c.softGray,
  },
  handle: {
    position: "absolute",
    top: spacing.sm,
    alignSelf: "center",
    width: 36,
    height: 4,
    backgroundColor: c.softGray,
    borderRadius: 2,
  },
  titleRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  title: { fontSize: 18, fontWeight: "800", color: c.ink },
  content: { padding: spacing.lg, gap: spacing.md },
});

// 广告弹窗
const AdModal = ({
  visible,
  adsWatched,
  isVIP,
  onWatchAd,
  onSubscribeVIP,
  onClose,
}: {
  visible: boolean;
  adsWatched: number;
  isVIP: boolean;
  onWatchAd: () => void;
  onSubscribeVIP: () => void;
  onClose: () => void;
}) => {
  const { locale } = useLocale();
  const ch = challengeStrings[locale];
  if (!visible) return null;

  return (
    <View style={centerModalStyles.overlay}>
      <Pressable style={centerModalStyles.backdrop} onPress={onClose} />
      <View style={centerModalStyles.card}>
        <Pressable style={centerModalStyles.closeBtn} onPress={onClose}>
          <X size={18} color={c.softInk} />
        </Pressable>
        <View style={[centerModalStyles.icon, { backgroundColor: c.accent }]}>
          <Video size={32} color={c.white} />
        </View>
        <Text style={centerModalStyles.title}>{ch.adTitle}</Text>
        <Text style={centerModalStyles.message}>{ch.adBody}</Text>
        <View style={centerModalStyles.progressWrap}>
          <Text style={centerModalStyles.progressText}>{ch.adProgress.replace("{n}", String(adsWatched))}</Text>
          <View style={centerModalStyles.progressBar}>
            <LinearGradient colors={[c.accent, c.warm]} style={[centerModalStyles.progressFill, { width: `${(adsWatched / 3) * 100}%` }]} />
          </View>
        </View>
        <Pressable style={centerModalStyles.btn} onPress={onWatchAd}>
          <LinearGradient colors={[c.accent, c.accentDark]} style={centerModalStyles.btnGrad}>
            <Video size={18} color={c.white} />
            <Text style={centerModalStyles.btnText}>{adsWatched >= 3 ? ch.adDone : ch.adWatch}</Text>
          </LinearGradient>
        </Pressable>
        <View style={centerModalStyles.divider}>
          <View style={centerModalStyles.divLine} />
          <Text style={centerModalStyles.divText}>{ch.or}</Text>
          <View style={centerModalStyles.divLine} />
        </View>
        <Pressable style={centerModalStyles.vipBtn} onPress={onSubscribeVIP}>
          <Crown size={18} color={c.gold} />
          <Text style={centerModalStyles.vipBtnText}>{ch.vipCta}</Text>
          <View style={centerModalStyles.priceTag}>
            <Text style={centerModalStyles.priceText}>$4.99</Text>
          </View>
        </Pressable>
        <Text style={centerModalStyles.vipNote}>{ch.vipNote}</Text>
      </View>
    </View>
  );
};

const centerModalStyles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center", padding: spacing.xl },
  backdrop: { ...StyleSheet.absoluteFillObject },
  card: { backgroundColor: c.white, borderRadius: radii.xxl, padding: spacing.xl, alignItems: "center", width: "100%", maxWidth: 300, position: "relative" },
  closeBtn: {
    position: "absolute", top: spacing.md, right: spacing.md,
    width: 30, height: 30, borderRadius: 15, backgroundColor: c.softGray, alignItems: "center", justifyContent: "center",
  },
  icon: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", marginBottom: spacing.lg },
  title: { fontSize: 22, fontWeight: "800", color: c.ink, marginBottom: spacing.sm },
  message: { fontSize: 13, color: c.softInk, textAlign: "center", marginBottom: spacing.lg },
  progressWrap: { width: "100%", marginBottom: spacing.lg },
  progressText: { fontSize: 13, color: c.ink, fontWeight: "600", textAlign: "center", marginBottom: spacing.sm },
  progressBar: { height: 8, backgroundColor: c.softGray, borderRadius: 4, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 4 },
  btn: { width: "100%", marginBottom: spacing.md },
  btnGrad: { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 13, borderRadius: radii.lg, gap: spacing.sm },
  btnText: { color: c.white, fontSize: 15, fontWeight: "700" },
  divider: { flexDirection: "row", alignItems: "center", width: "100%", marginBottom: spacing.md, gap: spacing.md },
  divLine: { flex: 1, height: 1, backgroundColor: c.softGray },
  divText: { color: c.softInk, fontSize: 12, fontWeight: "600" },
  vipBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    width: "100%", paddingVertical: 13, paddingHorizontal: spacing.lg,
    borderRadius: radii.lg, borderWidth: 2, borderColor: c.gold, marginBottom: spacing.sm, gap: spacing.sm,
  },
  vipBtnText: { color: c.gold, fontSize: 15, fontWeight: "700" },
  priceTag: { backgroundColor: c.gold, paddingHorizontal: 9, paddingVertical: 3, borderRadius: radii.sm },
  priceText: { color: c.white, fontSize: 12, fontWeight: "800" },
  vipNote: { fontSize: 12, color: c.softInk },
});

// 补签卡弹窗
const MissDayModal = ({
  visible,
  currentDay,
  missDayPrice,
  onBuyCard,
  onClose,
}: {
  visible: boolean;
  currentDay: number;
  missDayPrice: number;
  onBuyCard: () => void;
  onClose: () => void;
}) => {
  const { locale } = useLocale();
  const ch = challengeStrings[locale];
  if (!visible) return null;
  const missed = missedDaysLabel(currentDay, ch);

  return (
    <View style={centerModalStyles.overlay}>
      <Pressable style={centerModalStyles.backdrop} onPress={onClose} />
      <View style={centerModalStyles.card}>
        <Pressable style={centerModalStyles.closeBtn} onPress={onClose}>
          <X size={18} color={c.softInk} />
        </Pressable>
        <View style={[centerModalStyles.icon, { backgroundColor: c.accent }]}>
          <Clock size={32} color={c.white} />
        </View>
        <Text style={centerModalStyles.title}>{ch.missTitle}</Text>
        <Text style={[centerModalStyles.message, { marginBottom: spacing.md }]}>
          {ch.missBody.replace("{days}", missed)}
        </Text>
        <View style={[centerModalStyles.progressWrap, { backgroundColor: c.softGray, padding: spacing.md, borderRadius: radii.md, marginBottom: spacing.lg }]}>
          <Text style={{ color: c.ink, fontSize: 13, fontWeight: "600" }}>{ch.missHint}</Text>
        </View>
        <Pressable style={centerModalStyles.btn} onPress={onBuyCard}>
          <LinearGradient colors={[c.accent, c.accentDark]} style={centerModalStyles.btnGrad}>
            <Text style={[centerModalStyles.btnText, { flex: 1, textAlign: "center" }]}>{ch.missBuy}</Text>
            <View style={{ backgroundColor: "rgba(255,255,255,0.3)", paddingHorizontal: 10, paddingVertical: 3, borderRadius: radii.sm }}>
              <Text style={{ color: c.white, fontSize: 13, fontWeight: "800" }}>${missDayPrice.toFixed(2)}</Text>
            </View>
          </LinearGradient>
        </Pressable>
        <Text style={centerModalStyles.vipNote}>{ch.missFooter}</Text>
      </View>
    </View>
  );
};

export default function ChallengeScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const { locale } = useLocale();
  const ch = challengeStrings[locale];
  const tracks = useMemo(() => buildTracks(locale), [locale]);
  const { isVIP, setVIP, challengeProgress, setChallengeProgress } = useSession();
  const currentDay = challengeProgress.currentDay;
  const lastCheckInDay = challengeProgress.lastCheckInDay;

  const [isPlaying, setIsPlaying] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [currentTrackId, setCurrentTrackId] = useState("1");
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [likedTracks, setLikedTracks] = useState<Set<string>>(new Set());
  const [showAdModal, setShowAdModal] = useState(false);
  const [adsWatched, setAdsWatched] = useState(0);
  const [pendingComplete, setPendingComplete] = useState(false);
  const [showMissDayModal, setShowMissDayModal] = useState(false);
  const [missDayPrice, setMissDayPrice] = useState(0.99);
  const completionHandled = useRef(false);

  const streakPulse = useSharedValue(1);

  const currentTrack = useMemo(
    () => tracks.find((t) => t.id === currentTrackId) || tracks[0],
    [tracks, currentTrackId]
  );

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress((p) => {
          const missedDays = currentDay - lastCheckInDay;
          if (p >= 95 && !pendingComplete) {
            if (missedDays > 1) {
              setPendingComplete(true);
              setIsPlaying(false);
              if (currentDay >= 29) setMissDayPrice(2.99);
              else if (currentDay >= 25) setMissDayPrice(1.99);
              else setMissDayPrice(0.99);
              setShowMissDayModal(true);
              return p;
            }
            if (currentDay > 15 && !isVIP) {
              setPendingComplete(true);
              setIsPlaying(false);
              setShowAdModal(true);
            }
            return p;
          }
          if (p >= 100) {
            setIsPlaying(false);
            setIsComplete(true);
            setPendingComplete(false);
            Vibration.vibrate([0, 200, 100, 200]);
            return 100;
          }
          return p + 0.5;
        });
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, pendingComplete, isVIP, currentDay, lastCheckInDay]);

  useEffect(() => {
    if (!isComplete) { completionHandled.current = false; return; }
    if (completionHandled.current) return;
    completionHandled.current = true;
    void (async () => {
      const p = await storage.getChallengeProgress();
      const nextLast = p.currentDay;
      const nextCurrent = Math.min(30, p.currentDay + 1);
      await setChallengeProgress({ currentDay: nextCurrent, lastCheckInDay: nextLast });
      const d = new Date();
      const todayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      await storage.addCheckin(todayStr);
    })();
  }, [isComplete, setChallengeProgress]);

  useEffect(() => {
    streakPulse.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  const streakStyle = useAnimatedStyle(() => ({ transform: [{ scale: streakPulse.value }] }));

  const handlePlayPause = useCallback(() => { setIsPlaying((p) => !p); }, []);

  const handleSelectTrack = useCallback((trackId: string) => {
    setCurrentTrackId(trackId);
    setProgress(0);
    setShowPlaylist(false);
    setTimeout(() => setIsPlaying(true), 300);
  }, []);

  const handleSkipBack = useCallback(() => {
    const currentIndex = tracks.findIndex((t) => t.id === currentTrackId);
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : tracks.length - 1;
    setCurrentTrackId(tracks[prevIndex].id);
    setProgress(0);
  }, [currentTrackId, tracks]);

  const handleSkipForward = useCallback(() => {
    const currentIndex = tracks.findIndex((t) => t.id === currentTrackId);
    const nextIndex = currentIndex < tracks.length - 1 ? currentIndex + 1 : 0;
    setCurrentTrackId(tracks[nextIndex].id);
    setProgress(0);
  }, [currentTrackId, tracks]);

  const handleLikeTrack = useCallback((trackId: string) => {
    setLikedTracks((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(trackId)) newSet.delete(trackId);
      else newSet.add(trackId);
      return newSet;
    });
  }, []);

  const handleWatchAd = useCallback(() => {
    if (adsWatched < 3) {
      setTimeout(() => {
        setAdsWatched((prev) => {
          const newCount = prev + 1;
          if (newCount >= 3) { setShowAdModal(false); setIsPlaying(true); }
          return newCount;
        });
      }, 2000);
    }
  }, [adsWatched]);

  const handleSubscribeVIP = useCallback(async () => {
    await setVIP(true);
    setShowAdModal(false);
    setIsPlaying(true);
  }, [setVIP]);

  const handleCloseAdModal = useCallback(() => {
    setShowAdModal(false);
    setPendingComplete(false);
    setProgress(0);
  }, []);

  const handleBuyMissDayCard = useCallback(async () => {
    await setChallengeProgress({ currentDay, lastCheckInDay: currentDay });
    setShowMissDayModal(false);
    setPendingComplete(false);
    setIsPlaying(true);
  }, [currentDay, setChallengeProgress]);

  const handleCloseMissDayModal = useCallback(() => {
    setShowMissDayModal(false);
    setPendingComplete(false);
    setProgress(0);
  }, []);

  const remainingMin = Math.floor((100 - progress) * 0.09);
  const remainingSec = Math.floor(((100 - progress) * 9) % 60);
  const IconComponent = currentTrack.icon;

  return (
    <View style={styles.root}>
      {/* 背景 */}
      <LinearGradient colors={[c.bgStart, c.bgMid, c.bgEnd]} style={StyleSheet.absoluteFill} />

      {/* 头部 */}
      <View style={styles.header}>
        <Pressable style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]} onPress={() => navigation.navigate("Home")}>
          <ChevronLeft size={22} color={c.ink} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerDay}>{ch.headerDay.replace("{n}", String(currentDay))}</Text>
          <Text style={styles.headerSub}>{ch.headerSubtitle}</Text>
        </View>
        <Animated.View style={[styles.streakBadge, streakStyle]}>
          <Flame size={16} color={c.white} />
          <Text style={styles.streakNum}>{currentDay}</Text>
        </Animated.View>
      </View>

      {/* 内容 */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* 中央圆形播控区 */}
        <View style={styles.centerSection}>
          {/* 背景光圈 */}
          <BreathRing isPlaying={isPlaying} progress={progress} />

          {/* 主圆形卡片 */}
          <LinearGradient
            colors={[c.white, "#FAFAFA"]}
            style={styles.mainCircle}
          >
            {/* 曲目图标 */}
            <View style={styles.trackIconWrap}>
              <IconComponent size={32} color={c.accentDark} />
            </View>

            {/* 时间 */}
            <Text style={styles.remainTime}>
              {remainingMin}:{remainingSec.toString().padStart(2, "0")}
            </Text>
            <Text style={styles.timeHint}>{isPlaying ? ch.focusing : ch.ready}</Text>

            {/* 进度条 */}
            <View style={styles.progressWrap}>
              <View style={styles.progressTrack}>
                <LinearGradient colors={[c.accent, c.warm]} style={[styles.progressFill, { width: `${progress}%` }]} />
              </View>
              <View style={[styles.progressThumb, { left: `${progress}%` }]} />
            </View>
            <Text style={styles.progressLabel}>{Math.floor(progress)}% · {currentTrack.title}</Text>
          </LinearGradient>

          {/* 控制按钮 */}
          <View style={styles.controls}>
            <Pressable style={styles.ctrlBtn} onPress={() => setShowPlaylist(true)} hitSlop={12}>
              <Music2 size={22} color={c.ink} />
            </Pressable>
            <Pressable style={styles.skipBtn} onPress={handleSkipBack} hitSlop={12}>
              <SkipBack size={24} color={c.ink} />
            </Pressable>
            <Pressable onPress={handlePlayPause}>
              <LinearGradient colors={[c.accent, c.accentDark]} style={styles.playBtn}>
                {isPlaying ? <Pause size={30} color={c.white} /> : <View style={{ marginLeft: 3 }}><Play size={30} color={c.white} /></View>}
              </LinearGradient>
            </Pressable>
            <Pressable style={styles.skipBtn} onPress={handleSkipForward} hitSlop={12}>
              <SkipForward size={24} color={c.ink} />
            </Pressable>
            <Pressable style={styles.ctrlBtn} hitSlop={12}>
              <Volume2 size={22} color={c.ink} />
            </Pressable>
          </View>
        </View>

        {/* 快捷曲目列表 */}
        <View style={styles.tracksSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Sparkles size={18} color={c.gold} />
              <Text style={styles.sectionTitle}>{ch.recommended}</Text>
            </View>
            <Pressable onPress={() => setShowPlaylist(true)}>
              <Text style={styles.seeAll}>{ch.seeAll}</Text>
            </Pressable>
          </View>
          <View style={styles.tracksList}>
            {tracks.map((track) => (
              <TrackCard
                key={track.id}
                track={track}
                isActive={track.id === currentTrackId}
                isPlaying={isPlaying && track.id === currentTrackId}
                onPress={() => handleSelectTrack(track.id)}
                onLike={() => handleLikeTrack(track.id)}
              />
            ))}
          </View>
        </View>

        {__DEV__ ? (
          <View style={styles.debugSection}>
            <Text style={styles.debugTitle}>{ch.debugTitle}</Text>
            <Pressable style={styles.debugBtn} onPress={() => { void setChallengeProgress({ currentDay: 16, lastCheckInDay: 15 }); setProgress(95); setPendingComplete(true); setShowAdModal(true); setIsPlaying(false); }}>
              <Text style={styles.debugBtnText}>{ch.debugAd}</Text>
            </Pressable>
            <Pressable style={styles.debugBtn} onPress={() => { void setChallengeProgress({ currentDay: 20, lastCheckInDay: 15 }); setProgress(95); setPendingComplete(true); setShowMissDayModal(true); setMissDayPrice(0.99); setIsPlaying(false); }}>
              <Text style={styles.debugBtnText}>{ch.debugMiss20}</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>

      {/* 完成弹窗 */}
      {isComplete && (
        <View style={completeStyles.overlay}>
          <View style={completeStyles.card}>
            <View style={[completeStyles.icon, { backgroundColor: c.accent }]}>
              <Sparkles size={36} color={c.white} />
            </View>
            <Text style={completeStyles.title}>{ch.completeTitle}</Text>
            <Text style={completeStyles.message}>{ch.completeBody}</Text>
            <View style={completeStyles.stats}>
              <View style={completeStyles.stat}>
                <Text style={completeStyles.statVal}>{isVIP ? "+80" : "+20"}</Text>
                <Text style={completeStyles.statLabel}>{ch.coins}</Text>
              </View>
              <View style={completeStyles.stat}>
                <Text style={completeStyles.statVal}>{challengeProgress.lastCheckInDay > 0 ? (challengeProgress.lastCheckInDay === 1 ? ch.dayUnit.replace("{n}", "1") : ch.dayUnitPlural.replace("{n}", String(challengeProgress.lastCheckInDay))) : "—"}</Text>
                <Text style={completeStyles.statLabel}>{ch.streak}</Text>
              </View>
              <View style={completeStyles.stat}>
                <Text style={completeStyles.statVal}>{isVIP ? "$299" : ch.rewardVipUnlock}</Text>
                <Text style={completeStyles.statLabel}>{ch.reward}</Text>
              </View>
            </View>
            <Pressable style={completeStyles.btn} onPress={() => { setIsComplete(false); setProgress(0); }}>
              <LinearGradient colors={[c.accent, c.accentDark]} style={completeStyles.btnGrad}>
                <Text style={completeStyles.btnText}>{ch.continue}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      )}

      <PlaylistModal
        visible={showPlaylist}
        tracks={tracks}
        currentTrackId={currentTrackId}
        isPlaying={isPlaying}
        onSelectTrack={handleSelectTrack}
        onClose={() => setShowPlaylist(false)}
      />
      <AdModal
        visible={showAdModal}
        adsWatched={adsWatched}
        isVIP={isVIP}
        onWatchAd={handleWatchAd}
        onSubscribeVIP={handleSubscribeVIP}
        onClose={handleCloseAdModal}
      />
      <MissDayModal
        visible={showMissDayModal}
        currentDay={currentDay}
        missDayPrice={missDayPrice}
        onBuyCard={handleBuyMissDayCard}
        onClose={handleCloseMissDayModal}
      />
    </View>
  );
}

const completeStyles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },
  card: {
    backgroundColor: c.white,
    borderRadius: radii.xxl,
    padding: spacing.xl,
    alignItems: "center",
    width: "100%",
    maxWidth: 320,
  },
  icon: {
    width: 72, height: 72, borderRadius: 36,
    alignItems: "center", justifyContent: "center",
    marginBottom: spacing.lg,
  },
  title: { fontSize: 24, fontWeight: "800", color: c.ink, marginBottom: spacing.sm },
  message: { fontSize: 14, color: c.softInk, textAlign: "center", marginBottom: spacing.lg },
  stats: { flexDirection: "row", marginBottom: spacing.xl, gap: spacing.xl },
  stat: { alignItems: "center" },
  statVal: { fontSize: 18, fontWeight: "800", color: c.ink },
  statLabel: { fontSize: 11, color: c.softInk, marginTop: 2 },
  btn: { width: "100%" },
  btnGrad: { paddingVertical: 15, borderRadius: radii.lg, alignItems: "center" },
  btnText: { color: c.white, fontSize: 16, fontWeight: "800" },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.softGray },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: 52,
    paddingBottom: spacing.md,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: c.white,
    alignItems: "center", justifyContent: "center",
    ...shadows.cardSoft,
  },
  backBtnPressed: { opacity: 0.8, transform: [{ scale: 0.95 }] },
  headerCenter: { alignItems: "center" },
  headerDay: { fontSize: 26, fontWeight: "800", color: c.ink },
  headerSub: { fontSize: 12, color: c.softInk, fontWeight: "600", marginTop: 2 },
  streakBadge: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: c.accent, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 20, gap: 4,
  },
  streakNum: { color: c.white, fontSize: 15, fontWeight: "800" },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: spacing.lg, paddingBottom: 120 },

  centerSection: { alignItems: "center", paddingVertical: spacing.xl },

  mainCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.cardGlow,
  },
  trackIconWrap: {
    width: 52, height: 52, borderRadius: 16,
    backgroundColor: c.cream,
    alignItems: "center", justifyContent: "center",
    marginBottom: spacing.sm,
  },
  remainTime: { fontSize: 38, fontWeight: "800", color: c.ink, letterSpacing: -1 },
  timeHint: { fontSize: 12, color: c.softInk, fontWeight: "600", marginBottom: spacing.md },
  progressWrap: { width: 160, marginBottom: spacing.xs, position: "relative" },
  progressTrack: { height: 5, backgroundColor: c.softGray, borderRadius: 3, overflow: "visible" },
  progressFill: { height: "100%", borderRadius: 3 },
  progressThumb: {
    position: "absolute", top: -5,
    width: 15, height: 15, borderRadius: 8,
    backgroundColor: c.accentDark,
    marginLeft: -7.5,
    borderWidth: 3, borderColor: c.white,
    ...shadows.cardSoft,
  },
  progressLabel: { fontSize: 11, color: c.softInk, fontWeight: "600" },

  controls: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xl,
    gap: spacing.lg,
  },
  ctrlBtn: { padding: spacing.sm },
  skipBtn: { padding: spacing.sm },
  playBtn: {
    width: 68, height: 68, borderRadius: 34,
    alignItems: "center", justifyContent: "center",
    ...shadows.cardGlow,
  },

  tracksSection: { marginBottom: spacing.xl },
  sectionHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: spacing.md,
  },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  sectionTitle: { fontSize: 17, fontWeight: "800", color: c.ink },
  seeAll: { fontSize: 13, color: c.accentDark, fontWeight: "700" },
  tracksList: { gap: spacing.md },

  debugSection: {
    backgroundColor: "rgba(88,214,179,0.1)",
    borderRadius: radii.lg, padding: spacing.md, marginBottom: spacing.md,
  },
  debugTitle: { color: c.softInk, fontSize: 12, fontWeight: "700", marginBottom: spacing.sm, textAlign: "center" },
  debugBtn: {
    backgroundColor: c.softGray, paddingVertical: 11, paddingHorizontal: spacing.lg,
    borderRadius: radii.md, alignItems: "center", marginBottom: spacing.sm,
  },
  debugBtnText: { color: c.softInk, fontSize: 13, fontWeight: "600" },
});
