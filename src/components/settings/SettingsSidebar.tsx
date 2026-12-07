import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { ThemedButton, ThemedCard, ThemedDivider, ThemedText } from "../shared";
import { spacing, useTheme } from "../../theme";
import type { CategoryId, SettingsCategory } from "./types";

type Props = {
  categories: SettingsCategory[];
  selectedId: CategoryId;
  onSelect: (id: CategoryId) => void;
};

export default function SettingsSidebar({
  categories,
  selectedId,
  onSelect,
}: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.sidebar}>
      <View style={styles.header}>
        <ThemedText variant="subtitle">Settings</ThemedText>
        <ThemedText color="secondary" variant="caption">
          {categories.length} categories
        </ThemedText>
      </View>
      <ThemedDivider style={styles.divider} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {categories.map((item) => {
          const isActive = item.id === selectedId;
          return (
            <View key={item.id} style={styles.categoryWrapper}>
              <ThemedButton
                title={item.label}
                variant={isActive ? "secondary" : "ghost"}
                size="md"
                leftIcon={item.icon}
                onPress={() => onSelect(item.id)}
                style={[
                  styles.categoryButton,
                  isActive && styles.categoryButtonActive,
                ]}
              />
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: { width: 220, flexShrink: 0 },
  header: { padding: spacing.md, gap: spacing.xxs, borderBottomWidth: 0 },
  divider: { marginBottom: spacing.xs },
  list: { gap: spacing.xxs, paddingHorizontal: spacing.xs },
  categoryWrapper: {
    borderLeftWidth: 3,
    borderLeftColor: "transparent",
    borderRadius: spacing.sm,
  },
  categoryButton: {
    marginHorizontal: spacing.xs,
    marginVertical: spacing.xxs,
    justifyContent: "flex-start",
  },
  categoryButtonActive: {
    backgroundColor: "rgba(0,0,0,0.03)",
  },
});
