/* eslint-disable react-hooks/static-components */
/* eslint-disable react-hooks/refs */
import { StyleSheet, View } from "react-native";
import Reanimated, {
  interpolateColor,
  useAnimatedStyle,
} from "react-native-reanimated";

import { darkColors, lightColors, spacing, useTheme } from "../../theme";

const skeletonBlocks = [100, 100, 85, 75, 65, 65];

const ROW_COUNT = 3;

export default function DashboardTableSkeleton() {
  const { progress } = useTheme();

  const skeletonStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.border, lightColors.border],
    ),
  }));

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.border, lightColors.border],
    ),
  }));

  return (
    <Reanimated.View style={[styles.tableSkeleton, borderStyle]}>
      <View style={styles.headerRow}>
        {skeletonBlocks.map((width, index) => (
          <Reanimated.View
            key={`header-${index}`}
            style={[
              styles.skeletonBlock,
              { width },
              skeletonStyle,
            ]}
          />
        ))}
      </View>

      {Array.from({ length: ROW_COUNT }).map((_, rowIndex) => (
        <View key={`row-${rowIndex}`} style={styles.dataRow}>
          {skeletonBlocks.map((width, colIndex) => (
            <Reanimated.View
              key={`cell-${rowIndex}-${colIndex}`}
              style={[
                styles.skeletonBlock,
                { width },
                skeletonStyle,
              ]}
            />
          ))}
        </View>
      ))}
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  tableSkeleton: {
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.lg,
    overflow: "hidden",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  dataRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
  },
  skeletonBlock: {
    height: 13,
    borderRadius: 5,
  },
});