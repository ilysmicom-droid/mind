export type AppLocale = "en" | "zh";

export const tabStrings = {
  en: {
    Home: "Home",
    Progress: "Progress",
    Meditate: "Meditate",
    Stats: "Stats",
    Profile: "Profile",
  },
  zh: {
    Home: "首页",
    Progress: "进度",
    Meditate: "冥想",
    Stats: "统计",
    Profile: "我的",
  },
} as const;

export const statsStrings = {
  en: {
    title: "Statistics",
    subtitle: "MindStake · last 30 days",
    weekLabel: "This week",
    weekSessions: "sessions",
    totalMin: "Total minutes",
    avgLength: "Avg session",
    bestStreak: "Best streak",
    consistency: "Weekly consistency",
    dayShort: ["M", "T", "W", "T", "F", "S", "S"],
    insightTitle: "Insight",
    insightBody:
      "You meditate most on weekday mornings. Keeping a 10-minute window after wake-up improves streak retention.",
    cta: "View full progress",
  },
  zh: {
    title: "数据统计",
    subtitle: "MindStake · 近 30 天",
    weekLabel: "本周",
    weekSessions: "次练习",
    totalMin: "总时长（分钟）",
    avgLength: "平均单次",
    bestStreak: "最长连续",
    consistency: "本周完成度",
    dayShort: ["一", "二", "三", "四", "五", "六", "日"],
    insightTitle: "小结",
    insightBody:
      "你在工作日上午冥想最多。起床后固定 10 分钟窗口有助于保持连续打卡。",
    cta: "查看完整进度",
  },
} as const;

export const profileStrings = {
  en: {
    title: "Profile",
    subtitle: "Account & preferences",
    userName: "Alex Johnson",
    userEmail: "alex@example.com",
    sectionApp: "App",
    notifications: "Notifications",
    privacy: "Privacy",
    help: "Help & support",
    sectionLanguage: "Language",
    languageHint: "Interface language",
    btnToZh: "切换为中文",
    btnToEn: "Switch to English",
    version: "Version",
  },
  zh: {
    title: "个人中心",
    subtitle: "账户与偏好",
    userName: "Alex Johnson",
    userEmail: "alex@example.com",
    sectionApp: "应用",
    notifications: "通知",
    privacy: "隐私",
    help: "帮助与支持",
    sectionLanguage: "语言",
    languageHint: "界面语言",
    btnToZh: "切换为中文",
    btnToEn: "切换为 English",
    version: "版本",
  },
} as const;

export const extraScreensStrings = {
  en: {
    notifications: {
      title: "Notifications",
      subtitle: "Streaks, reminders and rewards",
      markAll: "Mark all as read",
      markAllDone: "All notifications marked as read (demo).",
      items: [
        {
          title: "Streak reminder",
          body: "Finish today's session before midnight to keep your 13-day streak.",
          time: "2h ago",
        },
        {
          title: "Phase milestone",
          body: "You're halfway through Phase 2. Stillness checks are on.",
          time: "Yesterday",
        },
        {
          title: "Reward progress",
          body: "You're close to the next reward badge — one more solid week.",
          time: "Mon",
        },
      ],
    },
    privacy: {
      title: "Privacy",
      subtitle: "How we use your information",
      blocks: [
        {
          heading: "What we collect",
          body: "We store account email, challenge progress, meditation completion times, and optional device settings for reminders.",
        },
        {
          heading: "Why we collect it",
          body: "To run the challenge, show your streak, send reminders you opt into, and improve session recommendations.",
        },
        {
          heading: "Your controls",
          body: "You can turn off notifications in app settings, export a copy of your data from Help, or delete your account by contacting support.",
        },
      ],
    },
    help: {
      title: "Help & support",
      subtitle: "Answers and next steps",
      faqs: [
        {
          q: "What happens if I miss a day?",
          a: "Your streak may reset depending on challenge rules. Skip cards can help on eligible days — see Progress for pricing.",
        },
        {
          q: "Why does my session pause when I move my phone?",
          a: "Phase 2 enables stillness detection to keep sessions focused. Place your phone flat and avoid lifting it until the session ends.",
        },
        {
          q: "How do payouts and rewards work?",
          a: "Rewards are tied to completing the full 30-day challenge. Check the paywall and challenge cards for the latest amounts and terms.",
        },
      ],
      contactLabel: "Contact support",
      contactEmail: "support@mindstake.app",
    },
  },
  zh: {
    notifications: {
      title: "通知",
      subtitle: "连续打卡、提醒与奖励",
      markAll: "全部标为已读",
      markAllDone: "已将所有通知标为已读（演示）。",
      items: [
        {
          title: "连续打卡提醒",
          body: "请在今晚前完成今日练习，以保持 13 天连续记录。",
          time: "2 小时前",
        },
        {
          title: "阶段进度",
          body: "Phase 2 已过半，静止检测仍在生效。",
          time: "昨天",
        },
        {
          title: "奖励进度",
          body: "距离下一枚奖励徽章很近，再坚持一周看看。",
          time: "周一",
        },
      ],
    },
    privacy: {
      title: "隐私",
      subtitle: "MindStake 如何处理你的数据",
      blocks: [
        {
          heading: "我们收集什么",
          body: "账户邮箱、挑战进度、练习完成时间，以及你选择的提醒相关设备设置。",
        },
        {
          heading: "用于何处",
          body: "用于运行挑战、展示连续天数、发送你同意的提醒，并改进练习推荐。",
        },
        {
          heading: "你的控制权",
          body: "可在应用内关闭通知；可通过帮助与支持申请数据导出或删除账号。",
        },
      ],
    },
    help: {
      title: "帮助与支持",
      subtitle: "常见问题与联系方式",
      faqs: [
        {
          q: "错过一天会怎样？",
          a: "连续打卡可能按挑战规则重置。符合条件的日期可使用「跳过卡」（见进度页的阶梯定价）。",
        },
        {
          q: "为什么一动手机练习就中断？",
          a: "Phase 2 开启静止检测以保持专注。请将手机平放，在结束前尽量避免拿起设备。",
        },
        {
          q: "奖励如何发放？",
          a: "与完成 30 天挑战相关，具体金额与条款以付费墙与挑战卡片为准。",
        },
      ],
      contactLabel: "联系客服",
      contactEmail: "support@mindstake.app",
    },
  },
} as const;
