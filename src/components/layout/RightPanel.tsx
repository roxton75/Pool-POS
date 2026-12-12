/* eslint-disable react-hooks/set-state-in-effect */
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  ReceiptText,
} from "lucide-react-native";
import { useEffect, useRef, useState, useCallback } from "react";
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

export type RightPanelSection = "waitlist" | "billing" | "alerts" | "bookingDetails";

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
  resource: { id: string; name: string; ratePerHour: number; type: string };
  billing: BillingSnapshot | undefined;
  now: number;
  onAction: (action: "pause" | "resume" | "complete" | "cancel" | "close") => void;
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

  const navigateTo = useCallback((index: number) => {
    const nextIndex = Math.max(
      0,
      Math.min(index, dashboardSections.length - 1),
    );
    setActiveIndex(nextIndex);
    scrollRef.current?.scrollTo({
      x: panelWidth * nextIndex,
      animated: true,
    });
  }, [panelWidth]);

  const handleSwipe = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offset = event.nativeEvent.contentOffset.x;
    const index = Math.round(offset / panelWidth);
    setActiveIndex(
      Math.max(0, Math.min(index, dashboardSections.length - 1)),
    );
  };

  useEffect(() => {
    if (screen === "bookings" && bookingDetail) {
      setActiveIndex(3);
      scrollRef.current?.scrollTo({
        x: panelWidth * 3,
        animated: true,
      });
    } else if (screen === "dashboard" && selectedResource) {
      setActiveIndex(1);
      scrollRef.current?.scrollTo({
        x: panelWidth,
        animated: true,
      });
    } else if (screen === "dashboard") {
      setActiveIndex(0);
      scrollRef.current?.scrollTo({
        x: 0,
        animated: true,
      });
    }
  }, [screen, selectedResource, bookingDetail, panelWidth]);

  useEffect(() => {
    if (screen === "bookings" && !bookingDetail) {
      setActiveIndex(0);
    }
  }, [bookingDetail, screen]);

  const activeSection = dashboardSections[activeIndex];
  const HeaderIcon = activeSection?.icon;

  const styles = StyleSheet.create({
    container: { flexShrink: 0, minHeight: 0 },
    panel: { flex: 1, overflow: "hidden", borderWidth: 1 },
    header: { minHeight: 42, flexDirection: "row", alignItems: "center", justifyContent: "space-between", position: "relative" },
    headerTitle: { position: "absolute", left: 36, right: 36, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm },
    chevronButton: { width: 30, height: 30, alignItems: "center", justifyContent: "center", borderRadius: 8, zIndex: 1 },
    divider: { height: 1, marginVertical: spacing.sm },
    pager: { flex: 1 },
    sectionTitle: { marginBottom: spacing.md },
    billingCard: { backgroundColor: colors.surfaceSecondary, borderRadius: 12, padding: 16, gap: 8 },
    billingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    bookingCard: { gap: spacing.md },
    bookingHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.md },
    infoRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: spacing.sm },
    timerCard: { gap: spacing.md },
    timerContainer: { alignItems: "center", gap: spacing.xs },
    timerActions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, justifyContent: "center" },
    billingSection: { marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, gap: spacing.xs },
    foodCard: { gap: spacing.md },
    sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.md },
    adjustTimeCard: { gap: spacing.md },
    durationButtons: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, justifyContent: "center" },
  });

  return (
    <View style={[styles.container, { width }, style]} onLayout={(event) => {
      const measuredWidth = event.nativeEvent.layout.width;
      if (measuredWidth > 0) setPanelWidth(measuredWidth);
    }}>
      <Reanimated.View style={[styles.panel, panelStyle]}>
        <ThemedCard padding="md" radius="xl" shadow="none" style={styles.panel}>
          <View style={styles.header}>
            <Pressable onPress={() => navigateTo(activeIndex - 1)} disabled={activeIndex === 0} hitSlop={8} style={styles.chevronButton}>
              <ChevronLeft size={19} color={activeIndex === 0 ? colors.text.muted : colors.text.primary} />
            </Pressable>

            <View style={styles.headerTitle}>
              {HeaderIcon ? (
                <HeaderIcon size={19} strokeWidth={2} color={colors.accent} />
              ) : null}
              <ThemedText variant="heading3">{activeSection?.title || "Details"}</ThemedText>
            </View>

            <Pressable onPress={() => navigateTo(activeIndex + 1)} disabled={activeIndex === dashboardSections.length - 1} hitSlop={8} style={styles.chevronButton}>
              <ChevronRight size={19} color={activeIndex === dashboardSections.length - 1 ? colors.text.muted : colors.text.primary} />
            </Pressable>
          </View>

          <Reanimated.View style={[styles.divider, dividerStyle]} />

          <ScrollView horizontal pagingEnabled nestedScrollEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={handleSwipe} scrollEventThrottle={16} decelerationRate="fast" style={styles.pager}>
            <View key="waitlist" style={{ width: panelWidth, flex: 1, padding: 16 }}>
              <ThemedText variant="heading3" style={{ marginBottom: 16 }}>Waitlist</ThemedText>
              <ThemedText variant="bodySmall" color="secondary">No waitlist entries</ThemedText>
            </View>

            <View style={{ width: panelWidth, flex: 1, padding: 16 }}>
              <ThemedText variant="heading3" style={{ marginBottom: 16 }}>Billing Overview</ThemedText>
              {selectedResource ? (
                <View style={{ backgroundColor: colors.surfaceSecondary, borderRadius: 12, padding: 16, gap: 8 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <ThemedText variant="caption" color="secondary">Resource</ThemedText>
                    <ThemedText variant="bodyMedium">{selectedResource.name}</ThemedText>
                  </View>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <ThemedText variant="caption" color="secondary">Rate</ThemedText>
                    <ThemedText variant="bodyMedium">₹{selectedResource.ratePerHour}/hr</ThemedText>
                  </View>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <ThemedText variant="caption" color="secondary">Elapsed</ThemedText>
                    <ThemedText variant="bodyMedium">{selectedResource.elapsedMinutes ?? 0} min</ThemedText>
                  </View>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <ThemedText variant="caption" color="secondary">Amount Due</ThemedText>
                    <ThemedText variant="heading3">₹{selectedResource.amountDue ?? 0}</ThemedText>
                  </View>
                </View>
              ) : (
                <ThemedText variant="bodySmall" color="secondary">Select a resource to see billing details</ThemedText>
              )}
            </View>

            <View style={{ width: panelWidth, flex: 1, padding: 16 }}>
              <ThemedText variant="heading3" style={{ marginBottom: 16 }}>Alerts</ThemedText>
              <ThemedText variant="bodySmall" color="secondary">No active alerts</ThemedText>
            </View>
          </ScrollView>
        </ThemedCard>
      </Reanimated.View>
    </View>
  );
}
