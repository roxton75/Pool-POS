/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Phone, UserRound } from "lucide-react-native";

import { ThemedInput, ThemedText } from "../shared";
import { spacing } from "../../theme";
import type { Customer } from "../../types/customer";

interface Props {
  mode: "empty" | "create" | "edit";
  customer: Customer | null;
  editing: boolean;
  onCancel?: () => void;

  onSave: (
    id: string,
    data: {
      name: string;
      phone: string | null;
      notes: string | null;
    },
  ) => Promise<void>;

  onCreate: (data: {
    name: string;
    phone: string | null;
    notes: string | null;
  }) => Promise<void>;

  onValuesChange: (values: {
    name: string;
    phone: string;
    notes: string;
  }) => void;
}

export default function EditingPanel({
  mode,
  customer,
  editing,
  onValuesChange,
  onCancel,
}: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setName(customer?.name ?? "");
    setPhone(customer?.phone ?? "");
    setNotes(customer?.notes ?? "");
  }, [customer?.id, mode]);

  const updateValues = (
    nextName: string,
    nextPhone: string,
    nextNotes: string,
  ) => {
    onValuesChange({
      name: nextName,
      phone: nextPhone,
      notes: nextNotes,
    });
  };

  const handleNameChange = (value: string) => {
    setName(value);
    updateValues(value, phone, notes);
  };

  const handlePhoneChange = (value: string) => {
    setPhone(value);
    updateValues(name, value, notes);
  };

  const handleNotesChange = (value: string) => {
    setNotes(value);
    updateValues(name, phone, value);
  };

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  if (mode === "empty") {
    return (
      <View style={styles.empty}>
        <UserRound size={30} color="#929292" />
        <ThemedText variant="subtitle">No customer selected</ThemedText>
        <ThemedText
          variant="bodySmall"
          color="secondary"
          style={styles.centerText}
        >
          Select a customer to view their details.
        </ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.content}>
      {/* Customer information card */}
      {mode === "edit" ? (
        <View style={styles.customerCard}>
          <View style={styles.avatar}>
            <ThemedText variant="subtitle" color="accent">
              {initials || "?"}
            </ThemedText>
          </View>

          <View style={styles.customerInfo}>
            <ThemedText variant="bodyMedium" numberOfLines={1}>
              {customer?.name}
            </ThemedText>

            <View style={styles.phoneRow}>
              <Phone size={13} color="#929292" />
              <ThemedText variant="caption" color="secondary">
                {customer?.phone || "No phone number"}
              </ThemedText>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.createHeader}>
          <View style={styles.avatar}>
            <UserRound size={25} color="#929292" />
          </View>
          <ThemedText variant="subtitle">New customer profile</ThemedText>
          <ThemedText
            variant="caption"
            color="secondary"
            style={styles.centerText}
          >
            Enter the customer&apos;s information below.
          </ThemedText>
        </View>
      )}

      {/* Personal information */}
      <View style={styles.section}>
        {/* <ThemedText variant="subtitle">Personal information</ThemedText> */}

        <ThemedInput
          label="Customer name"
          inputType="name"
          value={name}
          onChangeText={handleNameChange}
          placeholder="Enter customer name"
          editable={mode === "create" || editing}
        />

        <ThemedInput
          label="Phone number"
          inputType="phone"
          value={phone}
          onChangeText={handlePhoneChange}
          placeholder="Enter 10-digit number"
          editable={mode === "create" || editing}
        />

        <ThemedInput
          label="Notes"
          inputType="textarea"
          value={notes}
          onChangeText={handleNotesChange}
          placeholder="Add customer notes..."
          editable={mode === "create" || editing}
        />
      </View>

      {/* Existing customer metadata */}
      {mode === "edit" && customer ? (
        <View style={styles.metadata}>
          <ThemedText variant="caption" color="secondary">
            Customer since:{" "}
            {new Date(customer.createdAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </ThemedText>
          <ThemedText variant="caption" color="secondary">
            ID: {customer.id}
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    paddingBottom: spacing.xs,
  },
  customerCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: 12,
    // backgroundColor: "rgba(128,128,128,0.10)",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(128,128,128,0.15)",
  },
  customerInfo: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  createHeader: {
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  section: {
    gap: spacing.sm,
  },
  metadata: {
    gap: spacing.xs,
  },
  empty: {
    flex: 1,
    minHeight: 300,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  centerText: {
    textAlign: "center",
  },
});
