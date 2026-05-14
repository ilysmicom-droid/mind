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
  interpolate,
  Extrapolation,
  Easing,
  runOnJS,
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
  ListMusic,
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
  Coffee,
  Crown,
  Video,
} from "lucide-react-native";
import type { MainTabParamList } from "../navigation/types";
import { colors } from "../theme/colors";
import { gradients, radii, spacing } from "../theme/tokens";
import { useSession } from "../context/SessionContext";
import { storage } from "../utils/storage";
import { useLocale } from "../i18n/LocaleContext";
import type { AppLocale } from "../i18n/strings";
import { challengeStrings } from "../i18n/strings";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const TRACK_META = [
  {
    id: "1",
    duration: "15:00",
    icon: Sun,
    gradient: ["#FF9A56", "#FF6B95"] as const,
    audioUrl: "https://example.com/audio/morning.mp3",
  },
  {
    id: "2",
    duration: "20:00",
    icon: Waves,
    gradient: ["#4FACFE", "#00F2FE"] as const,
    audioUrl: "https://example.com/audio/ocean.mp3",
  },
  {
    id: "3",
    duration: "18:00",
    icon: Bird,
    gradient: ["#43E97B", "#38F9D7"] as const,
    audioUrl: "https://example.com/audio/forest.mp3",
  },
  {
    id: "4",
    duration: "25:00",
    icon: CloudRain,
    gradient: ["#667EEA", "#764BA2"] as const,
    audioUrl: "https://example.com/audio/rain.mp3",
  },
  {
    id: "5",
    duration: "30:00",
    icon: Moon,
    gradient: ["#1A1A2E", "#16213E"] as const,
    audioUrl: "https://example.com/audio/sleep.mp3",
  },
  {
    id: "6",
    duration: "12:00",
    icon: Wind,
    gradient: ["#A8EDEA", "#FED6E3"] as const,
    audioUrl: "https://example.com/audio/breathing.mp3",
  },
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

// 发光粒子组件
const ParticleEffect = ({ count = 20 }: { count?: number }) => {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        size: Math.random() * 4 + 2,
        startX: Math.random() * SCREEN_WIDTH,
        startY: Math.random() * 300,
        duration: Math.random() * 3000 + 2000,
        delay: Math.random() * 2000,
      })),
    [count]
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((p) => (
        <AnimatedParticle key={p.id} {...p} />
      ))}
    </View>
  );
};

const AnimatedParticle = ({
  size,
  startX,
  startY,
  duration,
  delay,
}: {
  id: number;
  size: number;
  startX: number;
  startY: number;
  duration: number;
  delay: number;
}) => {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    const animate = () => {
      translateY.value = withRepeat(
        withTiming(-200, { duration, easing: Easing.out(Easing.quad) }),
        -1,
        false
      );
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: duration / 2 }),
          withTiming(0, { duration: duration / 2 })
        ),
        -1,
        false
      );
    };

    const timeout = setTimeout(animate, delay);
    return () => clearTimeout(timeout);
  }, [duration, delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          left: startX,
          top: startY,
          width: size,
          height: size,
          borderRadius: size / 2,
        },
        animatedStyle,
      ]}
    />
  );
};

// 音频波形可视化组件
const AudioWaveform = ({
  isPlaying,
  color = colors.gold,
}: {
  isPlaying: boolean;
  color?: string;
}) => {
  const bars = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        id: i,
        baseHeight: Math.random() * 20 + 10,
        delay: i * 50,
      })),
    []
  );

  return (
    <View style={styles.waveform}>
      {bars.map((bar) => (
        <AnimatedBar
          key={bar.id}
          isPlaying={isPlaying}
          baseHeight={bar.baseHeight}
          delay={bar.delay}
          color={color}
        />
      ))}
    </View>
  );
};

const AnimatedBar = ({
  isPlaying,
  baseHeight,
  delay,
  color,
}: {
  isPlaying: boolean;
  baseHeight: number;
  delay: number;
  color: string;
}) => {
  const heightAnim = useSharedValue(baseHeight);

  useEffect(() => {
    if (isPlaying) {
      const animate = () => {
        const randomHeight = Math.random() * 30 + 10;
        heightAnim.value = withSequence(
          withTiming(randomHeight, {
            duration: 200 + Math.random() * 200,
            easing: Easing.inOut(Easing.quad),
          }),
          withTiming(baseHeight, {
            duration: 200 + Math.random() * 200,
            easing: Easing.inOut(Easing.quad),
          })
        );
      };

      const interval = setInterval(animate, 300 + delay);
      return () => clearInterval(interval);
    } else {
      heightAnim.value = withTiming(baseHeight, { duration: 300 });
    }
  }, [isPlaying, delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    height: heightAnim.value,
  }));

  return <Animated.View style={[styles.waveBar, { backgroundColor: color }, animatedStyle]} />;
};

