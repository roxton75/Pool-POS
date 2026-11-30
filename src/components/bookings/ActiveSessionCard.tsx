/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Clock3,
  Pause,
  Play,
  Square,
  Users,
  IndianRupee,
  Trash2,
  Phone,
  Wallet,
  WalletMinimal,
} from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import type React from "react";

import { ThemedBadge, ThemedButton, ThemedCard, ThemedText } from "../shared";

import { spacing, useTheme } from "../../theme";
import { getSessionTiming } from "../../stores/useSessionTimingStore";
import type {
  BillingSnapshot,
  BookingResource,
  Session,
  SessionAction,
} from "./types";

type Props = {
  session: Session;
  resource?: BookingResource;
  billing?: BillingSnapshot;
  now: number;
  busy: boolean;
  onAction: (action: SessionAction) => void;
  onSelect: () => void;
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
}: Props) {
  const { colors } = useTheme();

  const isPaused = session.status === "paused";

  const timing = billing ?? getSessionTiming(session, now);
  const elapsedSeconds = timing.billableSeconds;
  const estimatedAmount = timing.totalAmount;

  return (
    <ThemedCard padding="lg" style={styles.card}>
      {/* Header */}
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.title}>
          <ThemedText variant="subtitle">
            {resource?.name ?? "Unknown resource"}
          </ThemedText>

          <ThemedText variant="caption" color="secondary">
            {session.bookingNumber}
          </ThemedText>
        </View>

        <View style={styles.headerBadges}>
          <View
            style={[
              styles.customerBadge,
              {
                backgroundColor: colors.surfaceSecondary,
                borderColor: colors.border,
              },
            ]}
          >
            <Users size={14} color={colors.text.secondary} />

            <ThemedText variant="label">
              {session.customerName || "Walk-in"}
            </ThemedText>
          </View>

          <ThemedBadge
            size="md"
            label={session.status}
            variant={isPaused ? "info" : "active"}
          />
        </View>
      </View>

      {/* Primary information */}
      <View style={styles.metrics}>
        <Metric
          label="Duration"
          value={formatDuration(elapsedSeconds)}
          icon={<Clock3 size={15} color={colors.text.secondary} />}
        />

        <Metric
          label="Estimated amount"
          value={money(estimatedAmount)}
          icon={<WalletMinimal size={15} color={colors.text.secondary} />}
        />
        {/* Hourly rate */}
        <Metric
          label="Hourly Rate"
          value={money(session.rateSnapshot)}
          icon={<IndianRupee size={15} color={colors.text.secondary} />}
        />
        <Metric
          label="Phone Number"
          value={session.customerPhone || "Not provided"}
          icon={<Phone size={14} color={colors.text.secondary} />}
        />
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <ThemedButton
          title={isPaused ? "Resume" : "Pause"}
          size="sm"
          variant={isPaused ? "primary" : "secondary"}
          leftIcon={isPaused ? <Play size={14} /> : <Pause size={14} />}
          disabled={busy}
          loading={busy}
          onPress={() => onAction(isPaused ? "resume" : "pause")}
        />

        <ThemedButton
          title="Complete"
          size="sm"
          variant="outline"
          leftIcon={<Square size={13} />}
          disabled={busy}
          onPress={() => onAction("complete")}
        />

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
  value: string;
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

  rateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
