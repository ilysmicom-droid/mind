# MindStake（Expo / React Native · Android）

由原先的 **React + Vite 网页** 迁移为 **Expo SDK 52**，面向 **Android** 安装包与真机调试。

## 完整项目文档

详见 [`PROJECT_DOCUMENTATION.md`](./PROJECT_DOCUMENTATION.md)，其中包含业务概览、技术栈、目录结构、导航流程、页面职责、国际化、主题系统、状态数据来源、运行构建方式、现有限制和后续演进建议。

## 环境要求

- Node.js（推荐 LTS）
- [Android Studio](https://developer.android.com/studio)（SDK、模拟器或真机 USB 调试）

## 常用命令

```bash
npm install
npm run android
```

开发调试：

```bash
npm start
```

在终端按 `a` 打开 Android；或使用 Expo Go（本项目使用原生依赖较少，亦可用开发客户端）。

## 打包 APK / AAB

本地调试构建可使用 [EAS Build](https://docs.expo.dev/build/introduction/)：

```bash
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

或在 `android/` 生成后用 Gradle 打包（需执行 `npx expo prebuild` 生成原生目录）。

## 项目结构

- `App.tsx`：根组件，`NavigationContainer` + Stack（付费墙 / 主导航 / 升级页）
- `src/screens/`：`Paywall`、`Home`、`Challenge`、`Progress`、`Upgrade` 对应原网页路由
- `src/theme/colors.ts`：品牌色（与原 CSS 变量对齐）

## 导航说明

- **Stack**：`Paywall` → `Main`（底部 Tab）→ 可选 `Upgrade`
- **Tab**：Home · Progress · Meditate · Stats（与 Progress 同屏）· Profile（与 Home 同屏），行为对齐原网页底部栏

从首页文案「Consider Freedom mode」可进入 **Upgrade**（原为网页独立路由）。
