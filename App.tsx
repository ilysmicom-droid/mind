import "react-native-gesture-handler";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet } from "react-native";
import {
  Flame,
  Calendar,
  Play,
  BarChart2,
  User,
} from "lucide-react-native";
import { colors } from "./src/theme/colors";
import { shadows } from "./src/theme/tokens";
import { TabBarButton } from "./src/navigation/TabBarButton";
import type { RootStackParamList, MainTabParamList } from "./src/navigation/types";
import { LocaleProvider, useLocale } from "./src/i18n/LocaleContext";
import PaywallScreen from "./src/screens/PaywallScreen";
import HomeScreen from "./src/screens/HomeScreen";
import ChallengeScreen from "./src/screens/ChallengeScreen";
import ProgressScreen from "./src/screens/ProgressScreen";
import StatsScreen from "./src/screens/StatsScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import UpgradeScreen from "./src/screens/UpgradeScreen";
import NotificationsScreen from "./src/screens/NotificationsScreen";
import PrivacyScreen from "./src/screens/PrivacyScreen";
import HelpScreen from "./src/screens/HelpScreen";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  const { tab } = useLocale();

  return (
    <Tab.Navigator
      detachInactiveScreens={false}
      screenOptions={{
        headerShown: false,
        animation: "none",
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarButton: (props) => <TabBarButton {...props} />,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.borderSubtle,
          paddingBottom: 8,
          paddingTop: 2,
          height: 62,
          ...shadows.tabBar,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: "700", marginBottom: 2 },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: tab.Home,
          tabBarIcon: ({ color, size }) => <Flame color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Progress"
        component={ProgressScreen}
        options={{
          tabBarLabel: tab.Progress,
          tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Meditate"
        component={ChallengeScreen}
        options={{
          tabBarLabel: tab.Meditate,
          tabBarIcon: ({ color, size }) => <Play color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Stats"
        component={StatsScreen}
        options={{
          tabBarLabel: tab.Stats,
          tabBarIcon: ({ color, size }) => <BarChart2 color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: tab.Profile,
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <LocaleProvider>
          <NavigationContainer>
            <Stack.Navigator
              initialRouteName="Paywall"
              screenOptions={{
                headerShown: false,
                animation: "default",
              }}
            >
              <Stack.Screen name="Paywall" component={PaywallScreen} />
              <Stack.Screen name="Main" component={MainTabs} />
              <Stack.Screen name="Upgrade" component={UpgradeScreen} />
              <Stack.Screen name="Notifications" component={NotificationsScreen} />
              <Stack.Screen name="Privacy" component={PrivacyScreen} />
              <Stack.Screen name="Help" component={HelpScreen} />
            </Stack.Navigator>
          </NavigationContainer>
        </LocaleProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