// 曲目卡片组件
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
  const IconComponent = track.icon;
  const liked = useSharedValue(0);

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  const handleLike = () => {
    liked.value = withSequence(
      withSpring(1.3, { damping: 10 }),
      withSpring(1, { damping: 15 })
    );
    onLike();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: liked.value }],
  }));

  return (
    <View>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Animated.View style={animatedStyle}>
          <LinearGradient
            colors={isActive ? [track.gradient[0], track.gradient[1], track.gradient[0]] : ["#FFFFFF", "#F8F9FA"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.trackCard,
              isActive && styles.trackCardActive,
            ]}
          >
            <View style={styles.trackIconWrap}>
              <View
                style={[
                  styles.trackIconBg,
                  { backgroundColor: track.gradient[0] + "30" },
                ]}
              >
                <IconComponent
                  size={24}
                  color={isActive ? "#FFFFFF" : track.gradient[0]}
                />
              </View>
              {isActive && isPlaying && (
                <View style={styles.playingIndicator}>
                  <AudioWaveform isPlaying={isPlaying} color="#FFFFFF" />
                </View>
              )}
            </View>

            <View style={styles.trackInfo}>
              <Text
                style={[
                  styles.trackTitle,
                  isActive && styles.trackTitleActive,
                ]}
              >
                {track.title}
              </Text>
              <Text
                style={[
                  styles.trackSubtitle,
                  isActive && styles.trackSubtitleActive,
                ]}
              >
                {track.subtitle}
              </Text>
            </View>

            <View style={styles.trackMeta}>
              <View style={styles.trackDuration}>
                <Clock size={12} color={isActive ? "rgba(255,255,255,0.8)" : colors.mutedForeground} />
                <Text
                  style={[
                    styles.durationText,
                    isActive && styles.durationTextActive,
                  ]}
                >
                  {track.duration}
                </Text>
              </View>

              <Pressable onPress={handleLike} hitSlop={12}>
                <Animated.View style={heartStyle}>
                  <Heart
                    size={18}
                    color={isActive ? "#FFFFFF" : colors.mutedForeground}
                    fill={isActive ? "#FFFFFF" : "transparent"}
                  />
                </Animated.View>
              </Pressable>
            </View>

            {isActive && (
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>
                  {isPlaying ? ch.playing : ch.paused}
                </Text>
              </View>
            )}
          </LinearGradient>
        </Animated.View>
      </Pressable>
    </View>
  );
};

// 主播放控件组件
const MainPlayer = ({
  isPlaying,
  currentTrack,
  progress,
  onPlayPause,
  onSkipBack,
  onSkipForward,
  onShowPlaylist,
}: {
  isPlaying: boolean;
  currentTrack: BuiltTrack;
  progress: number;
  onPlayPause: () => void;
  onSkipBack: () => void;
  onSkipForward: () => void;
  onShowPlaylist: () => void;
}) => {
  const { locale } = useLocale();
  const ch = challengeStrings[locale];
  const playButtonScale = useSharedValue(1);
  const IconComponent = currentTrack.icon;

  const handlePressIn = () => {
    playButtonScale.value = withSpring(0.9, { damping: 15 });
  };

  const handlePressOut = () => {
    playButtonScale.value = withSpring(1, { damping: 15 });
  };

  const playButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playButtonScale.value }],
  }));

  return (
    <View style={styles.mainPlayer}>
      {/* 当前曲目信息 */}
      <View style={styles.nowPlaying}>
        <View
          style={[
            styles.nowPlayingIcon,
            { backgroundColor: currentTrack.gradient[0] },
          ]}
        >
          <IconComponent size={28} color="#FFFFFF" />
        </View>
        <View style={styles.nowPlayingInfo}>
          <Text style={styles.nowPlayingLabel}>{ch.nowPlaying}</Text>
          <Text style={styles.nowPlayingTitle}>{currentTrack.title}</Text>
        </View>
      </View>

      {/* 进度条 */}
      <View style={styles.progressSection}>
        <View style={styles.progressTrack}>
          <LinearGradient
            colors={[currentTrack.gradient[0], currentTrack.gradient[1]]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={[styles.progressFill, { width: `${progress}%` }]}
          />
          <View
            style={[
              styles.progressThumb,
              {
                left: `${progress}%`,
                backgroundColor: currentTrack.gradient[0],
              },
            ]}
          />
        </View>
        <View style={styles.progressTime}>
          <Text style={styles.progressTimeText}>
            {Math.floor(progress * 0.15)}:{(Math.floor(progress * 9) % 60)
              .toString()
              .padStart(2, "0")}
          </Text>
          <Text style={styles.progressTimeText}>{currentTrack.duration}</Text>
        </View>
      </View>

      {/* 控制按钮 */}
      <View style={styles.controls}>
        <Pressable
          style={styles.controlBtn}
          onPress={onShowPlaylist}
          hitSlop={12}
        >
          <ListMusic size={24} color={colors.foreground} />
        </Pressable>

        <Pressable
          style={styles.controlBtn}
          onPress={onSkipBack}
          hitSlop={12}
        >
          <SkipBack size={28} color={colors.foreground} />
        </Pressable>

        <Pressable
          onPress={onPlayPause}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
        >
          <Animated.View style={playButtonStyle}>
            <LinearGradient
              colors={[currentTrack.gradient[0], currentTrack.gradient[1]]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.playButton}
            >
              {isPlaying ? (
                <Pause size={32} color="#FFFFFF" />
              ) : (
                <View style={{ marginLeft: 3 }}>
                  <Play size={32} color="#FFFFFF" />
                </View>
              )}
            </LinearGradient>
          </Animated.View>
        </Pressable>

        <Pressable
          style={styles.controlBtn}
          onPress={onSkipForward}
          hitSlop={12}
        >
          <SkipForward size={28} color={colors.foreground} />
        </Pressable>

        <Pressable
          style={styles.controlBtn}
          onPress={() => {}}
          hitSlop={12}
        >
          <Volume2 size={24} color={colors.foreground} />
        </Pressable>
      </View>
    </View>
  );
};

