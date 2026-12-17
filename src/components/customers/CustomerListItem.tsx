import { Pressable, StyleSheet, View } from "react-native";
import { Phone, UserRound } from "lucide-react-native";

import { ThemedCard, ThemedText } from "../shared";
import { spacing } from "../../theme";
import type { Customer } from "../../types/customer";

interface Props {
  customer: Customer;
  selected: boolean;
  onPress: () => void;
}

export default function CustomerListItem({
  customer,
  selected,
  onPress,
}: Props) {
  const initials = customer.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
    >
      <ThemedCard
        padding="md"
        radius="lg"
        variant={selected ? "secondary" : "default"}
        style={[styles.card, selected && styles.selectedCard]}
      >
        <View style={styles.avatar}>
          {initials ? (
            <ThemedText variant="subtitle" color="accent">
              {initials}
            </ThemedText>
          ) : (
            <UserRound size={19} color="#929292" />
          )}
        </View>

        <View style={styles.details}>
          <ThemedText variant="bodyMedium" numberOfLines={1}>
            {customer.name}
          </ThemedText>

          <View style={styles.phoneRow}>
            <Phone size={13} color="#929292" />

            <ThemedText variant="caption" color="secondary">
              {customer.phone || "No phone number"}
            </ThemedText>
          </View>
        </View>
      </ThemedCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    width: "100%",
  },
  pressed: {
    opacity: 0.85,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: 76,
  },
  selectedCard: {
    borderWidth: 1.5,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(128,128,128,0.12)",
  },
  details: {
    flex: 1,
    gap: spacing.xs,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
});
