// import type { ReactElement } from "react";
// import { cloneElement } from "react";
// import { StyleSheet, View } from "react-native";
// import Reanimated, {
//   interpolateColor,
//   useAnimatedStyle,
// } from "react-native-reanimated";

// import { ThemedCard, ThemedText } from "../shared";
// import AnimatedCounter from "../shared/AnimatedCounter";

// import { darkColors, lightColors, spacing, useTheme } from "../../theme";

// interface KpiCardProps {
//   title: string;
//   value: string;
//   description: string;
//   icon: ReactElement<{ color?: string; size?: number }>;
//   ready: boolean;
// }

// export default function KpiCard({
//   title,
//   value,
//   description,
//   icon,
//   ready,
// }: KpiCardProps) {
//   const { progress, mode } = useTheme();

//   const iconBoxAnimatedStyle = useAnimatedStyle(() => ({
//     backgroundColor: interpolateColor(
//       progress.value,
//       [0, 1],
//       [darkColors.surfaceSecondary, lightColors.surfaceSecondary],
//     ),
//   }));

//   const iconColors =
//     mode === "dark"
//       ? [
//           darkColors.accent,
//           darkColors.accentSecondary,
//           darkColors.sage,
//           darkColors.gold,
//         ]
//       : [
//           lightColors.accent,
//           lightColors.accentSecondary,
//           lightColors.sage,
//           lightColors.gold,
//         ];

//   const iconColor =
//     iconColors[
//       [
//         "Today's Revenue",
//         "Sessions",
//         "Active Sessions",
//         "Available Resources",
//       ].indexOf(title)
//     ] ?? (mode === "dark" ? darkColors.sage : lightColors.sage);

//   return (
//     <ThemedCard variant="default" padding="md" radius="lg" style={styles.card}>
//       <View style={styles.top}>
//         <ThemedText variant="label" color="secondary">
//           {title}
//         </ThemedText>

//         <Reanimated.View style={[styles.iconBox, iconBoxAnimatedStyle]}>
//           {cloneElement(icon, {
//             color: iconColor,
//             size: 19,
//           })}
//         </Reanimated.View>
//       </View>

//       <AnimatedCounter value={value} ready={ready} variant="display" />

//       <ThemedText variant="caption" color="muted">
//         {description}
//       </ThemedText>
//     </ThemedCard>
//   );
// }

// const styles = StyleSheet.create({
//   card: {
//     flex: 1,
//     height: 120,
//   },
//   top: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     gap: spacing.xxs,
//   },
//   iconBox: {
//     width: 34,
//     height: 34,
//     borderRadius: 10,
//     justifyContent: "center",
//     alignItems: "center",
//   },
// });

import type { ReactElement } from "react";
import { cloneElement } from "react";
import { StyleSheet, View } from "react-native";
import Reanimated, {
  interpolateColor,
  useAnimatedStyle,
} from "react-native-reanimated";

import { ThemedCard, ThemedText } from "../shared";
import AnimatedCounter from "../shared/AnimatedCounter";

import { darkColors, lightColors, spacing, useTheme } from "../../theme";

interface KpiCardProps {
  title: string;
  value: string;
  description: string;
  icon: ReactElement<{ color?: string; size?: number }>;
  ready: boolean;
}

export default function KpiCard({
  title,
  value,
  description,
  icon,
  ready,
}: KpiCardProps) {
  const { progress, mode } = useTheme();

  const iconBoxAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.surfaceSecondary, lightColors.surfaceSecondary],
    ),
  }));

  const iconColors =
    mode === "dark"
      ? [
          darkColors.accent,
          darkColors.accentSecondary,
          darkColors.sage,
          darkColors.gold,
        ]
      : [
          lightColors.accent,
          lightColors.accentSecondary,
          lightColors.sage,
          lightColors.gold,
        ];

  const iconColor =
    iconColors[
      [
        "Today's Revenue",
        "Sessions",
        "Active Sessions",
        "Available Resources",
      ].indexOf(title)
    ] ?? (mode === "dark" ? darkColors.sage : lightColors.sage);

  return (
    <ThemedCard variant="default" padding="md" radius="lg" style={styles.card}>
      <View style={styles.top}>
        <ThemedText variant="label" color="secondary">
          {title}
        </ThemedText>

        <Reanimated.View style={[styles.iconBox, iconBoxAnimatedStyle]}>
          {cloneElement(icon, {
            color: iconColor,
            size: 19,
          })}
        </Reanimated.View>
      </View>

      <AnimatedCounter value={value} ready={ready} variant="display" />

      <ThemedText variant="caption" color="muted">
        {description}
      </ThemedText>
    </ThemedCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    height: 120,
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.xxs,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
});
