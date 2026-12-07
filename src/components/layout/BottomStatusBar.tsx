import { StyleSheet, View } from "react-native";
import Reanimated, {
  interpolateColor,
  useAnimatedStyle,
} from "react-native-reanimated";

import { useTheme } from "../../theme/ThemeProvider";
import { darkColors, lightColors } from "../../theme/colors";
import type { BottomStatusBarProps } from "./layout.types";

export default function BottomStatusBar({
  totalResources,
  occupied,
  available,
  waiting,
  isOnline = false,
}: BottomStatusBarProps) {
  const { progress } = useTheme();

  const statusDotStyle = useAnimatedStyle(() => ({
    backgroundColor: isOnline
      ? interpolateColor(
          progress.value,
          [0, 1],
          [darkColors.status.available, lightColors.status.available],
        )
      : interpolateColor(
          progress.value,
          [0, 1],
          [darkColors.text.muted, lightColors.text.muted],
        ),
  }));

  const containerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.surface, lightColors.surface],
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.border, lightColors.border],
    ),
  }));

  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.text.secondary, lightColors.text.secondary],
    ),
  }));

  const dividerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.border, lightColors.border],
    ),
  }));

  return (
    <Reanimated.View style={[styles.container, containerStyle]}>
      <View style={styles.leftContent}>
        <View style={styles.connection}>
          <Reanimated.View style={[styles.statusDot, statusDotStyle]} />
          <Reanimated.Text style={[styles.text, textStyle]}>
            {isOnline ? "Online" : "Offline mode"}
          </Reanimated.Text>
        </View>

        <Reanimated.View style={[styles.divider, dividerStyle]} />

        <Reanimated.Text style={[styles.text, textStyle]}>
          {totalResources} Resources
        </Reanimated.Text>

        <Reanimated.Text style={[styles.text, textStyle]}>
          {occupied} Occupied
        </Reanimated.Text>

        <Reanimated.Text style={[styles.text, textStyle]}>
          {available} Available
        </Reanimated.Text>
      </View>

      <Reanimated.Text style={[styles.text, textStyle]}>
        {waiting} Waiting
      </Reanimated.Text>
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 43,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  leftContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    flexWrap: "wrap",
  },
  connection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  text: {
    fontFamily: "GoogleSans-Medium",
    fontSize: 11,
  },
  divider: {
    height: 15,
    width: 1,
  },
});
