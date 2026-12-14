// /* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/set-state-in-effect */

import {
  Bell,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  ReceiptText,
} from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentRef } from "react";
import Reanimated, {
  interpolateColor,
  useAnimatedStyle,
} from "react-native-reanimated";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { ThemedCard, ThemedText } from "../shared";
import { darkColors, lightColors, spacing, useTheme } from "../../theme";
import type { Session } from "../../types/session";
import type { BillingSnapshot } from "../../components/bookings/types";

export type RightPanelSection =
  | "waitlist"
  | "billing"
  | "alerts"
  | "bookingDetails";

export interface SelectedResource {
  id: string;
  name: string;
  ratePerHour: number;
  elapsedMinutes?: number;
  amountDue?: number;
  status?: "occupied" | "paused";
}

export interface BookingDetailContext {
  session: Session;
  resource: {
    id: string;
    name: string;
    ratePerHour: number;
    type: string;
  };
  billing: BillingSnapshot | undefined;
  now: number;
  onAction: (
    action: "pause" | "resume" | "complete" | "cancel" | "close",
  ) => void;
  onUpdateTime: (minutes: number | null) => void;
  onAddFood: () => void;
}

interface RightPanelProps {
  screen: "dashboard" | "bookings" | "waitlist";
  selectedResource?: SelectedResource | null;
  bookingDetail?: BookingDetailContext | null;
  width?: number;
  style?: StyleProp<ViewStyle>;
}

const dashboardSections = [
  { key: "waitlist", title: "Waitlist", icon: ListChecks },
  { key: "billing", title: "Billing", icon: ReceiptText },
  { key: "alerts", title: "Alerts", icon: Bell },
] as const;

const bookingSections = [
  ...dashboardSections,
  { key: "bookingDetails", title: "Booking Details", icon: ReceiptText },
] as const;

