import { Search } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { ThemedInput, ThemedText } from "../shared";
import { spacing } from "../../theme";

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
};

export default function BookingHistoryHeader({
  search,
  onSearchChange,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <ThemedText variant="heading1">Booking History</ThemedText>
        <ThemedText variant="bodySmall" color="secondary">
          View and search your previous customer sessions.
        </ThemedText>
      </View>

      <View style={styles.search}>
        <ThemedInput
          inputType="text"
          value={search}
          onChangeText={onSearchChange}
          placeholder="Search bookings..."
          leftElement={<Search size={18} color="#888888" />}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.lg,
  },
  heading: {
    flex: 1,
    gap: spacing.xs,
  },
  search: {
    width: 300,
    maxWidth: "45%",
  },
});
