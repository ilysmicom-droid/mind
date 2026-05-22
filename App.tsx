import "react-native-gesture-handler";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet } from "react-native";
import {
  Gift,
  Calendar,
  Play,
  Moon,
  User,
} from "lucide-react-native";
import { colors } from "./src/theme/colors";
import { shadows } from "./src/theme/tokens";
import { TabBarButton } from "./src/navigation/TabBarButton";
import type { RootStackParamList, MainTabParamList } from "./src/navigation/types";
import { LocaleProvider, useLocale } from "./src/i18n/LocaleContext";
import { SessionProvider } from "./src/context/SessionContext";
import { NotificationsInboxProvider } from "./src/context/NotificationsInboxContext";
import HomeScreen from "./src/screens/HomeScreen";
import ChallengeScreen from "./src/screens/ChallengeScreen";
import ProgressScreen from "./src/screens/ProgressScreen";
import StatsScreen from "./src/screens/StatsScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import UpgradeScreen from "./src/screens/UpgradeScreen";
import NotificationsScreen from "./src/screens/NotificationsScreen";
import PrivacyScreen from "./src/screens/PrivacyScreen";
import HelpScreen from "./src/screens/HelpScreen";
import LoginScreen from "./src/screens/LoginScreen";
import RegisterScreen from "./src/screens/RegisterScreen";
import BindEmailScreen from "./src/screens/BindEmailScreen";
import PolicyDocumentScreen from "./src/screens/PolicyDocumentScreen";
import AboutScreen from "./src/screens/AboutScreen";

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
          backgroundColor: colors.backgroundElevated,
          borderTopWidth: 0,
          paddingBottom: 10,
          paddingTop: 6,
          height: 70,
          ...shadows.tabBar,
        },
        tabBarLabelStyle: { 
          fontSize: 11, 
          fontWeight: "700",
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="Meditate"
        component={ChallengeScreen}
        options={{
          tabBarLabel: tab.Meditate,
          tabBarIcon: ({ color, size }) => <Play color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: tab.Home,
          tabBarIcon: ({ color, size }) => <Gift color={color} size={size} />,
        }}
      />
      {/*}
      <Tab.Screen
        name="Progress"
        component={ProgressScreen}
        options={{
          tabBarLabel: tab.Progress,
          tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} />,
        }}
      />
      {*/}
      <Tab.Screen
        name="Sleep"
        component={StatsScreen}
        options={{
          tabBarLabel: tab.Stats,
          tabBarIcon: ({ color, size }) => <Moon color={color} size={size} />,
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
        <NavigationContainer>
          <SessionProvider>
            <LocaleProvider>
              <NotificationsInboxProvider>
              <Stack.Navigator
                initialRouteName="Main"
                screenOptions={{
                  headerShown: false,
                  animation: "default",
                }}
              >
                <Stack.Screen name="Main" component={MainTabs} />
                <Stack.Screen name="Upgrade" component={UpgradeScreen} />
                <Stack.Screen name="Notifications" component={NotificationsScreen} />
                <Stack.Screen name="Privacy" component={PrivacyScreen} />
                <Stack.Screen name="Help" component={HelpScreen} />
                <Stack.Screen name="Login" component={LoginScreen} />
                <Stack.Screen name="Register" component={RegisterScreen} />
                <Stack.Screen name="BindEmail" component={BindEmailScreen} />
                <Stack.Screen name="PolicyDocument" component={PolicyDocumentScreen} />
                <Stack.Screen name="About" component={AboutScreen} />
              </Stack.Navigator>
              </NotificationsInboxProvider>
            </LocaleProvider>
          </SessionProvider>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
