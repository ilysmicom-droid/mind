# MindStake 项目完整文档

本文档面向需要接手、维护、二次开发或评审该项目的人，尽量完整说明项目的业务目标、技术架构、目录结构、页面流程、状态与数据来源、运行构建方式、现有限制和后续扩展建议。

## 1. 项目概览

MindStake 是一个基于 Expo / React Native 的移动端应用，当前主要面向 Android 调试与打包。应用围绕“30 天冥想挑战”展开：用户先看到付费墙，选择挑战模式或自由模式后进入主应用，通过首页查看挑战概览、进入每日冥想练习、查看 30 天进度、查看统计信息，并在个人中心切换语言或进入通知、隐私、帮助等辅助页面。

项目当前更像一个高保真原型或 MVP 前端壳：页面、导航、动效和视觉体系已经较完整，但用户数据、支付、音频播放、传感器检测、账号系统、通知权限和后端 API 均尚未真实接入。多数金额、进度、用户名、日历和统计数据是写在组件里的静态演示数据。

## 2. 技术栈

项目类型：Expo React Native 应用。

主要运行时依赖：

- `expo ~52.0.46`：Expo SDK，负责开发服务、打包配置和 React Native 运行环境。
- `react 18.3.1`、`react-native 0.76.9`：核心 UI 框架。
- `@react-navigation/native`、`@react-navigation/native-stack`、`@react-navigation/bottom-tabs`：Stack 导航和底部 Tab 导航。
- `react-native-gesture-handler`、`react-native-screens`、`react-native-safe-area-context`：React Navigation 常用底层能力。
- `expo-linear-gradient`：页面顶部浅渐变、按钮渐变和进度视觉。
- `lucide-react-native`：图标库。
- `react-native-svg`：冥想页面圆环和 SVG 图形能力。

主要开发依赖：

- `typescript`：类型检查。
- `eslint`、`eslint-config-expo`：代码规范。
- `@babel/core`、`babel-preset-expo`：Expo Babel 编译。

## 3. 运行方式

安装依赖：

```bash
npm install
```

启动 Expo 开发服务：

```bash
npm start
```

启动 Android 调试：

```bash
npm run android
```

代码检查：

```bash
npm run lint
```

打包 Android 可走 EAS Build：

```bash
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

如果需要生成原生 `android/`、`ios/` 目录后使用 Gradle 或 Xcode，需要先执行：

```bash
npx expo prebuild
```

当前 `.gitignore` 已忽略 `.expo/`、`android/`、`ios/`、`*.apk`、`*.aab`、`node_modules/` 等生成物。

## 4. 配置文件说明

### `package.json`

定义项目名称、版本、入口和脚本。

- `name`: `mindstake-android`
- `main`: `expo/AppEntry.js`
- `start`: 启动 Expo。
- `android`: 启动 Expo 并打开 Android。
- `lint`: 运行 ESLint。

### `app.json`

Expo 应用配置。

- 应用名：`MindStake`
- slug：`mindstake-android`
- 版本：`1.0.0`
- 屏幕方向：竖屏 `portrait`
- Android 包名：`com.mindstake.app`
- 图标与启动图来自 `assets/`
- Android 已开启 `edgeToEdgeEnabled`
- iOS 配置为不支持平板

### `tsconfig.json`

继承 `expo/tsconfig.base`，开启 `strict`，并配置路径别名：

```json
"@/*": ["./src/*"]
```

当前代码中大多仍使用相对路径导入，没有大规模使用 `@/`。

### `babel.config.js`

使用 `babel-preset-expo`。

### `eslint.config.js`

使用 ESLint flat config，通过 `@eslint/eslintrc` 的 `FlatCompat` 兼容 Expo 配置，并忽略 `node_modules/`、`.expo/`、`android/`、`ios/`。

## 5. 目录结构

```text
.
├── App.tsx
├── app.json
├── assets/
│   ├── adaptive-icon.png
│   ├── favicon.png
│   ├── icon.png
│   └── splash-icon.png
├── babel.config.js
├── eslint.config.js
├── package.json
├── package-lock.json
├── README.md
├── tsconfig.json
└── src/
    ├── components/
    │   └── GradientStackHeader.tsx
    ├── i18n/
    │   ├── LocaleContext.tsx
    │   └── strings.ts
    ├── navigation/
    │   ├── TabBarButton.tsx
    │   └── types.ts
    ├── screens/
    │   ├── ChallengeScreen.tsx
    │   ├── HelpScreen.tsx
    │   ├── HomeScreen.tsx
    │   ├── NotificationsScreen.tsx
    │   ├── PaywallScreen.tsx
    │   ├── PrivacyScreen.tsx
    │   ├── ProfileScreen.tsx
    │   ├── ProgressScreen.tsx
    │   ├── StatsScreen.tsx
    │   └── UpgradeScreen.tsx
    └── theme/
        ├── colors.ts
        └── tokens.ts
