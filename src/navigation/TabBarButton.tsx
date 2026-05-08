import { useEffect, useState } from "react";
import { PlatformPressable } from "@react-navigation/elements";
import type { BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";
import { Animated, StyleSheet, View } from "react-native";
import { colors } from "../theme/colors";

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
    outputRange: [1, 1.04],
  });

  return (
    <PlatformPressable {...props} style={[props.style, styles.press]}>
      <View style={styles.inner}>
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
                      outputRange: [0.25, 1],
                    }),
                  },
                  {
                    translateY: focusProgress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [3, 0],
                    }),
                  },
                ],
              },
            ]}
          />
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
    paddingTop: 2,
  },
  indicatorTrack: {
    height: 8,
    width: 28,
    marginBottom: 2,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  indicator: {
    width: 28,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  contentWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
});
