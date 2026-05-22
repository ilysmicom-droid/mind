/** 首页暖色调：奶油底 #FCF0DB + 小狗金黄 + 橙色强调 */
export const colors = {
  // 背景 — 与首页一致
  background: "#FCF0DB",
  backgroundElevated: "#FFFFFF",

  // 主色 — 温暖橙色（按钮 / Tab 选中）
  primary: "#FF8000",
  primaryLight: "#FF9A3C",
  primaryDark: "#CC5500",

  // 小狗金黄
  gold: "#FFC942",
  goldLight: "#FFE37A",
  goldDark: "#E88B00",

  // 强调色（替代薄荷绿）
  accent: "#FFC942",
  accentDark: "#FF8C00",
  accentLight: "#FFF3D6",

  // 文字
  foreground: "#17211E",
  mutedForeground: "#5D7068",

  // 边框
  border: "#FFD54F",
  borderSubtle: "#F5E6C8",

  // 卡片 / 表面
  card: "#FFFFFF",
  surfaceTint: "#FFF8E1",
  surfaceMuted: "#FFF3D6",

  // 功能色
  msGold: "#FFC942",
  msGoldLight: "#FFF8E1",
  msSuccess: "#4CAF50",
  msSuccessLight: "#E8F5E9",
  msDanger: "#FF6B8A",
  msDangerLight: "#FFEBEE",
  msViolet: "#9C27B0",
  msVioletLight: "#F3E5F5",

  // 英雄 / 横幅渐变
  heroStart: "#FFC942",
  heroMid: "#FF9A3C",
  heroEnd: "#FF8000",

  sparkle: "#FFFFFF",
  shimmerGold: ["#FFE082", "#FFD54F", "#FFCA28", "#FFD54F", "#FFE082"],

  // 辅助喜庆色（偏暖）
  luckyRed: "#FF6B8A",
  luckyGold: "#FFC942",
  luckyOrange: "#FF8000",
  luckyPink: "#FF9A6B",
  luckyPurple: "#C4A0FF",

  white: "#FFFFFF",
} as const;
