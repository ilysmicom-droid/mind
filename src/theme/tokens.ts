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

/** 喜气洋洋渐变色系 - 拼多多风格 */
export const gradients = {
  // 主英雄渐变 - 红红火火
  hero: [colors.heroStart, colors.heroMid, colors.heroEnd] as const,
  
  // 顶部装饰渐变 - 金光闪闪
  heroStrip: ["#FF6B6B", "#FF8E53", "#FFB347", "#FFD93D"] as const,
  
  // 主按钮渐变 - 红彤彤
  primary: [colors.primary, colors.luckyOrange] as const,
  
  // 金币渐变 - 金灿灿
  gold: [colors.gold, colors.goldLight, colors.goldDark] as const,
  
  // 紫色渐变 - 紫气东来
  orb: [colors.luckyPink, colors.luckyPurple, colors.primary] as const,
  
  // 进度条渐变 - 彩虹渐变
  barFill: [colors.luckyOrange, colors.gold, colors.msSuccess] as const,
  
  // 布灵布灵闪光
  shimmer: ["transparent", "rgba(255,255,255,0.6)", "transparent"] as const,
  shimmerGold: ["rgba(255,215,0,0)", "rgba(255,215,0,0.5)", "rgba(255,215,0,0)"] as const,
  
  // 庆祝渐变
  celebration: [colors.luckyPink, colors.luckyOrange, colors.gold] as const,
  
  // 卡片渐变
  cardTop: ["#FFFFFF", "#FFF9F0"] as const,
  
  // 成功渐变
  success: [colors.msSuccess, "#66BB6A"] as const,

  // 冥想Tab - 宁静薄荷渐变
  calm: ["#E8F5F0", "#C7F0E4", "#A8E8D8"] as const,
  calmDeep: [colors.mint, colors.mintDark, colors.skyDeep] as const,
};

export const shadows = {
  tabBar: {
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  /** 卡片金色阴影 - 布灵效果 */
  cardGlow: {
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  cardLift: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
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
  /** CTA按钮金光效果 */
  ctaGlow: {
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
  /** 红色喜庆阴影 */
  redGlow: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
} as const;
