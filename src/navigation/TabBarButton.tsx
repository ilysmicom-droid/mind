import { useEffect, useState } from "react";
import { PlatformPressable } from "@react-navigation/elements";
import type { BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";
import { Animated, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../theme/colors";
import { gradients } from "../theme/tokens";

export function TabBarButton(props: BottomTabBarButtonProps) {
  const focused = props.accessibilityState?.selected === true;
  const [focusProgress] = useState(() => new Animated.Value(focused ? 1 : 0));

  useEffect(() => {
    Animated.spring(focusProgress, {
      toValue: focused ? 1 : 0,
      useNativeDriver: true,
      friction: 8,
      tension: 160,
    }).start();
  }, [focused, focusProgress]);

  const contentScale = focusProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });

  return (
    <PlatformPressable
      {...props}
      style={[props.style, styles.press]}
      android_ripple={{ color: "transparent" }}
    >
      <View style={styles.inner}>
        {/* 金色指示器 */}
        <View style={styles.indicatorTrack}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.indicator,
              {
                opacity: focusProgress,
                transform: [
                  {
                    scaleX: focusProgress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.3, 1],
                    }),
                  },
                  {
                    translateY: focusProgress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [4, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <LinearGradient
              colors={[...gradients.gold]}
              style={styles.indicatorGradient}
            />
          </Animated.View>
        </View>
        <Animated.View style={[styles.contentWrap, { transform: [{ scale: contentScale }] }]}>
          {props.children}
        </Animated.View>
      </View>
    </PlatformPressable>
  );
}

const styles = StyleSheet.create({
  press: { flex: 1 },
  inner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 4,
  },
  indicatorTrack: {
    height: 10,
    width: 32,
    marginBottom: 2,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  indicator: {
    width: 32,
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  indicatorGradient: {
    flex: 1,
    borderRadius: 2,
  },
  contentWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
});
