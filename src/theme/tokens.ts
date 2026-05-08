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
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  xxl: 26,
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

/** 顶栏浅带：低饱和紫→灰米，用于「仅一条」品牌感 */
export const gradients = {
  hero: [colors.heroStart, colors.heroMid, colors.heroEnd] as const,
  heroStrip: ["#E8E4FA", "#E6EBF5", "#F0EDE8"] as const,
  primary: [colors.primary, colors.msViolet] as const,
  gold: [colors.msGold, "#E0AC48"] as const,
  orb: ["#8B96EB", colors.primary, "#9B93DC"] as const,
  barFill: ["#8894E8", colors.primary, "#A096D9"] as const,
  shimmer: ["transparent", "rgba(255,255,255,0.45)", "transparent"] as const,
} as const;

export const shadows = {
  tabBar: {
    shadowColor: "#1A1F2E",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 8,
  },
  /** 卡片：以边框为主，阴影极轻 */
  cardLift: {
    shadowColor: "#1A1F2E",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardSoft: {
    shadowColor: "#1A1F2E",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  ctaGlow: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 4,
  },
} as const;
