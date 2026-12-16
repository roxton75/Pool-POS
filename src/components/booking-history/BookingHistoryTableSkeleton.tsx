import { ScrollView, StyleSheet, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useEffect } from "react";
import { ThemedCard, ThemedText } from "../shared";
import { darkColors, lightColors, spacing, useTheme } from "../../theme";

// Must match BookingHistoryTable.tsx exactly.
const columns = [
  { label: "BOOKING ID", flex: 1.15, factor: 0.72 },
  { label: "CUSTOMER", flex: 1.35, factor: 0.65 },
  { label: "PHONE", flex: 1.05, factor: 0.52 },
  { label: "RESOURCE", flex: 1.3, factor: 0.65 },
  { label: "DURATION", flex: 0.8, factor: 0.5 },
  { label: "DATE", flex: 0.95, factor: 0.6 },
  { label: "STARTED", flex: 1, factor: 0.55 },
  { label: "ENDED", flex: 1, factor: 0.55 },
  { label: "AMOUNT", flex: 0.9, factor: 0.4 },
];

function SkeletonBlock({
  width,
  height = 12,
}: {
  width: `${number}%`;
  height?: number;
}) {
  const { progress } = useTheme();
  const pulse = useSharedValue(0.4);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 850 }), -1, true);
  }, [pulse]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.surfaceSecondary, lightColors.surfaceSecondary],
    ),
    opacity: pulse.value,
  }));

  return (
    <Animated.View style={[styles.block, { width, height }, animatedStyle]} />
  );
}

export default function BookingHistoryTableSkeleton() {
  const { progress } = useTheme();

  const headerStyle = useAnimatedStyle(() => ({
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

  const dividerStyle = useAnimatedStyle(() => ({
    borderBottomColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.border, lightColors.border],
    ),
  }));

  const footerStyle = useAnimatedStyle(() => ({
    borderTopColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.border, lightColors.border],
    ),
  }));

  return (
    <View style={styles.container}>
      {/* Independent fixed column header */}
      {/* Fixed column header - no shimmer */}
      <Animated.View style={[styles.tableHeader, headerStyle]}>
        {columns.map((column) => (
          <View key={column.label} style={[styles.cell, { flex: column.flex }]}>
            <ThemedText variant="label" color="primary" numberOfLines={1}>
              {column.label}
            </ThemedText>
          </View>
        ))}
      </Animated.View>

      {/* Independent scrollable skeleton rows */}
      <ThemedCard padding="none" style={styles.rowsCard}>
        <View style={styles.rowsContainer}>
          <ScrollView
            style={styles.rowsScroll}
            contentContainerStyle={styles.rowsContent}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            {Array.from({ length: 8 }).map((_, rowIndex) => (
              <Animated.View
                key={rowIndex}
                style={[styles.tableRow, dividerStyle]}
              >
                {columns.map((column, columnIndex) => (
                  <View
                    key={`${rowIndex}-${columnIndex}`}
                    style={[styles.cell, { flex: column.flex }]}
                  >
                    <SkeletonBlock
                      width={`${column.factor * 100}%`}
                      height={rowIndex % 2 === 0 ? 12 : 11}
                    />
                  </View>
                ))}
              </Animated.View>
            ))}
          </ScrollView>

          {/* Fixed footer */}
          <Animated.View style={[styles.footer, footerStyle]}>
            <SkeletonBlock width="22%" height={10} />
          </Animated.View>
        </View>
      </ThemedCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    minWidth: 0,
    minHeight: 0,
    gap: spacing.xs,
  },

  tableHeader: {
    flexDirection: "row",
    width: "100%",
    minHeight: 46,
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
  },

  rowsCard: {
    flex: 1,
    width: "100%",
    minWidth: 0,
    minHeight: 0,
    alignSelf: "stretch",
  },

  rowsContainer: {
    flex: 1,
    width: "100%",
    minWidth: 0,
    minHeight: 0,
    overflow: "hidden",
    borderRadius: 12,
  },

  rowsScroll: {
    flex: 1,
    width: "100%",
    minWidth: 0,
    minHeight: 0,
  },

  rowsContent: {
    flexGrow: 1,
  },

  tableRow: {
    flexDirection: "row",
    width: "100%",
    minHeight: 56,
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },

  cell: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: spacing.sm,
    justifyContent: "center",
  },

  block: {
    borderRadius: 5,
  },

  footer: {
    width: "100%",
    minHeight: 45,
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
    justifyContent: "center",
  },
});