// 广告弹窗组件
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
    <View style={styles.adOverlay}>
      <Pressable style={styles.adBackdrop} onPress={onClose} />
      <View style={styles.adCard}>
        <Pressable style={styles.adCloseButton} onPress={onClose}>
          <X size={20} color={colors.mutedForeground} />
        </Pressable>

        <View style={styles.adIcon}>
          <Video size={40} color="#FFFFFF" />
        </View>

        <Text style={styles.adTitle}>{ch.adTitle}</Text>
        <Text style={styles.adMessage}>{ch.adBody}</Text>

        {/* 广告进度 */}
        <View style={styles.adProgress}>
          <Text style={styles.adProgressText}>{ch.adProgress.replace("{n}", String(adsWatched))}</Text>
          <View style={styles.adProgressBar}>
            <LinearGradient
              colors={[colors.primary, colors.primaryLight]}
              style={[styles.adProgressFill, { width: `${(adsWatched / 3) * 100}%` }]}
            />
          </View>
        </View>

        {/* 观看广告按钮 */}
        <Pressable style={styles.adButton} onPress={onWatchAd}>
          <LinearGradient
            colors={[colors.primary, colors.primaryLight]}
            style={styles.adButtonGradient}
          >
            <Video size={20} color="#FFFFFF" />
            <Text style={styles.adButtonText}>
              {adsWatched >= 3 ? ch.adDone : ch.adWatch}
            </Text>
          </LinearGradient>
        </Pressable>

        {/* 分隔线 */}
        <View style={styles.adDivider}>
          <View style={styles.adDividerLine} />
          <Text style={styles.adDividerText}>{ch.or}</Text>
          <View style={styles.adDividerLine} />
        </View>

        {/* VIP按钮 */}
        <Pressable style={styles.vipButton} onPress={onSubscribeVIP}>
          <Crown size={20} color={colors.gold} />
          <Text style={styles.vipButtonText}>{ch.vipCta}</Text>
          <View style={styles.vipPriceTag}>
            <Text style={styles.vipPriceText}>$4.99</Text>
          </View>
        </Pressable>

        <Text style={styles.vipBenefitText}>{ch.vipNote}</Text>
      </View>
    </View>
  );
};

