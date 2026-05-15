/** 个人中心 — 政策与条款文档类型 */
export type PolicyDocumentKind =
  | "userAgreement"
  | "privacyCollect"
  | "personalInfoList"
  | "securityTerms";

export type RootStackParamList = {
  Main: undefined;
  Upgrade: undefined;
  Notifications: undefined;
  Privacy: undefined;
  Help: undefined;
  Login: undefined;
  Register: undefined;
  Paywall: undefined;
  BindEmail: undefined;
  PolicyDocument: { kind: PolicyDocumentKind };
  About: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  // Progress: undefined; // 暂时屏蔽
  Meditate: undefined;
  Sleep: undefined;
  Profile: undefined;
};
