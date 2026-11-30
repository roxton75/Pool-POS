/* eslint-disable react-hooks/static-components */
/* eslint-disable react-hooks/refs */
import { StyleSheet, View } from "react-native";

import { darkColors, lightColors, spacing, useTheme } from "../../theme";

const skeletonBlocks = [100, 100, 85, 75, 65, 65];

const ROW_COUNT = 3;

export default function DashboardTableSkeleton() {
  const { mode } = useTheme();

  const skeletonColor =
    mode === "dark" ? darkColors.border : lightColors.border;

  return (
    <View style={styles.tableSkeleton}>
      <View style={styles.headerRow}>
        {skeletonBlocks.map((width, index) => (
          <View
            key={`header-${index}`}
            style={[
              styles.skeletonBlock,
              { width, backgroundColor: skeletonColor },
            ]}
          />
        ))}
      </View>

      {Array.from({ length: ROW_COUNT }).map((_, rowIndex) => (
        <View key={`row-${rowIndex}`} style={styles.dataRow}>
          {skeletonBlocks.map((width, colIndex) => (
            <View
              key={`cell-${rowIndex}-${colIndex}`}
              style={[
                styles.skeletonBlock,
                { width, backgroundColor: skeletonColor },
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tableSkeleton: {
    borderWidth: 1,
    borderColor: darkColors.border,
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