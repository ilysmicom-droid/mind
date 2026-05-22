import { colors } from "./colors";

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radii = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 28,
  full: 999,
} as const;

export const type = {
  caption: { fontSize: 10, fontWeight: "800" as const },
  small: { fontSize: 11, fontWeight: "600" as const },
  body: { fontSize: 13, fontWeight: "500" as const },
  title: { fontSize: 14, fontWeight: "800" as const },
  headline: { fontSize: 17, fontWeight: "800" as const },
  display: { fontSize: 22, fontWeight: "800" as const },
};

/** 暖色渐变 — 与首页奶油 / 金黄呼应 */
export const gradients = {
  hero: [colors.heroStart, colors.heroMid, colors.heroEnd] as const,

  heroStrip: ["#FFC942", "#FFBA5C", "#FF9A3C", "#FF8000"] as const,

  primary: [colors.primary, colors.luckyOrange] as const,

  gold: [colors.gold, colors.goldLight, colors.goldDark] as const,

  orb: [colors.luckyPink, colors.luckyOrange, colors.gold] as const,

  barFill: [colors.luckyOrange, colors.gold, colors.msSuccess] as const,

  shimmer: ["transparent", "rgba(255,255,255,0.6)", "transparent"] as const,
  shimmerGold: ["rgba(255,201,66,0)", "rgba(255,201,66,0.5)", "rgba(255,201,66,0)"] as const,

  celebration: [colors.luckyPink, colors.luckyOrange, colors.gold] as const,

  cardTop: ["#FFFFFF", "#FCF0DB"] as const,

  success: [colors.msSuccess, "#66BB6A"] as const,

  // 冥想 Tab — 奶油金黄渐变（非薄荷）
  calm: ["#FCF0DB", "#FFF3D6", "#FFE8B8"] as const,
  calmDeep: [colors.accent, colors.accentDark, colors.goldDark] as const,
};

export const shadows = {
  tabBar: {
    shadowColor: colors.goldDark,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  cardGlow: {
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  cardLift: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 3,
  },
  cardSoft: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  ctaGlow: {
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  redGlow: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 5,
  },
} as const;
