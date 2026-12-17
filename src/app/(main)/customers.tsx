import { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import {
  Search,
  Users,
  Trash2,
  UserPlus,
  X,
  Pencil,
  Check,
} from "lucide-react-native";

import { RightPanel } from "../../components/layout";
import { useTheme, spacing } from "../../theme";

import {
  ThemedCard,
  ThemedInput,
  ThemedText,
  ThemedButton,
} from "../../components/shared";

import CustomerListItem from "../../components/customers/CustomerListItem";
import { CustomerListSkeleton } from "../../components/customers/CustomerSkeleton";
import EditingPanel from "../../components/customers/EditingPanel";

import { useCustomers } from "../../hooks/useCustomers";

export default function CustomersScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();

  const {
    customers,
    loading,
    error,
    refresh,
    createCustomer,
    updateCustomer,
    deleteCustomer,
  } = useCustomers();

  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [formValues, setFormValues] = useState({
    name: "",
    phone: "",
    notes: "",
  });

  const isWideScreen = width >= 1000;

  const selectedCustomer =
    customers.find((customer) => customer.id === selectedId) ?? null;

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(query) ||
        (customer.phone ?? "").includes(query),
    );
  }, [customers, search]);

  // Add customer
  const handleAddCustomer = () => {
    setSelectedId(null);
    setIsEditing(false);
    setIsCreating(true);

    setFormValues({
      name: "",
      phone: "",
      notes: "",
    });
  };

  // Select existing customer
  const handleSelectCustomer = (customer: (typeof customers)[number]) => {
    setIsCreating(false);
    setIsEditing(false);
    setSelectedId(customer.id);

    setFormValues({
      name: customer.name,
      phone: customer.phone ?? "",
      notes: customer.notes ?? "",
    });
  };

  // Create customer
  const handleCreateCustomer = async (data: {
    name: string;
    phone: string | null;
    notes: string | null;
  }) => {
    const created = await createCustomer(data);

    await refresh();

    setSelectedId(created.id);
    setIsCreating(false);
    setIsEditing(false);

    setFormValues({
      name: created.name,
      phone: created.phone ?? "",
      notes: created.notes ?? "",
    });
  };

  // Update customer
  const handleSave = async (
    id: string,
    data: {
      name: string;
      phone: string | null;
      notes: string | null;
    },
  ) => {
    await updateCustomer(id, data);
    await refresh();
    setIsEditing(false);
  };

  // Cancel create/edit
  const handleCancel = () => {
    if (isCreating) {
      setIsCreating(false);
      setFormValues({
        name: "",
        phone: "",
        notes: "",
      });
      return;
    }

    if (isEditing && selectedCustomer) {
      setFormValues({
        name: selectedCustomer.name,
        phone: selectedCustomer.phone ?? "",
        notes: selectedCustomer.notes ?? "",
      });

      setIsEditing(false);
      return;
    }
  };

  // Save current form
  const handleSubmit = async () => {
    const data = {
      name: formValues.name.trim(),
      phone: formValues.phone.trim() || null,
      notes: formValues.notes.trim() || null,
    };

    if (!data.name) {
      Alert.alert("Missing information", "Customer name is required.");
      return;
    }

    if (data.phone && data.phone.length !== 10) {
      Alert.alert("Invalid phone number", "Enter a valid 10-digit number.");
      return;
    }

    try {
      if (isCreating) {
        await handleCreateCustomer(data);
        return;
      }

      if (selectedCustomer && isEditing) {
        await handleSave(selectedCustomer.id, data);
      }
    } catch (err) {
      Alert.alert(
        "Unable to save customer",
        err instanceof Error ? err.message : "Something went wrong.",
      );
    }
  };

  // Delete customer
  const handleDeleteCustomer = () => {
    if (!selectedCustomer) return;

    Alert.alert(
      "Delete Customer",
      `Are you sure you want to delete ${selectedCustomer.name}? This action cannot be undone.`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteCustomer(selectedCustomer.id);
              await refresh();

              setSelectedId(null);
              setIsCreating(false);
              setIsEditing(false);
            } catch (err) {
              Alert.alert(
                "Unable to delete customer",
                err instanceof Error ? err.message : "Something went wrong.",
              );
            }
          },
        },
      ],
    );
  };

  // Shared panel footer
  const renderPanelFooter = () => {
    if (isCreating || isEditing) {
      return (
        <View style={styles.footerActions}>
          <ThemedButton
            title="Cancel"
            variant="ghost"
            size="md"
            onPress={handleCancel}
            fullWidth
          />

          <ThemedButton
            title={isCreating ? "Save Customer" : "Save Changes"}
            leftIcon={<Check size={15} />}
            size="md"
            onPress={() => void handleSubmit()}
            disabled={!formValues.name.trim()}
            fullWidth
          />
        </View>
      );
    }

    if (selectedCustomer) {
      return (
        <View style={styles.footerActions}>
          <ThemedButton
            title="Edit Customer"
            leftIcon={<Pencil size={15} />}
            size="md"
            onPress={() => setIsEditing(true)}
            fullWidth
          />
          <ThemedButton
            title="Delete Customer"
            variant="danger"
            leftIcon={<Trash2 size={15} />}
            size="md"
            onPress={handleDeleteCustomer}
            fullWidth
          />
        </View>
      );
    }

    return undefined;
  };

  // Shared panel content
  const renderPanelContent = () => (
    <EditingPanel
      mode={isCreating ? "create" : selectedCustomer ? "edit" : "empty"}
      customer={selectedCustomer}
      editing={isEditing}
      onSave={handleSave}
      onCreate={handleCreateCustomer}
      onValuesChange={setFormValues}
    />
  );

  return (
    <View style={styles.screen}>
      <View style={[styles.layout, !isWideScreen && styles.mobileLayout]}>
        {/* Left workspace */}
        <View style={styles.listColumn}>
          {/* Page heading */}
          <View style={styles.pageHeader}>
            <View style={styles.heading}>
              <ThemedText variant="heading1">Customers</ThemedText>

              <ThemedText variant="bodySmall" color="secondary">
                Manage your club&apos;s customer information.
              </ThemedText>
            </View>

            <ThemedButton
              variant="secondary"
              title="Add Customer"
              leftIcon={<UserPlus size={17} />}
              onPress={handleAddCustomer}
            />
          </View>

          {/* Customer list heading */}
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitle}>
              <ThemedText variant="heading2">All customers</ThemedText>

              <ThemedText variant="caption" color="secondary">
                {filteredCustomers.length} customers
              </ThemedText>
            </View>
          </View>

          {/* Search */}
          <ThemedInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name or phone..."
            leftElement={<Search size={18} color="#929292" />}
            rightElement={
              search.length > 0 ? (
                <Pressable onPress={() => setSearch("")} hitSlop={8}>
                  <X size={17} color="#929292" />
                </Pressable>
              ) : undefined
            }
          />

          {/* Customer grid */}
          <ScrollView
            style={styles.listScroll}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {loading ? (
              <CustomerListSkeleton />
            ) : error ? (
              <ThemedCard
                padding="lg"
                style={[styles.emptyState, styles.fullWidth]}
              >
                <ThemedText variant="bodySmall" color="error">
                  {error}
                </ThemedText>
              </ThemedCard>
            ) : filteredCustomers.length === 0 ? (
              <ThemedCard
                padding="lg"
                style={[styles.emptyState, styles.fullWidth]}
              >
                <Users size={28} color="#929292" />

                <ThemedText variant="subtitle">
                  {search ? "No customers found" : "No customers yet"}
                </ThemedText>

                <ThemedText
                  variant="bodySmall"
                  color="secondary"
                  style={styles.centerText}
                >
                  {search
                    ? "Try another name or phone number."
                    : "Customers will appear here when they are added."}
                </ThemedText>
              </ThemedCard>
            ) : (
              filteredCustomers.map((customer) => (
                <View key={customer.id} style={styles.gridItem}>
                  <CustomerListItem
                    customer={customer}
                    selected={selectedId === customer.id}
                    onPress={() => handleSelectCustomer(customer)}
                  />
                </View>
              ))
            )}
          </ScrollView>
        </View>

        {/* Desktop right panel */}
        {isWideScreen ? (
          <RightPanel
            title={isCreating ? "Add Customer" : "Customer details"}
            icon={<Users size={19} color={colors.accent} />}
            width={290}
            scrollable
            footer={renderPanelFooter()}
          >
            {renderPanelContent()}
          </RightPanel>
        ) : isCreating || selectedCustomer ? (
          /* Mobile right panel */
          <RightPanel
            title={isCreating ? "Add Customer" : "Customer details"}
            icon={<Users size={19} color={colors.accent} />}
            width="100%"
            scrollable
            footer={renderPanelFooter()}
          >
            {renderPanelContent()}
          </RightPanel>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    minWidth: 0,
  },
  layout: {
    flex: 1,
    flexDirection: "row",
    alignItems: "stretch",
    gap: spacing.md,
    minHeight: 0,
  },
  mobileLayout: {
    flexDirection: "column",
  },
  listColumn: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    padding: spacing.md,
    gap: spacing.md,
  },
  pageHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  heading: {
    gap: spacing.xs,
    flex: 1,
    minWidth: 0,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    gap: spacing.xxs,
  },
  listScroll: {
    flex: 1,
    minHeight: 0,
  },
  listContent: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  gridItem: {
    width: "32.5%",
    flexGrow: 0,
    flexShrink: 0,
    minWidth: 0,
  },
  fullWidth: {
    width: "100%",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    minHeight: 220,
  },
  centerText: {
    textAlign: "center",
  },
  footerActions: {
    flexDirection: "column",
    gap: spacing.sm,
    width: "100%",
  },
});
