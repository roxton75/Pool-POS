import {
  Image,
  Pressable,
  StyleSheet,
  View,
  type ImageSourcePropType,
} from "react-native";

import { ThemedBadge, ThemedText } from "../shared";
import Reanimated, {
  interpolateColor,
  useAnimatedStyle,
} from "react-native-reanimated";

import { darkColors, lightColors, spacing, useTheme } from "../../theme";
import { getSessionTiming } from "../../stores/useSessionTimingStore";
import { formatTime12Hour } from "../../utils/formatTime";
import type { Session } from "../../types/session";

export type ResourceStatus =
  | "available"
  | "occupied"
  | "paused"
  | "maintenance";

export interface ResourceCardProps {
  id: string;
  name: string;
  image: ImageSourcePropType;
  ratePerHour: number;
  status: ResourceStatus;
  // Optional live session data for real-time timer & billing
  session?: {
    startedAt: string;
    originalStartedAt?: string;
    updatedAt: string;
    totalPausedSeconds: number;
    rateSnapshot: number;
    status: "active" | "paused";
    durationMinutes?: number | null;
  };
  // Optional billing snapshot from server (includes current pause for paused sessions)
  billing?: {
    elapsedSeconds: number;
    pausedSeconds: number;
    billableSeconds: number;
    totalAmount: number;
  };
  now?: number;
  variant?: "large" | "compact";
  onPress?: () => void;
}

const statusConfig = {
  available: { label: "Available", variant: "success" as const },
  occupied: { label: "Occupied", variant: "warning" as const },
  paused: { label: "Paused", variant: "info" as const },
  maintenance: { label: "Maintenance", variant: "error" as const },
};

function formatDuration(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;

  return [hours, minutes, remainder]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export default function ResourceCard({
  name,
  image,
  ratePerHour,
  status,
  session,
  billing,
  now,
  variant = "compact",
  onPress,
}: ResourceCardProps) {
  const { progress } = useTheme();

  const timing = session && now
    ? billing ?? getSessionTiming(session as Session, now)
    : undefined;
  const elapsedSeconds = timing?.billableSeconds ?? 0;
  const estimatedAmount = timing?.totalAmount ?? 0;

  const cardAnimatedStyle = useAnimatedStyle(() => ({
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
  const config = statusConfig[status];

  return (
    <Reanimated.View style={[styles.card, cardAnimatedStyle]}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.cardContent, pressed && styles.pressed]}
      >
        {/* Resource Cutout */}
        <Image
          source={image}
          resizeMode="contain"
          style={[
            variant === "large"
              ? styles.resourceImageTop
              : styles.resourceImageBottom,
          ]}
        />

        {/* Resource Name */}
        <View style={styles.titleContainer}>
          <ThemedText variant="heading3" numberOfLines={2} color="secondary">
            {name}
          </ThemedText>
        </View>

        {/* Status Badge */}
        <View style={styles.badge}>
          <ThemedBadge
            label={config.label}
            variant={config.variant}
            size="sm"
          />
        </View>

        {/* Session Information */}
        <View style={styles.sessionInfo}>
          {status === "occupied" || status === "paused" ? (
            <>
              {/* Duration label */}
              {session?.durationMinutes !== null && session?.durationMinutes !== undefined && session?.durationMinutes > 0 && (
                <ThemedBadge
                  label={session.durationMinutes >= 60 ? `${session.durationMinutes / 60} hr` : `${session.durationMinutes} min`}
                  variant="duration"
                  size="sm"
                />
              )}

              <ThemedText variant="heading1" color="pink">
                {formatDuration(elapsedSeconds)}
              </ThemedText>

              <ThemedText color="secondary" variant="caption">
                Started at {formatTime12Hour(session?.originalStartedAt ?? session?.startedAt ?? null)}
              </ThemedText>

              <ThemedText color="secondary" variant="caption">
                Estimated Cost: ₹{Math.max(0, Math.ceil(estimatedAmount)).toLocaleString("en-IN")}
              </ThemedText>
            </>
          ) : (
            <>
              <ThemedText color="secondary" variant="caption">
                {status === "available"
                  ? "Ready for a new session"
                  : "Currently unavailable"}
              </ThemedText>

              <ThemedText variant="bodySmall">
                {ratePerHour > 0 ? `Rate: ₹${ratePerHour}/hr` : "Rate not configured"}
              </ThemedText>
            </>
          )}
        </View>
      </Pressable>
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 160,
    width: "100%",
    borderWidth: 1,
    borderRadius: 14,
    overflow: "hidden",
  },
  cardContent: {
    flex: 1,
    padding: spacing.md,
    justifyContent: "space-between",
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },

  resourceImageTop: {
    position: "absolute",
    right: -70,
    bottom: -20,

    width: "84%",
    height: "95%",
    zIndex: 0,
  },
  resourceImageBottom: {
    position: "absolute",
    right: -60,
    bottom: -20,

    width: "84%",
    height: "95%",
    zIndex: 0,
  },
  titleContainer: {
    width: "62%",
    zIndex: 1,
  },
  badge: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    zIndex: 2,
  },
  sessionInfo: {
    zIndex: 1,
    alignItems: "flex-start",
    gap: 3,
  },
});
