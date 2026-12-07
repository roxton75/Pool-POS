import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { ThemedText } from "../shared";
import { spacing, useTheme } from "../../theme";
import type { CategoryId, SettingDefinition, SettingMap, SettingValue } from "./types";
import SettingField from "./SettingField";
import ResourceRateCard from "./ResourceRateCard";
import DatabaseInfoCard from "./DatabaseInfoCard";
import { ThemedDivider } from "../shared";

type Resource = { id: string; name: string; rate_per_hour: number };

type Props = {
  category: CategoryId;
  definitions: SettingDefinition[];
  settings: SettingMap;
  resources: Resource[];
  resourceDrafts: Record<string, string>;
  loading: boolean;
  saving: boolean;
  onSettingChange: (key: string, value: SettingValue) => void;
  onResourceDraftChange: (id: string, value: string) => void;
  onSaveResourceRate: (id: string) => void;
};

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <ThemedText variant="heading3">{title}</ThemedText>
      {subtitle && <ThemedText color="secondary" variant="caption">{subtitle}</ThemedText>}
    </View>
  );
}

function SectionDivider() {
  return <ThemedDivider style={styles.sectionDivider} />;
}

export default function SettingsCategoryContent({
  category, definitions, settings, resources, resourceDrafts,
  loading, saving, onSettingChange, onResourceDraftChange, onSaveResourceRate,
}: Props) {
  if (loading) {
    return (
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        <ThemedText color="secondary">Loading settings…</ThemedText>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {category === "resources" ? (
        <>
          <SectionHeader
            title="Table & Console Rates"
            subtitle="Stored in SQLite as whole rupees. Changes apply immediately."
          />
          {resources.map((resource) => (
            <ResourceRateCard
              key={resource.id}
              name={resource.name}
              value={resourceDrafts[resource.id] ?? ""}
              disabled={saving}
              onChange={(value) => onResourceDraftChange(resource.id, value)}
              onSave={() => onSaveResourceRate(resource.id)}
            />
          ))}

          <SectionDivider />

          <SectionHeader
            title="Default Rates for New Resources"
            subtitle="Used when adding new tables or consoles."
          />
          {definitions.map((definition) => (
            <SettingField
              key={definition.key}
              definition={definition}
              value={settings[definition.key] ?? ""}
              disabled={saving}
              onChange={(value) => onSettingChange(definition.key, value)}
            />
          ))}
        </>
      ) : category === "data" ? (
        <DatabaseInfoCard />
      ) : (
        definitions.map((definition) => (
          <SettingField
            key={definition.key}
            definition={definition}
            value={settings[definition.key] ?? ""}
            disabled={saving}
            onChange={(value) => onSettingChange(definition.key, value)}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  sectionHeader: { gap: spacing.xxs, paddingVertical: spacing.xs },
  sectionDivider: { marginVertical: spacing.sm },
});