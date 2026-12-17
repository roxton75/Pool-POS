import type { ReactNode } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
  type TextStyle,
} from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
} from "react-native-reanimated";

import { ThemedCard, ThemedText } from "../shared";
import { darkColors, lightColors, spacing, useTheme } from "../../theme";

type HeaderAlignment = "left" | "center" | "right";

interface RightPanelProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  headerAction?: ReactNode;

  headerAlignment?: HeaderAlignment;

  children: ReactNode;
  footer?: ReactNode;

  width?: number | `${number}%`;
  style?: StyleProp<ViewStyle>;

  scrollable?: boolean;
  showsVerticalScrollIndicator?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;

  padding?: number;
}

export default function RightPanel({
  title,
  subtitle,
  icon,
  headerAction,
  headerAlignment = "center",
  children,
  footer,
  width = 330,
  style,
  scrollable = true,
  showsVerticalScrollIndicator = false,
  contentContainerStyle,
  padding = 8,
}: RightPanelProps) {
  const { progress } = useTheme();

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

  const alignment: Record<
    HeaderAlignment,
    "flex-start" | "center" | "flex-end"
  > = {
    left: "flex-start",
    center: "center",
    right: "flex-end",
  };

  const textAlignment: Record<HeaderAlignment, TextStyle["textAlign"]> = {
    left: "left",
    center: "center",
    right: "right",
  };

  return (
    <View style={[styles.container, { width }, style]}>
      <Animated.View style={[styles.panel, panelStyle]}>
        <ThemedCard padding="md" radius="xl" shadow="none" style={styles.panel}>
          {/* Header */}
          <View style={styles.header}>
            <View
              style={[
                styles.headerContent,
                {
                  justifyContent: alignment[headerAlignment],
                  paddingRight: headerAction ? 36 : 0,
                },
              ]}
            >
              {icon ? <View style={styles.icon}>{icon}</View> : null}

              <View style={styles.headerText}>
                <ThemedText
                  variant="heading3"
                  numberOfLines={1}
                  style={{ textAlign: textAlignment[headerAlignment] }}
                >
                  {title}
                </ThemedText>

                {subtitle ? (
                  <ThemedText
                    variant="caption"
                    color="secondary"
                    style={{ textAlign: textAlignment[headerAlignment] }}
                  >
                    {subtitle}
                  </ThemedText>
                ) : null}
              </View>
            </View>

            {headerAction ? (
              <View style={styles.headerAction}>{headerAction}</View>
            ) : null}
          </View>

          <Animated.View style={[styles.divider, dividerStyle]} />

          {/* Content */}
          {scrollable ? (
            <ScrollView
              style={styles.content}
              contentContainerStyle={[
                styles.contentContainer,
                { padding, flexGrow: 1 },
                contentContainerStyle,
              ]}
              showsVerticalScrollIndicator={showsVerticalScrollIndicator}
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
          ) : (
            <View
              style={[
                styles.content,
                styles.contentContainer,
                { padding, flexGrow: 1 },
                contentContainerStyle,
              ]}
            >
              {children}
            </View>
          )}

          {/* Optional footer */}
          {footer ? (
            <>
              <Animated.View style={[styles.divider, dividerStyle]} />
              <View style={styles.footer}>{footer}</View>
            </>
          ) : null}
        </ThemedCard>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexShrink: 0,
    minHeight: 0,
  },
  panel: {
    flex: 1,
    minHeight: 0,
    overflow: "hidden",
  },
  header: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    position: "relative",
  },
  headerContent: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  icon: {
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flexShrink: 1,
    gap: spacing.xxs,
  },
  headerAction: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: "center",
    zIndex: 1,
  },
  divider: {
    height: 1,
    marginVertical: spacing.sm,
  },
  content: {
    flex: 1,
    minHeight: 0,
  },
  contentContainer: {
    gap: spacing.md,
  },
  footer: {
    paddingTop: spacing.xs,
  },
});
