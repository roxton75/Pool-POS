/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import {
  Check,
  Pencil,
  Phone,
  UserRound,
  CalendarDays,
} from "lucide-react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
} from "react-native-reanimated";

import { ThemedButton, ThemedInput, ThemedText } from "../shared";

import { darkColors, lightColors, spacing, useTheme } from "../../theme";

import type { Customer } from "../../types/customer";

interface CustomerFormData {
  name: string;
  phone: string | null;
  notes: string | null;
}

interface Props {
  mode: "empty" | "create" | "edit";
  customer: Customer | null;
  onSave: (id: string, data: CustomerFormData) => Promise<void>;
  onCreate: (data: CustomerFormData) => Promise<void>;
  onCancel?: () => void;
}

export default function EditingPanel({
  mode,
  customer,
  onSave,
  onCreate,
  onCancel,
}: Props) {
  const { progress } = useTheme();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(customer?.name ?? "");
    setPhone(customer?.phone ?? "");
    setNotes(customer?.notes ?? "");
    setEditing(mode === "create");
    setError(null);
  }, [mode, customer?.id]);

  const dividerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.border, lightColors.border],
    ),
  }));

  const initials = customer?.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const validate = () => {
    if (!name.trim()) {
      setError("Customer name cannot be empty.");
      return false;
    }

    if (phone.length > 0 && phone.length !== 10) {
      setError("Enter a valid 10-digit phone number.");
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    const data: CustomerFormData = {
      name: name.trim(),
      phone: phone.trim() || null,
      notes: notes.trim() || null,
    };

    try {
      setSaving(true);
      setError(null);

      if (mode === "create") {
        await onCreate(data);
      } else if (mode === "edit" && customer) {
        await onSave(customer.id, data);
        setEditing(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save customer.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (mode === "create") {
      setName("");
      setPhone("");
      setNotes("");
      setError(null);
      onCancel?.();
      return;
    }

    setName(customer?.name ?? "");
    setPhone(customer?.phone ?? "");
    setNotes(customer?.notes ?? "");
    setEditing(false);
    setError(null);
  };

  // Empty state
  if (mode === "empty" || (!customer && mode !== "create")) {
    return (
      <View style={styles.empty}>
        <UserRound size={32} color="#929292" />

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

  // Create / Edit form
  const isCreateMode = mode === "create";
  const isFormEditable = isCreateMode || editing;

  return (
    <View style={styles.content}>
      {/* Profile - edit mode only */}
      {!isCreateMode && customer ? (
        <>
          <View style={styles.profile}>
            <View style={styles.avatar}>
              {initials ? (
                <ThemedText variant="heading2" color="accent">
                  {initials}
                </ThemedText>
              ) : (
                <UserRound size={25} color="#929292" />
              )}
            </View>

            <ThemedText variant="heading3" style={styles.profileName}>
              {customer.name}
            </ThemedText>

            <ThemedText variant="caption" color="secondary">
              Customer ID: {customer.id}
            </ThemedText>
          </View>

          <Animated.View style={[styles.divider, dividerStyle]} />
        </>
      ) : (
        <View style={styles.createIntro}>
          <View style={styles.avatar}>
            <UserRound size={27} color="#929292" />
          </View>

          <ThemedText variant="subtitle">New customer profile</ThemedText>

          <ThemedText variant="caption" color="secondary">
            Enter the customer&apos;s information below.
          </ThemedText>
        </View>
      )}

      {/* Personal information */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText variant="subtitle">Personal information</ThemedText>

          {!isCreateMode && !editing && (
            <Pressable
              onPress={() => {
                setError(null);
                setEditing(true);
              }}
              style={styles.editButton}
            >
              <Pencil size={14} color={darkColors.sage} />

              <ThemedText variant="caption" color="accent">
                Edit
              </ThemedText>
            </Pressable>
          )}
        </View>

        <ThemedInput
          label="Customer name"
          inputType="name"
          value={name}
          onChangeText={setName}
          placeholder="Enter customer name"
          editable={isFormEditable && !saving}
        />

        <ThemedInput
          label="Phone number"
          inputType="phone"
          value={phone}
          onChangeText={setPhone}
          placeholder="Enter 10-digit number"
          editable={isFormEditable && !saving}
        />

        <ThemedInput
          label="Notes"
          inputType="textarea"
          value={notes}
          onChangeText={setNotes}
          placeholder="Add customer notes..."
          editable={isFormEditable && !saving}
          multiline
        />

        {error ? (
          <ThemedText variant="caption" color="error">
            {error}
          </ThemedText>
        ) : null}
      </View>

      {/* Additional information - edit mode only */}
      {!isCreateMode && customer ? (
        <>
          <Animated.View style={[styles.divider, dividerStyle]} />

          <View style={styles.section}>
            <ThemedText variant="subtitle">Additional information</ThemedText>

            <View style={styles.infoRow}>
              <Phone size={16} color="#929292" />

              <View style={styles.infoText}>
                <ThemedText variant="caption" color="secondary">
                  Phone
                </ThemedText>

                <ThemedText variant="bodySmall">
                  {customer.phone || "Not provided"}
                </ThemedText>
              </View>
            </View>

            <View style={styles.infoRow}>
              <UserRound size={16} color="#929292" />

              <View style={styles.infoText}>
                <ThemedText variant="caption" color="secondary">
                  Notes
                </ThemedText>

                <ThemedText variant="bodySmall">
                  {customer.notes || "No notes available"}
                </ThemedText>
              </View>
            </View>
          </View>

          <Animated.View style={[styles.divider, dividerStyle]} />

          <View style={styles.infoRow}>
            <CalendarDays size={16} color="#929292" />

            <View style={styles.infoText}>
              <ThemedText variant="caption" color="secondary">
                Customer since
              </ThemedText>

              <ThemedText variant="bodySmall">
                {new Date(customer.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </ThemedText>
            </View>
          </View>
        </>
      ) : null}

      {/* Actions */}
      {isFormEditable && (
        <View style={styles.actions}>
          <ThemedButton
            title="Cancel"
            variant="outline"
            onPress={handleCancel}
            disabled={saving}
            fullWidth
          />

          <ThemedButton
            title={isCreateMode ? "Save Customer" : "Save changes"}
            leftIcon={<Check size={16} />}
            onPress={handleSubmit}
            loading={saving}
            fullWidth
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.md,
  },
  profile: {
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  createIntro: {
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(128,128,128,0.12)",
  },
  profileName: {
    textAlign: "center",
  },
  divider: {
    height: 1,
    width: "100%",
    marginVertical: spacing.xs,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  infoText: {
    flex: 1,
    gap: spacing.xxs,
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  empty: {
    flexGrow: 1,
    minHeight: 260,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  centerText: {
    textAlign: "center",
  },
});