// 补签卡弹窗组件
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
    <View style={styles.missDayOverlay}>
      <Pressable style={styles.missDayBackdrop} onPress={onClose} />
      <View style={styles.missDayCard}>
        <Pressable style={styles.missDayCloseButton} onPress={onClose}>
          <X size={20} color={colors.mutedForeground} />
        </Pressable>

        <View style={styles.missDayIcon}>
          <Clock size={40} color="#FFFFFF" />
        </View>

        <Text style={styles.missDayTitle}>{ch.missTitle}</Text>
        <Text style={styles.missDayMessage}>
          {ch.missBody.replace("{days}", missed)}
        </Text>

        <View style={styles.missDayInfo}>
          <Text style={styles.missDayInfoText}>{ch.missHint}</Text>
        </View>

        {/* 购买补签卡按钮 */}
        <Pressable style={styles.missDayButton} onPress={onBuyCard}>
          <LinearGradient
            colors={[colors.primary, colors.primaryLight]}
            style={styles.missDayButtonGradient}
          >
            <Text style={styles.missDayButtonText}>{ch.missBuy}</Text>
            <View style={styles.missDayPriceTag}>
              <Text style={styles.missDayPriceText}>${missDayPrice.toFixed(2)}</Text>
            </View>
          </LinearGradient>
        </Pressable>

        <Text style={styles.missDayBenefitText}>{ch.missFooter}</Text>
      </View>
    </View>
  );
};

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
    <View style={styles.playlistOverlay}>
      <Pressable style={styles.playlistBackdrop} onPress={onClose} />
      <View style={styles.playlistContainer}>
        <View style={styles.playlistHeader}>
          <View style={styles.playlistHandle} />
          <View style={styles.playlistTitleRow}>
            <Music2 size={24} color={colors.gold} />
            <Text style={styles.playlistTitle}>{ch.playlistTitle}</Text>
          </View>
          <Pressable onPress={onClose} hitSlop={12}>
            <X size={24} color={colors.foreground} />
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
          contentContainerStyle={styles.playlistContent}
          showsVerticalScrollIndicator={false}
        />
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

  // 状态管理
  const [isPlaying, setIsPlaying] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [showStats, setShowStats] = useState(true);
  const [currentTrackId, setCurrentTrackId] = useState("1");
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [likedTracks, setLikedTracks] = useState<Set<string>>(new Set());
  const [showAdModal, setShowAdModal] = useState(false);
  const [adsWatched, setAdsWatched] = useState(0);
  const [pendingComplete, setPendingComplete] = useState(false);
  const [showMissDayModal, setShowMissDayModal] = useState(false); // 补签弹窗
  const [missDayPrice, setMissDayPrice] = useState(0.99); // 补签卡价格
  const completionHandled = useRef(false);

  // 动画值
  const headerOpacity = useSharedValue(1);
  const contentTranslateY = useSharedValue(0);
  const breatheScale = useSharedValue(1);
  const breatheOpacity = useSharedValue(0.6);
  const cardRotation = useSharedValue(0);
  const streakPulse = useSharedValue(1);

  // 获取当前曲目
  const currentTrack = useMemo(
    () => tracks.find((t) => t.id === currentTrackId) || tracks[0],
    [tracks, currentTrackId]
  );

  // 模拟播放进度
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress((p) => {
          // 检查是否漏打卡（当前天数与上次打卡天数差距大于1，且未购买补签卡）
          const missedDays = currentDay - lastCheckInDay;
          if (p >= 95 && !pendingComplete) {
            // 检查漏打卡情况
            if (missedDays > 1) {
              // 显示补签卡弹窗
              setPendingComplete(true);
              setIsPlaying(false);
              // 根据漏打卡天数设置价格
              if (currentDay >= 29) {
                setMissDayPrice(2.99);
              } else if (currentDay >= 25) {
                setMissDayPrice(1.99);
              } else {
                setMissDayPrice(0.99);
              }
              setShowMissDayModal(true);
              return p;
            }
            // 天数大于15才需要看广告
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

  // 冥想完成：推进挑战天数、同步 Stats 打卡
  useEffect(() => {
    if (!isComplete) {
      completionHandled.current = false;
      return;
    }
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

  // 呼吸动画
  useEffect(() => {
    const animate = () => {
      breatheScale.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
      breatheOpacity.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.4, { duration: 4000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    };

    if (isPlaying) {
      animate();
    } else {
      breatheScale.value = withTiming(1, { duration: 300 });
      breatheOpacity.value = withTiming(0.6, { duration: 300 });
    }
  }, [isPlaying]);

  // 连续天数脉冲动画
  useEffect(() => {
    streakPulse.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  // 动画样式
  const breatheStyle = useAnimatedStyle(() => ({
    transform: [{ scale: breatheScale.value }],
    opacity: breatheOpacity.value,
  }));

  const streakStyle = useAnimatedStyle(() => ({
    transform: [{ scale: streakPulse.value }],
  }));

  // 事件处理
  const handlePlayPause = useCallback(() => {
    setIsPlaying((p) => !p);
    setShowStats(true);
  }, []);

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
      if (newSet.has(trackId)) {
        newSet.delete(trackId);
      } else {
        newSet.add(trackId);
      }
      return newSet;
    });
  }, []);

  // 观看广告
  const handleWatchAd = useCallback(() => {
    if (adsWatched < 3) {
      // 模拟观看广告（实际应调用广告SDK）
      setTimeout(() => {
        setAdsWatched((prev) => {
          const newCount = prev + 1;
          if (newCount >= 3) {
            // 看完3个广告，完成任务
            setShowAdModal(false);
            setIsPlaying(true);
          }
          return newCount;
        });
      }, 2000);
    }
  }, [adsWatched]);

  // 订阅VIP
  const handleSubscribeVIP = useCallback(async () => {
    await setVIP(true);
    setShowAdModal(false);
    setIsPlaying(true);
  }, [setVIP]);

  // 关闭广告弹窗
  const handleCloseAdModal = useCallback(() => {
    setShowAdModal(false);
    setPendingComplete(false);
    setProgress(0);
  }, []);

  // 购买补签卡
  const handleBuyMissDayCard = useCallback(async () => {
    await setChallengeProgress({ currentDay, lastCheckInDay: currentDay });
    setShowMissDayModal(false);
    setPendingComplete(false);
    setIsPlaying(true);
  }, [currentDay, setChallengeProgress]);

  // 关闭补签弹窗（放弃打卡）
  const handleCloseMissDayModal = useCallback(() => {
    setShowMissDayModal(false);
    setPendingComplete(false);
    setProgress(0);
  }, []);

  return (
    <View style={styles.root}>
      {/* 背景渐变 */}
      <LinearGradient
        colors={[...gradients.hero]}
        style={StyleSheet.absoluteFill}
      />

      {/* 粒子效果 */}
      <ParticleEffect count={15} />

      {/* 头部 */}
      <View style={styles.header}>
        <Pressable
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.backButtonPressed,
          ]}
          onPress={() => navigation.navigate("Home")}
        >
          <ChevronLeft size={24} color="#FFFFFF" />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerDay}>{ch.headerDay.replace("{n}", String(currentDay))}</Text>
          <Text style={styles.headerSubtitle}>{ch.headerSubtitle}</Text>
        </View>

        <Animated.View style={[styles.streakBadge, streakStyle]}>
          <Flame size={18} color="#FFFFFF" />
          <Text style={styles.streakText}>{currentDay}</Text>
        </Animated.View>
      </View>

      {/* 主要内容 */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 冥想球区域 */}
        <View style={styles.orbSection}>
          <Animated.View style={[styles.breatheOrb, breatheStyle]}>
            <LinearGradient
              colors={[currentTrack.gradient[0], currentTrack.gradient[1], currentTrack.gradient[0]]}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={styles.orbGradient}
            >
              <View style={styles.orbInner}>
                <Text style={styles.orbTimeLabel}>{ch.timeLeft}</Text>
                <Text style={styles.orbTime}>
                  {Math.floor((100 - progress) * 0.09)}:
                  {Math.floor(((100 - progress) * 9) % 60)
                    .toString()
                    .padStart(2, "0")}
                </Text>
                <Text style={styles.orbStatus}>
                  {isPlaying ? ch.focusing : ch.ready}
                </Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* 外圈装饰 */}
          <View style={styles.orbRing} />
          <View style={[styles.orbRing, styles.orbRing2]} />

          {/* 波形指示器 */}
          <View style={styles.waveIndicator}>
            <AudioWaveform isPlaying={isPlaying} color={currentTrack.gradient[0]} />
          </View>
        </View>

        {/* 统计卡片 */}
        {showStats && (
          <View style={styles.statsSection}>
            <View style={styles.statCard}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>15</Text>
                <Text style={styles.statLabel}>{ch.statGoal}</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{Math.floor(progress)}%</Text>
                <Text style={styles.statLabel}>{ch.statProgress}</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>43%</Text>
                <Text style={styles.statLabel}>{ch.statChallenge}</Text>
              </View>
            </View>
          </View>
        )}

        {/* 主播放器 */}
        <MainPlayer
          isPlaying={isPlaying}
          currentTrack={currentTrack}
          progress={progress}
          onPlayPause={handlePlayPause}
          onSkipBack={handleSkipBack}
          onSkipForward={handleSkipForward}
          onShowPlaylist={() => setShowPlaylist(true)}
        />

        {__DEV__ ? (
        <View style={styles.debugSection}>
          <Text style={styles.debugSectionTitle}>{ch.debugTitle}</Text>

          {/* 测试广告弹窗 */}
          <Pressable
            style={styles.debugButton}
            onPress={() => {
              void setChallengeProgress({ currentDay: 16, lastCheckInDay: 15 });
              setProgress(95);
              setPendingComplete(true);
              setShowAdModal(true);
              setIsPlaying(false);
            }}
          >
            <Text style={styles.debugButtonText}>{ch.debugAd}</Text>
          </Pressable>

          {/* 测试补签弹窗 - 20天 */}
          <Pressable
            style={styles.debugButton}
            onPress={() => {
              void setChallengeProgress({ currentDay: 20, lastCheckInDay: 15 });
              setProgress(95);
              setPendingComplete(true);
              setShowMissDayModal(true);
              setMissDayPrice(0.99);
              setIsPlaying(false);
            }}
          >
            <Text style={styles.debugButtonText}>{ch.debugMiss20}</Text>
          </Pressable>

          {/* 测试补签弹窗 - 25天 */}
          <Pressable
            style={styles.debugButton}
            onPress={() => {
              void setChallengeProgress({ currentDay: 25, lastCheckInDay: 15 });
              setProgress(95);
              setPendingComplete(true);
              setShowMissDayModal(true);
              setMissDayPrice(1.99);
              setIsPlaying(false);
            }}
          >
            <Text style={styles.debugButtonText}>{ch.debugMiss25}</Text>
          </Pressable>

          {/* 测试补签弹窗 - 29天 */}
          <Pressable
            style={styles.debugButton}
            onPress={() => {
              void setChallengeProgress({ currentDay: 29, lastCheckInDay: 15 });
              setProgress(95);
              setPendingComplete(true);
              setShowMissDayModal(true);
              setMissDayPrice(2.99);
              setIsPlaying(false);
            }}
          >
            <Text style={styles.debugButtonText}>{ch.debugMiss29}</Text>
          </Pressable>
        </View>
        ) : null}

        {/* 曲目列表预览 */}
        <View style={styles.tracksSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Sparkles size={20} color={colors.gold} />
              <Text style={styles.sectionTitle}>{ch.recommended}</Text>
            </View>
            <Pressable onPress={() => setShowPlaylist(true)}>
              <Text style={styles.seeAllText}>{ch.seeAll}</Text>
            </Pressable>
          </View>

          <View style={styles.tracksList}>
            {tracks.slice(0, 3).map((track) => (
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
      </ScrollView>

      {/* 完成弹窗 */}
      {isComplete && (
        <View style={styles.completeOverlay}>
          <View style={styles.completeCard}>
            <View style={styles.completeIcon}>
              <Sparkles size={40} color="#FFFFFF" />
            </View>
            <Text style={styles.completeTitle}>{ch.completeTitle}</Text>
            <Text style={styles.completeMessage}>
              {ch.completeBody}
            </Text>
            <View style={styles.completeStats}>
              <View style={styles.completeStat}>
                <Text style={styles.completeStatValue}>{isVIP ? "+80" : "+20"}</Text>
                <Text style={styles.completeStatLabel}>{ch.coins}</Text>
              </View>
              <View style={styles.completeStat}>
                <Text style={styles.completeStatValue}>
                  {challengeProgress.lastCheckInDay > 0
                    ? (challengeProgress.lastCheckInDay === 1
                        ? ch.dayUnit.replace("{n}", "1")
                        : ch.dayUnitPlural.replace("{n}", String(challengeProgress.lastCheckInDay)))
                    : "—"}
                </Text>
                <Text style={styles.completeStatLabel}>{ch.streak}</Text>
              </View>
              <View style={styles.completeStat}>
                <Text style={styles.completeStatValue}>{isVIP ? "$299" : ch.rewardVipUnlock}</Text>
                <Text style={styles.completeStatLabel}>{ch.reward}</Text>
              </View>
            </View>
            <LinearGradient
              colors={[...gradients.gold]}
              style={styles.completeButton}
            >
              <Pressable
                style={styles.completeButtonInner}
                onPress={() => {
                  setIsComplete(false);
                  setProgress(0);
                }}
              >
                <Text style={styles.completeButtonText}>{ch.continue}</Text>
              </Pressable>
            </LinearGradient>
          </View>
        </View>
      )}

      {/* 播放列表弹窗 */}
      <PlaylistModal
        visible={showPlaylist}
        tracks={tracks}
        currentTrackId={currentTrackId}
        isPlaying={isPlaying}
        onSelectTrack={handleSelectTrack}
        onClose={() => setShowPlaylist(false)}
      />

      {/* 广告弹窗 */}
      <AdModal
        visible={showAdModal}
        adsWatched={adsWatched}
        isVIP={isVIP}
        onWatchAd={handleWatchAd}
        onSubscribeVIP={handleSubscribeVIP}
        onClose={handleCloseAdModal}
      />

      {/* 补签卡弹窗 */}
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

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // 头部样式
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: 50,
    paddingBottom: spacing.md,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonPressed: {
    backgroundColor: "rgba(255,255,255,0.3)",
    transform: [{ scale: 0.95 }],
  },
  headerCenter: {
    alignItems: "center",
  },
  headerDay: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  streakText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },

  // 滚动视图
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 120,
  },

  // 冥想球区域
  orbSection: {
    alignItems: "center",
    justifyContent: "center",
    height: 280,
    marginBottom: spacing.lg,
  },
  breatheOrb: {
    width: 180,
    height: 180,
    borderRadius: 90,
    overflow: "hidden",
  },
  orbGradient: {
    flex: 1,
    borderRadius: 90,
    overflow: "hidden",
  },
  orbInner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  orbTimeLabel: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 12,
    fontWeight: "600",
  },
  orbTime: {
    color: "#FFFFFF",
    fontSize: 42,
    fontWeight: "800",
    marginVertical: 4,
  },
  orbStatus: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    fontWeight: "500",
  },
  orbRing: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
    borderStyle: "dashed",
  },
  orbRing2: {
    width: 260,
    height: 260,
    borderRadius: 130,
    borderColor: "rgba(255,255,255,0.15)",
  },
  waveIndicator: {
    position: "absolute",
    bottom: 20,
    width: 120,
    height: 30,
  },

  // 波形
  waveform: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    height: 30,
  },
  waveBar: {
    width: 4,
    borderRadius: 2,
    minHeight: 6,
  },

  // 统计区域
  statsSection: {
    marginBottom: spacing.lg,
  },
  statCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: radii.lg,
    padding: spacing.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    color: colors.foreground,
    fontSize: 22,
    fontWeight: "800",
  },
  statLabel: {
    color: colors.mutedForeground,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.borderSubtle,
    marginHorizontal: spacing.md,
  },

  // 主播放器
  mainPlayer: {
    backgroundColor: "#FFFFFF",
    borderRadius: radii.xl,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  nowPlaying: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  nowPlayingIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  nowPlayingInfo: {
    flex: 1,
  },
  nowPlayingLabel: {
    color: colors.mutedForeground,
    fontSize: 11,
    fontWeight: "600",
  },
  nowPlayingTitle: {
    color: colors.foreground,
    fontSize: 20,
    fontWeight: "800",
    marginTop: 2,
  },
  progressSection: {
    marginBottom: spacing.lg,
  },
  progressTrack: {
    height: 6,
    backgroundColor: colors.borderSubtle,
    borderRadius: 3,
    overflow: "visible",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressThumb: {
    position: "absolute",
    top: -5,
    width: 16,
    height: 16,
    borderRadius: 8,
    marginLeft: -8,
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  progressTime: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.sm,
  },
  progressTimeText: {
    color: colors.mutedForeground,
    fontSize: 12,
    fontWeight: "600",
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
  },
  controlBtn: {
    padding: spacing.sm,
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },

  // 粒子效果
  particle: {
    position: "absolute",
    backgroundColor: "rgba(255,255,255,0.8)",
  },

  // 调试区域
  debugSection: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  debugSectionTitle: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: spacing.sm,
    textAlign: "center",
  },

  // 调试按钮
  debugButton: {
    backgroundColor: colors.borderSubtle,
    paddingVertical: 12,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.lg,
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  debugButtonText: {
    color: colors.mutedForeground,
    fontSize: 13,
    fontWeight: "600",
  },

  // 曲目列表
  tracksSection: {
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  sectionTitle: {
    color: colors.foreground,
    fontSize: 18,
    fontWeight: "800",
  },
  seeAllText: {
    color: colors.gold,
    fontSize: 13,
    fontWeight: "700",
  },
  tracksList: {
    gap: spacing.md,
  },

  // 曲目卡片
  trackCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderRadius: radii.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  trackCardActive: {
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.5)",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  trackIconWrap: {
    position: "relative",
    marginRight: spacing.md,
  },
  trackIconBg: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  playingIndicator: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 24,
    height: 16,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    color: colors.foreground,
    fontSize: 15,
    fontWeight: "700",
  },
  trackTitleActive: {
    color: "#FFFFFF",
  },
  trackSubtitle: {
    color: colors.mutedForeground,
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
  },
  trackSubtitleActive: {
    color: "rgba(255,255,255,0.8)",
  },
  trackMeta: {
    alignItems: "flex-end",
    gap: spacing.sm,
  },
  trackDuration: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  durationText: {
    color: colors.mutedForeground,
    fontSize: 12,
    fontWeight: "600",
  },
  durationTextActive: {
    color: "rgba(255,255,255,0.8)",
  },
  activeBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: colors.msSuccess,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  activeBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },

  // 完成弹窗
  completeOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },
  completeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: radii.xxl,
    padding: spacing.xl,
    alignItems: "center",
    width: "100%",
    maxWidth: 340,
  },
  completeIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  completeTitle: {
    color: colors.foreground,
    fontSize: 26,
    fontWeight: "800",
    marginBottom: spacing.sm,
  },
  completeMessage: {
    color: colors.mutedForeground,
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  completeStats: {
    flexDirection: "row",
    marginBottom: spacing.xl,
    gap: spacing.xl,
  },
  completeStat: {
    alignItems: "center",
  },
  completeStatValue: {
    color: colors.foreground,
    fontSize: 20,
    fontWeight: "800",
  },
  completeStatLabel: {
    color: colors.mutedForeground,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  completeButton: {
    width: "100%",
    borderRadius: radii.lg,
    overflow: "hidden",
  },
  completeButtonInner: {
    paddingVertical: 16,
    alignItems: "center",
  },
  completeButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },

  // 广告弹窗
  adOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },
  adBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  adCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: radii.xxl,
    padding: spacing.xl,
    alignItems: "center",
    width: "100%",
    maxWidth: 320,
    position: "relative",
  },
  adCloseButton: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.borderSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  adIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  adTitle: {
    color: colors.foreground,
    fontSize: 24,
    fontWeight: "800",
    marginBottom: spacing.sm,
  },
  adMessage: {
    color: colors.mutedForeground,
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  adProgress: {
    width: "100%",
    marginBottom: spacing.lg,
  },
  adProgressText: {
    color: colors.foreground,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  adProgressBar: {
    height: 8,
    backgroundColor: colors.borderSubtle,
    borderRadius: 4,
    overflow: "hidden",
  },
  adProgressFill: {
    height: "100%",
    borderRadius: 4,
  },
  adButton: {
    width: "100%",
    marginBottom: spacing.md,
  },
  adButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: radii.lg,
    gap: spacing.sm,
  },
  adButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  adDivider: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  adDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.borderSubtle,
  },
  adDividerText: {
    color: colors.mutedForeground,
    fontSize: 12,
    fontWeight: "600",
  },
  vipButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.gold,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  vipButtonText: {
    color: colors.gold,
    fontSize: 16,
    fontWeight: "700",
  },
  vipPriceTag: {
    backgroundColor: colors.gold,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  vipPriceText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  vipBenefitText: {
    color: colors.mutedForeground,
    fontSize: 12,
    fontWeight: "500",
  },

  // 补签卡弹窗
  missDayOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },
  missDayBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  missDayCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: radii.xxl,
    padding: spacing.xl,
    alignItems: "center",
    width: "100%",
    maxWidth: 320,
    position: "relative",
  },
  missDayCloseButton: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.borderSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  missDayIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  missDayTitle: {
    color: colors.foreground,
    fontSize: 24,
    fontWeight: "800",
    marginBottom: spacing.sm,
  },
  missDayMessage: {
    color: colors.mutedForeground,
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
    marginBottom: spacing.md,
  },
  missDayInfo: {
    backgroundColor: colors.borderSubtle,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    marginBottom: spacing.lg,
  },
  missDayInfoText: {
    color: colors.foreground,
    fontSize: 13,
    fontWeight: "600",
  },
  missDayButton: {
    width: "100%",
    marginBottom: spacing.sm,
  },
  missDayButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: radii.lg,
    gap: spacing.sm,
  },
  missDayButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  missDayPriceTag: {
    backgroundColor: "rgba(255,255,255,0.3)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  missDayPriceText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  missDayBenefitText: {
    color: colors.mutedForeground,
    fontSize: 12,
    fontWeight: "500",
  },

  // 播放列表弹窗
  playlistOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
  },
  playlistBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  playlistContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    maxHeight: SCREEN_HEIGHT * 0.75,
    paddingBottom: 40,
  },
  playlistHeader: {
    alignItems: "center",
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  playlistHandle: {
    width: 40,
    height: 4,
    backgroundColor: colors.borderSubtle,
    borderRadius: 2,
    marginBottom: spacing.md,
  },
  playlistTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  playlistTitle: {
    color: colors.foreground,
    fontSize: 20,
    fontWeight: "800",
  },
  playlistContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
});
