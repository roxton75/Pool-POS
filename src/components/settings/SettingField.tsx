import { StyleSheet, View } from "react-native";
import {
  //ThemedCard,
  ThemedInput,
  ThemedSelect,
  ThemedSwitch,
  ThemedText,
} from "../shared";
import { spacing } from "../../theme";
import type { SettingDefinition, SettingValue } from "./types";

type Props = {
  definition: SettingDefinition;
  value: SettingValue;
  onChange: (value: SettingValue) => void;
  disabled: boolean;
};

export default function SettingField({
  definition,
  value,
  onChange,
  disabled,
}: Props) {
  const stringValue = String(value ?? "");

  return (
    <View style={styles.wrapper}>
      {definition.type === "switch" ? (
        <View style={styles.row}>
          <View style={styles.flex}>
            <ThemedText variant="subtitle">{definition.label}</ThemedText>

            {!!definition.help && (
              <ThemedText color="secondary" variant="caption">
                {definition.help}
              </ThemedText>
            )}
          </View>

          <ThemedSwitch
            value={Boolean(value)}
            onValueChange={(nextValue) => onChange(nextValue)}
            disabled={disabled}
          />
        </View>
      ) : definition.type === "select" ? (
        <ThemedSelect
          label={definition.label}
          value={stringValue}
          options={definition.options ?? []}
          onChange={(nextValue) => onChange(nextValue)}
          disabled={disabled}
        />
      ) : (
        <ThemedInput
          label={definition.label}
          inputType={definition.type === "textarea" ? "textarea" : "text"}
          value={stringValue}
          placeholder={definition.placeholder}
          helperText={definition.help}
          editable={!disabled}
          keyboardType={definition.type === "number" ? "numeric" : "default"}
          onChangeText={(text) => {
            if (definition.type === "number") {
              const clean = text.replace(/[^0-9]/g, "");

              if (!clean) {
                onChange("");
                return;
              }

              const number = Number(clean);

              if (definition.max !== undefined && number > definition.max) {
                return;
              }

              onChange(number);
            } else {
              onChange(text);
            }
          }}
          rightElement={
            definition.suffix ? (
              <ThemedText color="secondary" variant="caption">
                {definition.suffix}
              </ThemedText>
            ) : undefined
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  flex: {
    flex: 1,
    gap: spacing.xs,
  },
});
