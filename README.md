# MindStake

基于 **Expo SDK 52** 与 **React Native 0.76** 的跨端应用（`app.json` 中已配置 Android 包名与 iOS 基础项），产品围绕「30 天冥想挑战」相关流程搭建界面与导航。项目由早期 **React + Vite 网页** 迁移而来，当前以移动端壳层与演示数据为主，便于真机调试与后续接入真实后端。

## 技术栈（摘要）

| 领域 | 依赖 |
|------|------|
| 运行时 | Expo ~52、`react` 18.3、`react-native` 0.76 |
| 导航 | React Navigation 7（Native Stack + Bottom Tabs） |
| 手势 / 动画 | `react-native-gesture-handler`、`react-native-reanimated` |
| UI | `expo-linear-gradient`、`expo-blur`、`lucide-react-native`、`react-native-svg` |
| 本地持久化 | `@react-native-async-storage/async-storage` |
| 语言 | TypeScript 5.9、ESLint（`eslint-config-expo`） |

## 功能与架构（与当前代码一致）

- **全局状态**：`SessionProvider`（`src/context/SessionContext.tsx`）管理本地会话：演示用登录/注册、VIP/参与挑战标记、挑战进度等，读写见 `src/utils/storage.ts`。
- **国际化**：`LocaleProvider`（`src/i18n/LocaleContext.tsx`）支持 **en / zh**，文案集中在 `src/i18n/strings.ts`，语言偏好持久化到 AsyncStorage。
- **根导航**（`App.tsx`）：`NavigationContainer` → `SessionProvider` → `LocaleProvider` → **Stack**。
  - **初始路由**：`Main`（底部 Tab）。
  - **Stack 页面**：`Main`、`Upgrade`、`Notifications`、`Privacy`、`Help`、`Login`、`Register`。
- **底部 Tab**（`Main`）：`Home` · `Meditate`（`ChallengeScreen`）· `Stats` · `Profile`。`Progress` Tab 在代码中已注释，类型里仍保留注释说明。
- **付费墙**：`src/screens/PaywallScreen.tsx` 与类型中的 `Paywall` 路由仍存在，**当前未在 `App.tsx` 的 Stack 中注册**；若需「先付费墙再主流程」，将 `Paywall` 加入 Stack 并调整 `initialRouteName` 即可。

更完整的业务说明、历史设计与目录释义见 [`PROJECT_DOCUMENTATION.md`](./PROJECT_DOCUMENTATION.md)（部分章节描述的是早期「Paywall 优先」流程，**以仓库内 `App.tsx` 与 `src/navigation/types.ts` 为准**）。

## 环境要求

- **Node.js**：推荐当前 LTS。
- **Android**：Android Studio（SDK、模拟器或 USB 调试设备）。
- **iOS（可选）**：Xcode；`package.json` 已提供 `npm run ios`（需 macOS 与对应工具链）。

## 常用命令

```bash
npm install
npm start          # Expo 开发服务
npm run android    # 构建/运行 Android（expo run:android）
npm run ios        # 构建/运行 iOS（expo run:ios）
npm run lint       # ESLint
```

终端在 `npm start` 后可按提示打开平台，或使用 Expo Go / 开发客户端（视原生依赖而定）。

## 使用 EAS 打包（Android / AAB / APK）

项目含 [`eas.json`](./eas.json)，示例：

```bash
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

配置概要：`development`（开发客户端 + internal）、`preview`（internal）、`production`（`autoIncrement`）。详见 [EAS Build 文档](https://docs.expo.dev/build/introduction/)。

若要在本地生成 `android/` / `ios/` 后用 Gradle / Xcode：

```bash
npx expo prebuild
```

## 目录结构（精简）

- `App.tsx`：根布局、Stack + Tab 组装。
- `src/screens/`：各业务页面（首页、冥想挑战、统计、个人中心、升级、登录注册、通知/隐私/帮助等）。
- `src/navigation/`：`TabBarButton`、`types.ts`（路由类型）。
- `src/theme/`：`colors.ts`、`tokens.ts`（品牌色与阴影等）。
- `src/context/`、`src/i18n/`、`src/utils/`：会话、文案、存储键与工具。
- `app.json` / `eas.json`：Expo 应用标识与 EAS 构建配置。

## 许可与版本

`package.json` 中 `version` 与 `app.json` 中 `expo.version` 当前为 **1.0.0**；私有项目，未在根目录声明许可证时以团队约定为准。