```

## 6. 应用入口与整体架构

入口文件是 `App.tsx`。

根组件结构从外到内为：

1. `GestureHandlerRootView`
2. `SafeAreaProvider`
3. `LocaleProvider`
4. `NavigationContainer`
5. `NativeStackNavigator`

这样做的结果是：

- 手势能力对整个应用可用。
- 安全区域能力对整个应用可用。
- 中英文状态对整个导航树可用。
- Stack 导航负责全局页面切换。
- Main 页面内部再嵌套底部 Tab。

根 Stack 的初始页面为 `Paywall`，也就是用户首次进入应用会先看到付费墙。

## 7. 导航结构

### Root Stack

Root Stack 类型定义在 `src/navigation/types.ts` 的 `RootStackParamList`：

- `Paywall`
- `Main`
- `Upgrade`
- `Notifications`
- `Privacy`
- `Help`

所有 Stack 页面当前都没有路由参数。

### Main Bottom Tabs

Tab 类型定义在 `MainTabParamList`：

- `Home`
- `Progress`
- `Meditate`
- `Stats`
- `Profile`

Tab 导航在 `App.tsx` 的 `MainTabs` 中创建。Tab 文案来自 `useLocale()` 返回的 `tab` 字段，因此底部栏支持中英文切换。

Tab 图标来自 `lucide-react-native`：

- Home：`Flame`
- Progress：`Calendar`
- Meditate：`Play`
- Stats：`BarChart2`
- Profile：`User`

自定义 Tab 按钮为 `src/navigation/TabBarButton.tsx`。它使用 `Animated.Value` 为选中状态添加顶部短线和轻微缩放动画。

## 8. 页面说明

### 8.1 `PaywallScreen`

职责：应用入口付费墙，展示两个产品模式。

主要内容：

- 顶部品牌区：MindStake logo 和标语。
- Challenge 卡片：一次性 `$9.99`，完成 30 天返 `$15.00`。
- Freedom 卡片：月费 `$12.99` 或年费 `$69.99`。
- 两个主按钮：`Start Challenge — $9.99` 和 `Go Freedom — $12.99/mo`。
- `Maybe later` 次级入口。

当前交互：

- 所有主要入口都调用 `navigation.replace("Main")`。
- 当前没有真实支付、订阅状态、试用逻辑或远程价格读取。

关键静态数据：

- `challengePerks`
- `freedomPerks`

### 8.2 `HomeScreen`

职责：主首页，展示用户问候、挑战押金、进度概览、今日练习入口和后续课程。

主要内容：

- 顶部问候：`Good morning`、`Alex Johnson`。
- 通知按钮：跳转 Root Stack 的 `Notifications`。
- 押金卡：显示 `$9.99`、`30-Day Challenge`、Day 13、43% 进度、可赢 `$15`。
- 三个统计卡：13 天连续、87% 完成率、`$15` 潜在奖励。
- 今日练习 CTA：跳转 `Meditate` Tab。
- Freedom mode 升级入口：跳转 Root Stack 的 `Upgrade`。
- Phase 2 卡片：说明 Day 8-14 和手机静止检测。
- Upcoming Sessions 列表。

当前交互：

- 统计卡可跳转 `Stats` 或 `Progress`。
- 今日练习和课程列表跳转 `Meditate`。
- `See all` 跳转 `Progress`。
- 顶部通知跳转 `Notifications`。
- 升级链接跳转 `Upgrade`。

关键静态数据：

- `sessions`
- 用户名、金额、百分比和阶段信息写在 JSX 中。

### 8.3 `ChallengeScreen`

职责：冥想练习播放页，模拟每日课程计时、播放暂停、进度变化和完成弹窗。

主要内容：

- 顶部：Day 13、Phase 2、课程名 `Body Scan Reset`。
- 中央呼吸球 / 时间圆：显示 `7:24 of 10:00`。
- 静止检测提醒：提示手机平放。
- 进度条：当前 `progress` 状态默认 32。
- 控制区：`-10s`、播放/暂停、`+10s`。
- 完成按钮：`Mark Day Complete`。
- 底部阶段条：Phase 1-4，当前 Phase 2 active。
- 完成 Modal：显示 Day 13 完成、奖励进度，并提供查看进度或回首页。

当前状态：

- `playing`: 是否播放。
- `progress`: 进度百分比，`-10s` 和 `+10s` 实际是按 10% 修改，而不是真正秒数。
- `showComplete`: 是否显示完成弹窗。

当前动效：

- 播放时圆环呼吸缩放。
- 播放时进度条 shimmer。
- 播放按钮按压缩放。
- 完成弹窗淡入、缩放和位移。

当前限制：

- 没有真实音频播放。
- 没有真实计时器倒计时。
- 没有真实陀螺仪或加速度计检测。
- 完成状态没有持久化。

### 8.4 `ProgressScreen`

职责：展示 30 天挑战进度、阶段难度、跳过卡价格和今日练习入口。

主要内容：

- 顶部汇总：13 天连续、43% 完成、`$15` 潜在奖励、2 张 Skip Cards。
- 30 天日历：已完成、今天、未来日期。
- 四个阶段：
  - Phase 1：Day 1-7，3-5 min，已完成。
  - Phase 2：Day 8-14，8-10 min，当前 active。
  - Phase 3：Day 15-21，12-15 min，未解锁。
  - Phase 4：Day 22-30，15-20 min，未解锁。
- Skip Card Pricing：
  - Day 1-10：`$1.99`
  - Day 11-20：`$4.99`
  - Day 21-30：`$8.99`
- 底部 CTA：开始今日练习，跳转 `Meditate`。

关键静态数据：

- `dayData`
- `phaseInfo`
- 跳过卡价格数组写在 JSX 中。

当前限制：

- 日历状态没有从用户数据计算。
- 跳过卡没有购买或使用流程。
- 阶段锁定只是视觉状态。

### 8.5 `StatsScreen`

职责：展示冥想统计数据，并支持中英文。

主要内容：

- 标题和副标题。
- 本周练习次数：`5 / 7`。
- 三个指标：
  - 总时长：124 分钟。
  - 平均单次：9.2。
  - 最长连续：13。
- 每周完成度柱状图。
- Insight 文案。
- CTA 跳转完整进度。

国际化：

- 文案来自 `statsStrings[locale]`。
- 柱状图星期短名也来自 `statsStrings`。

关键静态数据：

- `weekBars`
- 指标数值写在 JSX 中。

### 8.6 `ProfileScreen`

职责：个人中心，展示账号信息、应用入口、语言切换和版本号。

主要内容：

- 标题、副标题。
- 用户卡：`Alex Johnson`、`alex@example.com`。
- App 分组：
  - Notifications
  - Privacy
  - Help & support
- Language 分组：
  - 当前语言显示。
  - 语言切换按钮。
- 版本号：`1.0.0`

当前交互：

- 通知、隐私、帮助分别跳转 Root Stack 对应页面。
- 语言按钮调用 `toggleLocale()` 在英文和中文之间切换。

当前限制：

- 用户信息是静态写死。
- 语言偏好只存在内存中，重启应用后会恢复英文。

### 8.7 `UpgradeScreen`

职责：Freedom Mode 升级页，模拟挑战失败后的升级转化。

主要内容：

- 返回按钮。
- 风险提示：`Challenge Missed`，提示已错过 2 天。
- Freedom Mode 价值说明。
- 今日 50% OFF 优惠。
- 年付与月付方案选择。
- Freedom 功能列表。
- 升级按钮。
- 继续挑战按钮。

当前状态：

- `selected`: `"monthly"` 或 `"annual"`，默认 `"annual"`。

当前交互：

- 返回：优先 `goBack()`，不能返回时 `replace("Main")`。
- 选择年付或月付会改变按钮文案。
- 升级按钮当前直接 `navigation.replace("Main")`。
- 继续挑战按钮使用 `CommonActions.reset`，重置到 Main 并选中 Meditate Tab。

当前限制：

- 没有真实订阅、支付、优惠码或权益开通逻辑。

### 8.8 `NotificationsScreen`

职责：通知列表页面，支持中英文。

主要内容：

- 使用 `GradientStackHeader` 作为顶部 Stack Header。
- `Mark all as read` 按钮。
- 通知卡片列表。

当前交互：

- 返回按钮调用 `navigation.goBack()`。
- 标记全部已读按钮调用 React Native `Alert.alert()`，只显示演示提示。

国际化：

- 文案来自 `extraScreensStrings[locale].notifications`。

当前限制：

- 通知列表为静态数据。
- 没有已读状态、推送权限、系统通知或后端通知。

### 8.9 `PrivacyScreen`

职责：隐私说明页面，支持中英文。

主要内容：

- 顶部 Stack Header。
- 隐私图标。
- 三个内容块：
  - 收集什么。
  - 为什么收集。
  - 用户控制权。

国际化：

- 文案来自 `extraScreensStrings[locale].privacy`。

### 8.10 `HelpScreen`

职责：帮助与支持页面，支持中英文。

主要内容：

- 顶部 Stack Header。
- FAQ 列表。
- 联系客服入口。

当前交互：

- 联系客服调用 `Linking.openURL("mailto:support@mindstake.app")` 打开邮件客户端。

国际化：

- 文案来自 `extraScreensStrings[locale].help`。

## 9. 公共组件

### `GradientStackHeader`

位置：`src/components/GradientStackHeader.tsx`

用途：为辅助 Stack 页面提供统一顶部栏，包括浅渐变背景、返回按钮、标题和可选副标题。

已使用页面：

- `NotificationsScreen`
- `PrivacyScreen`
- `HelpScreen`

未使用但可考虑复用的页面：

- `UpgradeScreen` 目前有自定义顶部返回区。
- `ProgressScreen`、`ChallengeScreen` 目前也使用自定义 Header。

## 10. 主题系统

主题集中在 `src/theme/colors.ts` 和 `src/theme/tokens.ts`。

### `colors.ts`

定义主要颜色：

- 背景：`background`、`backgroundElevated`
- 文本：`foreground`、`mutedForeground`
- 品牌主色：`primary`
- 边框：`border`、`borderSubtle`
- 卡片：`card`
- 功能色：`msGold`、`msViolet`、`msSuccess`、`msDanger`
- 渐变基础色：`heroStart`、`heroMid`、`heroEnd`

注释中说明当前视觉方向为“沉静极简”：米白 / 浅灰底、中性色文字、细边框卡片，高饱和颜色只用于点缀。

### `tokens.ts`

定义设计 token：

- `spacing`: 间距。
- `radii`: 圆角。
- `type`: 字号与字重。
- `gradients`: 各类渐变。
- `shadows`: 阴影。

当前项目大量组件直接写 `StyleSheet`，但颜色、间距、圆角和渐变大多从 token 读取。后续如要形成更强设计系统，可以继续抽出 Button、Card、SectionHeader 等基础组件。

## 11. 国际化

国际化模块在 `src/i18n/`。

### `strings.ts`

定义：

- `AppLocale`: `"en" | "zh"`
- `tabStrings`: Tab 文案。
- `statsStrings`: 统计页文案。
- `profileStrings`: 个人中心文案。
- `extraScreensStrings`: 通知、隐私、帮助页面文案。

### `LocaleContext.tsx`

提供：

- `locale`
- `setLocale`
- `toggleLocale`
- `tab`
- `stats`
- `profile`

默认语言为英文：

```ts
const [locale, setLocale] = useState<AppLocale>("en");
```

当前覆盖范围：

- 底部 Tab 文案。
- Stats 页面。
- Profile 页面。
- Notifications / Privacy / Help 页面。

未覆盖范围：

- Paywall 页面。
- Home 页面。
- Challenge 页面。
- Progress 页面。
- Upgrade 页面。

因此当前语言切换不是全应用完整国际化，而是部分页面国际化。

## 12. 状态管理与数据来源

当前项目没有 Redux、Zustand、React Query、后端 API 或本地持久化层。状态主要分三类：

1. 组件本地状态：
   - `ChallengeScreen`: `playing`、`progress`、`showComplete`
   - `UpgradeScreen`: `selected`
   - `LocaleProvider`: `locale`

2. 静态数组：
   - `PaywallScreen`: 权益列表。
   - `HomeScreen`: upcoming sessions。
   - `ChallengeScreen`: phases。
   - `ProgressScreen`: dayData、phaseInfo、跳过卡价格。
   - `StatsScreen`: weekBars。
   - `strings.ts`: 国际化文案和辅助页面内容。

3. JSX 内硬编码数据：
   - 用户名、邮箱。
   - 金额、订阅价格、返现金额。
   - 进度百分比、天数、统计值。
   - 课程标题、课程时长。

这意味着当前 App 的显示效果完整，但业务逻辑尚未和真实用户数据绑定。

## 13. 业务流程

### 首次进入

```text
App 启动
→ Paywall
→ 点击 Challenge / Freedom / Maybe later
→ replace 到 Main
→ 默认进入 Home Tab
```

### 今日练习

```text
Home
→ 点击今日课程或 Upcoming Session
→ Meditate Tab / ChallengeScreen
→ 播放或暂停
→ 调整进度
→ Mark Day Complete
→ 完成弹窗
→ View Progress 或 Go Home
```

### 查看进度

```text
Home / Stats / Challenge
→ Progress
→ 查看日历、阶段、跳过卡价格
→ Start Today's Session
→ Meditate
```

### 升级 Freedom

```text
Home
→ Consider Freedom mode
→ Upgrade
→ 选择 Annual 或 Monthly
→ Upgrade to Freedom
→ replace 到 Main
```

或：

```text
Upgrade
→ Keep trying the challenge
→ reset 到 Main，选中 Meditate Tab
```

### 个人中心辅助页面

```text
Profile
→ Notifications / Privacy / Help
→ 使用 GradientStackHeader 返回
```

### 语言切换

```text
Profile
→ 点击语言切换按钮
→ LocaleContext 切换 en / zh
→ 已接入 i18n 的页面文案更新
```

## 14. 交互动效

当前项目的动效主要集中在：

- `TabBarButton`: Tab 聚焦时顶部指示条淡入、横向缩放，内容轻微放大。
- `ChallengeScreen`:
  - 播放状态下呼吸圆环循环缩放。
  - 播放状态下进度条 shimmer。
  - 播放按钮按压缩放。
  - 完成弹窗淡入、弹性缩放、上移动画。
- 多数 `Pressable` 使用 `pressed` 改变透明度，提供轻微反馈。

## 15. 平台与样式注意事项

当前页面大量使用：

- `ScrollView` 保证小屏可滚动。
- 顶部 `paddingTop: 48` 手动避开状态栏区域。
- `borderBottomLeftRadius` / `borderBottomRightRadius` 做顶部条视觉。
- `LinearGradient` 做浅色品牌带和按钮。
- `borderWidth` + 极轻阴影或无阴影形成卡片风格。

需要注意：

- 虽然项目包了 `SafeAreaProvider`，但具体页面并没有使用 `SafeAreaView` 或 `useSafeAreaInsets()`，而是手写 `paddingTop: 48`。在刘海屏、不同 Android 状态栏高度或横屏场景下可能不够稳。
- Android 已开启 edge-to-edge，手动顶部 padding 更需要实际设备测试。
- 当前主要按手机竖屏设计，`app.json` 也锁定 portrait。

## 16. 代码质量与维护观察

优点：

- 导航结构清晰，Stack 与 Tab 职责分明。
- 视觉 token 集中管理，整体风格统一。
- TypeScript 严格模式已开启。
- 多数页面结构直观，适合快速迭代。
- 国际化机制已经起步，后续扩展路径明确。

需要改进的地方：

- 国际化覆盖不完整，很多核心页面仍是英文硬编码。
- 业务数据散落在页面组件内，后续应抽到统一 mock、service 或状态层。
- 没有持久化用户语言、练习进度、完成记录和订阅状态。
- 没有真实音频、计时、传感器、支付、账号、通知或后端 API。
- Header 样式存在重复，部分页面可以复用 `GradientStackHeader` 或抽象出更通用组件。
- 版本号同时存在于 `package.json`、`app.json` 和 Profile 文案中，后续应避免手动不同步。

## 17. 建议的后续演进路线

### 第一阶段：整理前端结构

- 把所有静态业务数据移动到 `src/data/`。
- 把未国际化页面接入 `strings.ts`。
- 抽出通用组件：
  - `AppCard`
  - `GradientButton`
  - `IconButton`
  - `MetricCard`
  - `SectionHeader`
  - `ProgressBar`
- 使用 `useSafeAreaInsets()` 替换固定 `paddingTop: 48`。

### 第二阶段：补真实本地状态

- 使用 AsyncStorage 或 Expo SecureStore 持久化：
  - 当前语言。
  - 用户挑战状态。
  - 今日完成状态。
  - 播放进度。
  - 是否选择 Freedom 模式。
- 定义 `ChallengeState`、`UserProfile`、`SubscriptionState` 等类型。

### 第三阶段：接入真实能力

- 音频播放：接入 Expo AV 或当前 Expo 推荐音频方案。
- 计时器：用真实 session duration 和倒计时驱动 UI。
- 传感器：接入 Expo Sensors，实现 Phase 2 的静止检测。
- 支付：根据目标平台接入 RevenueCat、App Store / Google Play Billing 或其他订阅方案。
- 通知：接入 Expo Notifications，并补权限申请、提醒时间设置和通知列表状态。
- 后端：实现账号、进度、奖励、支付状态校验和数据同步。

### 第四阶段：测试与发布

- 添加组件测试或关键逻辑单元测试。
- 建立 Android 真机测试清单。
- 配置 EAS Build profiles。
- 配置环境变量和不同渠道配置。
- 发布前完善隐私政策、订阅条款、奖励条款和支付合规说明。

## 18. 关键风险

- 当前付费墙和升级页展示了具体价格和奖励，但没有真实支付或条款校验。上线前必须接入合法支付流程和明确条款。
- “完成 30 天返钱”属于奖励承诺，涉及资金流和合规风险，需要产品、法务和支付侧共同确认。
- “陀螺仪静止检测”“AI review”目前只是文案，若上线前没有实现，容易造成用户预期落差。
- 语言切换只覆盖部分页面，中文用户会看到中英混杂。
- 用户数据没有持久化，重启应用后状态会丢失。

## 19. 新人接手建议

如果你是第一次接手这个项目，建议按以下顺序阅读：

1. `App.tsx`：理解导航树和应用 Provider。
2. `src/navigation/types.ts`：理解页面名称和路由边界。
3. `src/theme/colors.ts`、`src/theme/tokens.ts`：理解视觉系统。
4. `src/i18n/LocaleContext.tsx`、`src/i18n/strings.ts`：理解语言切换。
5. `src/screens/PaywallScreen.tsx`、`HomeScreen.tsx`、`ChallengeScreen.tsx`、`ProgressScreen.tsx`：理解核心业务链路。
6. `src/screens/ProfileScreen.tsx` 和三个辅助页面：理解设置、语言和帮助入口。

如果要做第一个实际功能，建议从“把静态数据抽到 `src/data/` 并补全 i18n”开始，因为这能降低后续接 API、持久化和测试的成本。

## 20. 当前项目一句话总结

这是一个完成度较高的 Expo / React Native 冥想挑战应用前端原型：视觉、导航和主要交互已经成型，但真实业务能力仍处于待接入状态。它适合继续向 MVP 推进，下一步重点应是数据结构化、完整国际化、本地持久化和真实练习 / 支付 / 通知能力接入。
