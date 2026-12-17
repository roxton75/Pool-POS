import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  Alert,
} from "react-native";
import { Search, Users, Trash2, UserPlus, X } from "lucide-react-native";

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
import { useCustomers } from "../../hooks/useCustomers";
import EditingPanel from "../../components/customers/EditingPanel";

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

  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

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

  const handleAddCustomer = () => {
    setSelectedId(null);
    setIsCreating(true);
  };

  const handleCreateCustomer = async (data: {
    name: string;
    phone: string | null;
    notes: string | null;
  }) => {
    const created = await createCustomer(data);

    await refresh();

    setSelectedId(created.id);
    setIsCreating(false);
  };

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
  };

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
                    onPress={() => {
                      setIsCreating(false);
                      setSelectedId(customer.id);
                    }}
                  />
                </View>
              ))
            )}
          </ScrollView>
        </View>

        {/* Right details panel */}
        {isWideScreen ? (
          <RightPanel
            title={isCreating ? "Add Customer" : "Customer details"}
            icon={<Users size={19} color={colors.accent} />}
            width={290}
            scrollable
            footer={
              !isCreating && selectedCustomer ? (
                <ThemedButton
                  title="Delete Customer"
                  variant="danger"
                  leftIcon={<Trash2 size={16} />}
                  onPress={handleDeleteCustomer}
                  fullWidth
                />
              ) : undefined
            }
          >
            <EditingPanel
              mode={isCreating ? "create" : selectedCustomer ? "edit" : "empty"}
              customer={selectedCustomer}
              onSave={handleSave}
              onCreate={handleCreateCustomer}
              onCancel={() => setIsCreating(false)}
            />
          </RightPanel>
        ) : isCreating || selectedCustomer ? (
          <RightPanel
            title={isCreating ? "Add Customer" : "Customer details"}
            icon={<Users size={19} color={colors.accent} />}
            width="100%"
            scrollable
            footer={
              !isCreating && selectedCustomer ? (
                <ThemedButton
                  title="Delete Customer"
                  variant="danger"
                  leftIcon={<Trash2 size={16} />}
                  onPress={handleDeleteCustomer}
                  fullWidth
                />
              ) : undefined
            }
          >
            <EditingPanel
              mode={isCreating ? "create" : "edit"}
              customer={selectedCustomer}
              onSave={handleSave}
              onCreate={handleCreateCustomer}
              onCancel={() => setIsCreating(false)}
            />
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
  },
  heading: {
    gap: spacing.xs,
    flex: 1,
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
    width: "49.5%",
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
});