function formatDateTime(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatCurrency(value: number | undefined) {
  return `₹${Math.max(0, value ?? 0).toLocaleString("en-IN")}`;
}

export default function RightPanel({
  screen,
  selectedResource,
  bookingDetail,
  width = 330,
  style,
}: RightPanelProps) {
  const { progress, mode } = useTheme();
  const colors = mode === "dark" ? darkColors : lightColors;

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const [panelWidth, setPanelWidth] = useState(width);
  const [activeIndex, setActiveIndex] = useState(0);

  const sections = screen === "bookings" ? bookingSections : dashboardSections;

  const maxIndex = sections.length - 1;

  const panelStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.border, lightColors.border],
    ),
  }));

  const dividerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.border, lightColors.border],
    ),
  }));

  const navigateTo = useCallback(
    (index: number) => {
      const nextIndex = Math.max(0, Math.min(index, maxIndex));

      setActiveIndex(nextIndex);

      scrollRef.current?.scrollTo({
        x: panelWidth * nextIndex,
        animated: true,
      });
    },
    [maxIndex, panelWidth],
  );

  const handleSwipe = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (panelWidth <= 0) return;

    const offset = event.nativeEvent.contentOffset.x;
    const index = Math.round(offset / panelWidth);

    setActiveIndex(Math.max(0, Math.min(index, maxIndex)));
  };

  // Keep the panel on the appropriate page when selection changes.
  useEffect(() => {
    let targetIndex = 0;

    if (screen === "bookings" && bookingDetail) {
      targetIndex = 3;
    } else if (screen === "dashboard" && selectedResource) {
      targetIndex = 1;
    }

    setActiveIndex(targetIndex);

    scrollRef.current?.scrollTo({
      x: panelWidth * targetIndex,
      animated: true,
    });
  }, [screen, selectedResource, bookingDetail, panelWidth]);

  // Keep the measured width in sync if the parent changes the width prop.
  useEffect(() => {
    setPanelWidth(width);
  }, [width]);

  const activeSection = sections[activeIndex];
  const HeaderIcon = activeSection?.icon;

  const styles = StyleSheet.create({
    container: {
      flexShrink: 0,
      minHeight: 0,
    },
    panel: {
      flex: 1,
      overflow: "hidden",
    },
    header: {
      minHeight: 42,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      position: "relative",
    },
    headerTitle: {
      position: "absolute",
      left: 36,
      right: 36,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.sm,
    },
    chevronButton: {
      width: 30,
      height: 30,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 8,
      zIndex: 1,
    },
    divider: {
      height: 1,
      marginVertical: spacing.sm,
    },
    pager: {
      flex: 1,
    },
    page: {
      width: panelWidth,
      flex: 1,
      padding: 16,
    },
    sectionTitle: {
      marginBottom: spacing.md,
    },
    billingCard: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: 12,
      padding: 16,
      gap: spacing.md,
    },
    infoRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: spacing.sm,
    },
    bookingCard: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: 12,
      padding: 16,
      gap: spacing.md,
    },
    actionGroup: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
      marginTop: spacing.sm,
    },
    actionButton: {
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    closeButton: {
      backgroundColor: colors.surfaceSecondary,
    },
  });

  const renderInfoRow = (label: string, value: string) => (
    <View style={styles.infoRow}>
      <ThemedText variant="caption" color="secondary">
        {label}
      </ThemedText>
      <ThemedText variant="bodyMedium">{value}</ThemedText>
    </View>
  );

  const renderActionButton = (
    label: string,
    onPress: () => void,
    extraStyle?: ViewStyle,
  ) => (
    <Pressable
      key={label}
      onPress={onPress}
      style={[styles.actionButton, extraStyle]}
    >
      <ThemedText variant="bodySmall">{label}</ThemedText>
    </Pressable>
  );

  return (
    <View
      style={[styles.container, { width }, style]}
      onLayout={(event) => {
        const measuredWidth = event.nativeEvent.layout.width;

        if (measuredWidth > 0) {
          setPanelWidth((current) =>
            current === measuredWidth ? current : measuredWidth,
          );
        }
      }}
    >
      <Reanimated.View style={[styles.panel, panelStyle]}>
        <ThemedCard padding="md" radius="xl" shadow="none" style={styles.panel}>
          {/* Panel header */}
          <View style={styles.header}>
            <Pressable
              onPress={() => navigateTo(activeIndex - 1)}
              disabled={activeIndex === 0}
              hitSlop={8}
              style={styles.chevronButton}
            >
              <ChevronLeft
                size={19}
                color={
                  activeIndex === 0 ? colors.text.muted : colors.text.primary
                }
              />
            </Pressable>

            <View style={styles.headerTitle}>
              {HeaderIcon ? (
                <HeaderIcon size={19} strokeWidth={2} color={colors.accent} />
              ) : null}

              <ThemedText variant="heading3">
                {activeSection?.title ?? "Details"}
              </ThemedText>
            </View>

            <Pressable
              onPress={() => navigateTo(activeIndex + 1)}
              disabled={activeIndex === maxIndex}
              hitSlop={8}
              style={styles.chevronButton}
            >
              <ChevronRight
                size={19}
                color={
                  activeIndex === maxIndex
                    ? colors.text.muted
                    : colors.text.primary
                }
              />
            </Pressable>
          </View>

          <Reanimated.View style={[styles.divider, dividerStyle]} />

          {/* Horizontal pager */}
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleSwipe}
            scrollEventThrottle={16}
            decelerationRate="fast"
            style={styles.pager}
          >
            {/* Page 1: Waitlist */}
            <View key="waitlist" style={styles.page}>
              <ThemedText variant="heading3" style={styles.sectionTitle}>
                Waitlist
              </ThemedText>

              <ThemedText variant="bodySmall" color="secondary">
                No waitlist entries
              </ThemedText>
            </View>

            {/* Page 2: Billing */}
            <View key="billing" style={styles.page}>
              <ThemedText variant="heading3" style={styles.sectionTitle}>
                Billing Overview
              </ThemedText>

              {selectedResource ? (
                selectedResource.status === "occupied" ||
                selectedResource.status === "paused" ? (
                  <View style={styles.billingCard}>
                    {renderInfoRow("Resource", selectedResource.name)}

                    {renderInfoRow(
                      "Status",
                      selectedResource.status === "paused"
                        ? "Paused"
                        : "Occupied",
                    )}

                    {renderInfoRow(
                      "Rate",
                      `${formatCurrency(selectedResource.ratePerHour)}/hr`,
                    )}

                    {renderInfoRow(
                      "Elapsed",
                      `${selectedResource.elapsedMinutes ?? 0} min`,
                    )}

                    <View style={styles.divider} />

                    <View style={styles.infoRow}>
                      <ThemedText variant="bodyMedium" color="secondary">
                        Amount Due
                      </ThemedText>

                      <ThemedText variant="heading2">
                        {formatCurrency(selectedResource.amountDue)}
                      </ThemedText>
                    </View>
                  </View>
                ) : (
                  <View style={styles.billingCard}>
                    <ThemedText variant="bodyMedium">
                      {selectedResource.name}
                    </ThemedText>

                    <ThemedText variant="bodySmall" color="secondary">
                      This resource is currently available. There is no active
                      session or bill to display.
                    </ThemedText>
                  </View>
                )
              ) : (
                <ThemedText variant="bodySmall" color="secondary">
                  Select a resource to see its billing details.
                </ThemedText>
              )}
            </View>

            {/* Page 3: Alerts */}
            <View key="alerts" style={styles.page}>
              <ThemedText variant="heading3" style={styles.sectionTitle}>
                Alerts
              </ThemedText>

              <ThemedText variant="bodySmall" color="secondary">
                No active alerts
              </ThemedText>
            </View>

            {/* Page 4: Booking Details - Bookings screen only */}
            {screen === "bookings" && (
              <View key="bookingDetails" style={styles.page}>
                <ThemedText variant="heading3" style={styles.sectionTitle}>
                  Booking Details
                </ThemedText>

                {bookingDetail ? (
                  <>
                    <View style={styles.bookingCard}>
                      {renderInfoRow(
                        "Booking",
                        bookingDetail.session.bookingNumber,
                      )}

                      {renderInfoRow("Resource", bookingDetail.resource.name)}

                      {renderInfoRow(
                        "Resource Type",
                        bookingDetail.resource.type,
                      )}

                      {renderInfoRow(
                        "Customer",
                        bookingDetail.session.customerName?.trim() ||
                          "Walk-in Customer",
                      )}

                      {renderInfoRow(
                        "Phone",
                        bookingDetail.session.customerPhone || "—",
                      )}

                      {renderInfoRow("Status", bookingDetail.session.status)}

                      {renderInfoRow(
                        "Rate",
                        `${formatCurrency(
                          bookingDetail.resource.ratePerHour,
                        )}/hr`,
                      )}

                      {renderInfoRow(
                        "Started",
                        formatDateTime(bookingDetail.session.startedAt),
                      )}

                      {bookingDetail.session.durationMinutes != null &&
                        renderInfoRow(
                          "Duration",
                          `${bookingDetail.session.durationMinutes} min`,
                        )}

                      {bookingDetail.session.notes?.trim() &&
                        renderInfoRow("Notes", bookingDetail.session.notes)}
                    </View>

                    <View style={styles.actionGroup}>
                      {bookingDetail.session.status === "active" &&
                        renderActionButton("Pause", () =>
                          bookingDetail.onAction("pause"),
                        )}

                      {bookingDetail.session.status === "paused" &&
                        renderActionButton("Resume", () =>
                          bookingDetail.onAction("resume"),
                        )}

                      {(bookingDetail.session.status === "active" ||
                        bookingDetail.session.status === "paused") && (
                        <>
                          {renderActionButton("Complete", () =>
                            bookingDetail.onAction("complete"),
                          )}

                          {renderActionButton("Cancel", () =>
                            bookingDetail.onAction("cancel"),
                          )}
                        </>
                      )}

                      {renderActionButton(
                        "Close",
                        () => bookingDetail.onAction("close"),
                        styles.closeButton,
                      )}
                    </View>
                  </>
                ) : (
                  <ThemedText variant="bodySmall" color="secondary">
                    Select an active booking to view its details.
                  </ThemedText>
                )}
              </View>
            )}
          </ScrollView>
        </ThemedCard>
      </Reanimated.View>
    </View>
  );
}
