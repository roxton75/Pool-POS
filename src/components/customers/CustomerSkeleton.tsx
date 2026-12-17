import { StyleSheet, View } from "react-native";
import Reanimated, {
  interpolateColor,
  useAnimatedStyle,
} from "react-native-reanimated";

import { ThemedCard } from "../shared";
import { darkColors, lightColors, spacing, useTheme } from "../../theme";

function SkeletonBlock({
  width,
  height,
  radius = 8,
}: {
  width: number | `${number}%`;
  height: number;
  radius?: number;
}) {
  const { progress } = useTheme();

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.surfaceSecondary, lightColors.surfaceSecondary],
    ),
  }));

  return (
    <Reanimated.View
      style={[
        {
          width,
          height,
          borderRadius: radius,
        },
        animatedStyle,
      ]}
    />
  );
}

export function CustomerListSkeleton() {
  return (
    <View style={styles.grid}>
      {Array.from({ length: 8 }).map((_, index) => (
        <View key={index} style={styles.gridItem}>
          <ThemedCard padding="md" radius="lg" style={styles.customerCard}>
            <SkeletonBlock width={44} height={44} radius={14} />

            <View style={styles.listText}>
              <SkeletonBlock width="75%" height={15} />
              <SkeletonBlock width="90%" height={11} />
            </View>
          </ThemedCard>
        </View>
      ))}
    </View>
  );
}

export function CustomerPanelSkeleton() {
  return (
    <View style={styles.panel}>
      <View style={styles.panelHeader}>
        <SkeletonBlock width={54} height={54} radius={17} />
        <SkeletonBlock width="55%" height={18} />
      </View>

      <SkeletonBlock width="100%" height={44} />
      <SkeletonBlock width="100%" height={44} />
      <SkeletonBlock width="100%" height={44} />
      <SkeletonBlock width="100%" height={46} />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: spacing.sm,
  },
  gridItem: {
    width: "49.5%",
    flexGrow: 0,
    flexShrink: 0,
    minWidth: 0,
  },
  customerCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: 76,
  },
  listText: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },
  panel: {
    gap: spacing.lg,
    padding: spacing.md,
  },
  panelHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
});
