import { ScrollView, StyleSheet, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
} from "react-native-reanimated";

import { ThemedCard, ThemedText } from "../shared";
import { darkColors, lightColors, spacing, useTheme } from "../../theme";

export type BookingHistoryRow = {
  id: string;
  bookingNumber: string;
  customer: string;
  phone: string;
  resource: string;
  date: string;
  duration: string;
  startTime: string;
  endTime: string;
  amount: number;
  status: "completed" | "cancelled";
};

type Props = {
  bookings: BookingHistoryRow[];
};

// Shared column proportions for header and rows.
const columns = [
  { label: "BOOKING ID", flex: 1.15 },
  { label: "CUSTOMER", flex: 1.35 },
  { label: "PHONE", flex: 1.05 },
  { label: "RESOURCE", flex: 1.3 },
  { label: "DURATION", flex: 0.8 },
  { label: "DATE", flex: 0.95 },
  { label: "STARTED", flex: 1 },
  { label: "ENDED", flex: 1 },
  { label: "AMOUNT", flex: 0.9 },
];

const formatCurrency = (amount: number) =>
  `₹${Math.max(0, amount).toLocaleString("en-IN")}`;

export default function BookingHistoryTable({ bookings }: Props) {
  const { progress } = useTheme();

  // Header uses the same surface colour as the table rows.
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

  // Animated row separators.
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
      <Animated.View style={[styles.tableHeader, headerStyle]}>
        {columns.map((column) => (
          <View key={column.label} style={[styles.cell, { flex: column.flex }]}>
            <ThemedText variant="label" color="primary" numberOfLines={1}>
              {column.label}
            </ThemedText>
          </View>
        ))}
      </Animated.View>

      {/* Independent scrollable rows section */}
      <ThemedCard padding="none" style={styles.rowsCard}>
        <View style={styles.rowsContainer}>
          <ScrollView
            style={styles.rowsScroll}
            contentContainerStyle={styles.rowsContent}
            showsVerticalScrollIndicator
            nestedScrollEnabled
          >
            {bookings.length === 0 ? (
              <View style={styles.empty}>
                <ThemedText variant="bodyMedium">No bookings found</ThemedText>

                <ThemedText variant="caption" color="secondary">
                  Try another search term or check back later.
                </ThemedText>
              </View>
            ) : (
              bookings.map((booking) => (
                <Animated.View
                  key={booking.id}
                  style={[styles.tableRow, dividerStyle]}
                >
                  {/* Booking ID */}
                  <View style={[styles.cell, { flex: 1.15 }]}>
                    <ThemedText
                      variant="caption"
                      color="secondary"
                      numberOfLines={2}
                    >
                      {booking.bookingNumber}
                    </ThemedText>
                  </View>

                  {/* Customer */}
                  <View style={[styles.cell, { flex: 1.35 }]}>
                    <ThemedText variant="bodySmall" numberOfLines={2}>
                      {booking.customer}
                    </ThemedText>
                  </View>

                  {/* Phone */}
                  <View style={[styles.cell, { flex: 1.05 }]}>
                    <ThemedText variant="bodySmall" numberOfLines={1}>
                      {booking.phone || "—"}
                    </ThemedText>
                  </View>

                  {/* Resource */}
                  <View style={[styles.cell, { flex: 1.3 }]}>
                    <ThemedText
                      variant="bodySmall"
                      color="secondary"
                      numberOfLines={2}
                    >
                      {booking.resource}
                    </ThemedText>
                  </View>

                  {/* Duration */}
                  <View style={[styles.cell, { flex: 0.8 }]}>
                    <ThemedText variant="bodySmall" numberOfLines={1}>
                      {booking.duration}
                    </ThemedText>
                  </View>

                  {/* Date */}
                  <View style={[styles.cell, { flex: 0.95 }]}>
                    <ThemedText variant="bodySmall" numberOfLines={1}>
                      {booking.date}
                    </ThemedText>
                  </View>

                  {/* Started */}
                  <View style={[styles.cell, { flex: 1 }]}>
                    <ThemedText
                      variant="bodySmall"
                      color="secondary"
                      numberOfLines={1}
                    >
                      {booking.startTime}
                    </ThemedText>
                  </View>

                  {/* Ended */}
                  <View style={[styles.cell, { flex: 1 }]}>
                    <ThemedText
                      variant="bodySmall"
                      color="secondary"
                      numberOfLines={1}
                    >
                      {booking.endTime}
                    </ThemedText>
                  </View>

                  {/* Amount */}
                  <View style={[styles.cell, { flex: 0.9 }]}>
                    <ThemedText variant="bodyMedium">
                      {formatCurrency(booking.amount)}
                    </ThemedText>
                  </View>
                </Animated.View>
              ))
            )}
          </ScrollView>

          {/* Footer */}
          {bookings.length > 0 && (
            <Animated.View style={[styles.footer, footerStyle]}>
              <ThemedText variant="caption" color="secondary">
                Showing {bookings.length} bookings
              </ThemedText>
            </Animated.View>
          )}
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

  empty: {
    flex: 1,
    minHeight: 180,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },

  footer: {
    width: "100%",
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
  },
});
