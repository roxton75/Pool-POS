import {
  Clock3,
  Pause,
  Play,
  Square,
  Users,
  IndianRupee,
  Trash2,
  Phone,
  WalletMinimal,
  RotateCcw,
} from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import type React from "react";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
} from "react-native-reanimated";

import { ThemedButton, ThemedCard, ThemedText, ThemedBadge } from "../shared";
import { spacing, useTheme } from "../../theme";
import { darkColors, lightColors } from "../../theme/colors";
import { getSessionTiming } from "../../stores/useSessionTimingStore";
import { formatTime12Hour } from "../../utils/formatTime";
import type {
  BillingSnapshot,
  BookingResource,
  Session,
  SessionAction,
} from "./types";

function formatDurationBadge(minutes: number | null | undefined): string | null {
  if (!minutes || minutes <= 0) return null;
  if (minutes >= 60) return `${minutes / 60} hr`;
  return `${minutes} min`;
}

type Props = {
  session: Session;
  resource?: BookingResource;
  billing?: BillingSnapshot;
  now: number;
  busy: boolean;
  onAction: (action: SessionAction) => void;
  onSelect: () => void;
  onReset?: () => void;
  onLayout?: (e: { nativeEvent: { layout: { x: number; y: number; width: number; height: number } } }) => void;
};

const money = (amount: number) =>
  `₹${Math.max(0, Math.ceil(amount)).toLocaleString("en-IN")}`;

function formatDuration(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;

  return [hours, minutes, remainder]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export default function ActiveSessionCard({
  session,
  resource,
  billing,
  now,
  busy,
  onAction,
  onReset,
  onLayout,
}: Props) {
  const { progress } = useTheme();
  const isPaused = session.status === "paused";

  const timing = billing ?? getSessionTiming(session, now);
  const elapsedSeconds = timing.billableSeconds;
  const estimatedAmount = timing.totalAmount;

  const resetMatches = session.notes?.matchAll(/\{"resetAt":"([^"]+)"\}/g);
  const resetAt = resetMatches
    ? (Array.from(resetMatches).pop()?.[1] ?? null)
    : null;

  const badgeAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.surfaceSecondary, lightColors.surfaceSecondary],
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.border, lightColors.border],
    ),
  }));

  const badgeTextAnimatedStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.text.secondary, lightColors.text.secondary],
    ),
  }));

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    opacity: 1,
  }));

  return (
    <ThemedCard padding="lg" style={styles.card} onLayout={(e) => console.log('card layout:', session.id, e.nativeEvent.layout)}>
      <View style={styles.header}>
        <View style={styles.title}>
          <ThemedText variant="subtitle">
            {resource?.name ?? "Unknown resource"}
          </ThemedText>

          <ThemedText variant="caption" color="secondary">
            {session.bookingNumber}
          </ThemedText>

          <ThemedText variant="caption" color="secondary">
            Started at {formatTime12Hour(session.originalStartedAt)}
          </ThemedText>
        </View>

        <View style={styles.headerBadges}>
          <Animated.View style={[styles.customerBadge, badgeAnimatedStyle]}>
            <Users size={14} color={darkColors.text.secondary} />
            <Animated.Text style={[styles.badgeText, badgeTextAnimatedStyle]}>
              {session.customerName || "Walk-in"}
            </Animated.Text>
          </Animated.View>

          {/* Duration badge */}
          {(() => {
            const durationLabel = formatDurationBadge(session.durationMinutes);
            return durationLabel ? (
              <ThemedBadge size="md" label={durationLabel} variant="duration" />
            ) : null;
          })()}

          <ThemedBadge
            size="md"
            label={session.status}
            variant={isPaused ? "info" : "active"}
          />
        </View>
      </View>

      <View style={styles.metrics}>
        <Metric
          label="Duration"
          value={<ThemedText variant="heading2" color="pink">{formatDuration(elapsedSeconds)}</ThemedText>}
          icon={<Clock3 size={15} color={darkColors.text.secondary} />}
        />

        <Metric
          label="Estimated amount"
          value={money(estimatedAmount)}
          icon={<WalletMinimal size={15} color={darkColors.text.secondary} />}
        />

        <Metric
          label="Hourly Rate"
          value={money(session.rateSnapshot)}
          icon={<IndianRupee size={15} color={darkColors.text.secondary} />}
        />

        <Metric
          label="Phone Number"
          value={session.customerPhone || "Not provided"}
          icon={<Phone size={14} color={darkColors.text.secondary} />}
        />

        {resetAt && (
          <Metric
            label="Reset at"
            value={formatTime12Hour(resetAt)}
            icon={<Clock3 size={15} color={darkColors.text.secondary} />}
          />
        )}
      </View>

      <View style={styles.actions}>
        <ThemedButton
          title={isPaused ? "Resume" : "Pause"}
          size="sm"
          variant="primary"
          leftIcon={isPaused ? <Play size={14} /> : <Pause size={14} />}
          onPress={() => onAction(isPaused ? "resume" : "pause")}
        />

        <ThemedButton
          title="Complete"
          size="sm"
          variant="secondary"
          leftIcon={<Square size={13} />}
          disabled={busy}
          onPress={() => onAction("complete")}
        />

        {onReset && (
          <ThemedButton
            title="Reset"
            size="sm"
            leftIcon={<RotateCcw size={13} />}
            variant="outline"
            disabled={busy}
            onPress={onReset}
          />
        )}

        <View style={styles.cancelAction}>
          <ThemedButton
            title="Cancel"
            size="sm"
            variant="danger"
            leftIcon={<Trash2 size={14} />}
            disabled={busy}
            onPress={() => onAction("cancel")}
          />
        </View>
      </View>
    </ThemedCard>
  );
}

function Metric({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <View style={styles.metric}>
      <View style={styles.metricLabel}>
        {icon}
        <ThemedText variant="caption" color="secondary">
          {label}
        </ThemedText>
      </View>

      <ThemedText variant="heading2" numberOfLines={1}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  title: {
    flex: 1,
    gap: spacing.xxs,
  },
  headerBadges: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  customerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 13,
  },
  metrics: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  metric: {
    flex: 1,
    minWidth: 0,
    height: 70,
    borderWidth: 1,
    borderColor: "#88888825",
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.sm,
    justifyContent: "center",
  },
  metricLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
  cancelAction: {
    marginLeft: "auto",
  },
});
