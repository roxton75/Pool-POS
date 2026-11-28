import { cloneElement, type ReactElement } from "react";
import { CircleDot, Pause, Play, Layers } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { ThemedCard, ThemedText } from "../shared";
import AnimatedCounter from "../shared/AnimatedCounter";
import Reanimated, {
  interpolateColor,
  useAnimatedStyle,
} from "react-native-reanimated";

import { darkColors, lightColors, spacing, useTheme } from "../../theme";

type Props = {
  available: number;
  running: number;
  paused: number;
  total: number;
  ready: boolean;
};

export default function BookingStats({
  available,
  running,
  paused,
  total,
  ready,
}: Props) {
  return (
    <View style={styles.grid}>
      <StatCard
        label="Available"
        value={available}
        description="Ready to use"
        icon={<CircleDot size={19} />}
        tone="success"
        ready={ready}
      />

      <StatCard
        label="Running"
        value={running}
        description="Currently occupied"
        icon={<Play size={19} />}
        tone="warning"
        ready={ready}
      />

      <StatCard
        label="Paused"
        value={paused}
        description="Temporarily on hold"
        icon={<Pause size={19} />}
        tone="info"
        ready={ready}
      />

      <StatCard
        label="Total Resources"
        value={total}
        description="Club inventory"
        icon={<Layers size={19} />}
        tone="neutral"
        ready={ready}
      />
    </View>
  );
}

function StatCard({
  label,
  value,
  description,
  icon,
  tone,
  ready,
}: {
  label: string;
  value: number;
  description: string;
  icon: ReactElement<{ color?: string; size?: number }>;
  tone: "success" | "warning" | "info" | "neutral";
  ready: boolean;
}) {
  const { colors, progress } = useTheme();

  const iconBoxAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.surfaceSecondary, lightColors.surfaceSecondary],
    ),
  }));
  const toneColors = {
    success: colors.accent,
    warning: colors.accentSecondary,
    info: colors.sage,
    neutral: colors.gold,
  };

  const accent = toneColors[tone];

  return (
    <ThemedCard padding="md" style={styles.card}>
      <View style={styles.top}>
        <View style={styles.labelGroup}>
          <ThemedText variant="label" color="secondary">
            {label}
          </ThemedText>
          <AnimatedCounter value={value} ready={ready} variant="display" />
        </View>

        <Reanimated.View style={[styles.icon, iconBoxAnimatedStyle]}>
          {cloneElement(icon, {
            color: accent,
            size: 19,
          })}
        </Reanimated.View>
      </View>

      <ThemedText variant="caption" color="secondary">
        {description}
      </ThemedText>
    </ThemedCard>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  card: {
    flex: 1,
    minWidth: 145,
    height: 105,
    justifyContent: "space-between",
    gap: spacing.xxs,
    overflow: "hidden",
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.xxs,
  },
  labelGroup: {
    flex: 1,
    gap: 0,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    //borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  accentLine: {
    height: 3,
    width: 32,
    borderRadius: 10,
    marginTop: spacing.xxs,
  },
});
