/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
// /* eslint-disable react-hooks/exhaustive-deps */
// /* eslint-disable react/no-unescaped-entities */

// import { useMemo, useState } from "react";
// import { Alert, ScrollView, View, StyleSheet } from "react-native";
// import { useRouter } from "expo-router";

// import {
//   Play,
//   Users,
//   IndianRupee,
//   ClipboardList,
//   Activity,
//   CircleDot,
//   ChevronRight,
// } from "lucide-react-native";

// import { RightPanel } from "../../components/layout";
// import { ThemedButton, ThemedText } from "../../components/shared";

// import ResourceCard, {
//   type ResourceCardProps,
// } from "../../components/dashboard/ResourceCard";
// import DashboardResourceSkeleton from "../../components/dashboard/DashboardResourceSkeleton";
// import KpiCard from "../../components/dashboard/KpiCard";

// import TodaysBookingsTable, {
//   type BookingRow,
// } from "../../components/dashboard/TodaysBookingsTable";

// import StartSessionModal from "../../components/bookings/StartSessionModal";

// import type { BookingResource } from "../../components/bookings/types";
// import type { Resource } from "../../types";

// import { useResources } from "../../hooks";
// import { useLiveActiveSessions } from "../../hooks/useLiveBookings";

// import { useDatabase } from "../../database";
// import { sessionService } from "../../services/session.service";

// import { spacing } from "../../theme";

// const resourceImages: Record<Resource["id"], ResourceCardProps["image"]> = {
//   res_pool_01: require("../../../assets/resources/pool.avif"),
//   res_mini_snooker_01: require("../../../assets/resources/snooker.avif"),
//   res_big_snooker_01: require("../../../assets/resources/snooker.avif"),
//   res_big_snooker_02: require("../../../assets/resources/snooker.avif"),
//   res_ps5_01: require("../../../assets/resources/ps5-dualshocks.avif"),
// };

// const resourcePresentation: Record<
//   Resource["id"],
//   {
//     status: ResourceCardProps["status"];
//     startedAt?: string;
//     elapsedMinutes?: number;
//     variant: ResourceCardProps["variant"];
//   }
// > = {
//   res_big_snooker_01: {
//     status: "paused",
//     startedAt: "05:10 PM",
//     elapsedMinutes: 45,
//     variant: "large",
//   },
//   res_big_snooker_02: {
//     status: "available",
//     variant: "large",
//   },
//   res_mini_snooker_01: {
//     status: "available",
//     variant: "compact",
//   },
//   res_pool_01: {
//     status: "occupied",
//     startedAt: "04:32 PM",
//     elapsedMinutes: 84,
//     variant: "compact",
//   },
//   res_ps5_01: {
//     status: "available",
//     variant: "compact",
//   },
// };

// const kpis = [
//   {
//     title: "Today's Revenue",
//     value: "₹2,450",
//     description: "Total collection today",
//     icon: IndianRupee,
//   },
//   {
//     title: "Sessions",
//     value: "12",
//     description: "Sessions handled",
//     icon: ClipboardList,
//   },
//   {
//     title: "Active Sessions",
//     value: "1",
//     description: "Currently running",
//     icon: Activity,
//   },
// ];

// const bookings: BookingRow[] = [
//   {
//     id: "QZ-001",
//     resource: "American Pool",
//     customer: "Rahul Sharma",
//     startTime: "04:32 PM",
//     endTime: "05:56 PM",
//     amount: "₹350",
//     status: "Active",
//     variant: "active",
//   },
//   {
//     id: "QZ-002",
//     resource: "Big Snooker 01",
//     customer: "Amit Patil",
//     startTime: "05:10 PM",
//     endTime: "--:--",
//     amount: "₹263",
//     status: "Paused",
//     variant: "info",
//   },
//   {
//     id: "QZ-003",
//     resource: "Mini Snooker",
//     customer: "Sneha Deshmukh",
//     startTime: "03:15 PM",
//     endTime: "05:15 PM",
//     amount: "₹500",
//     status: "Completed",
//     variant: "success",
//   },
//   {
//     id: "QZ-004",
//     resource: "PS5 Console",
//     customer: "Karan More",
//     startTime: "02:40 PM",
//     endTime: "04:40 PM",
//     amount: "₹300",
//     status: "Completed",
//     variant: "success",
//   },
// ];

// export default function DashboardScreen() {
//   const router = useRouter();

//   const db = useDatabase();

//   const { resources, loading, error } = useResources();

//   const activeSessionsQuery = useLiveActiveSessions();
//   const activeSessions = activeSessionsQuery.data ?? [];

//   // Start session modal state
//   const [startModalVisible, setStartModalVisible] = useState(false);
//   const [selectedResourceId, setSelectedResourceId] = useState("");

//   const [customerName, setCustomerName] = useState("");
//   const [customerPhone, setCustomerPhone] = useState("");
//   const [notes, setNotes] = useState("");

//   const [saving, setSaving] = useState(false);

//   const [selectedResource, setSelectedResource] = useState<Resource | null>(
//     null,
//   );

//   // Resource IDs currently occupied by active or paused sessions.
//   const occupiedResourceIds = useMemo(
//     () => new Set(activeSessions.map((session) => session.resourceId)),
//     [activeSessions],
//   );

//   // Convert existing Resource objects into the shared modal's type.
//   const availableBookingResources = useMemo<BookingResource[]>(
//     () =>
//       resources
//         .filter(
//           (resource) =>
//             resource.isActive &&
//             !resource.isMaintenance &&
//             !occupiedResourceIds.has(resource.id),
//         )
//         .map((resource) => ({
//           id: resource.id,
//           name: resource.name,
//           type: resource.type,
//           ratePerHour: resource.ratePerHour,
//           isActive: resource.isActive,
//           isMaintenance: resource.isMaintenance,
//         })),
//     [resources, occupiedResourceIds],
//   );

//   const availableResourceCount = availableBookingResources.length;

//   // Open shared session modal.
//   const openStartSession = () => {
//     if (availableBookingResources.length === 0) {
//       Alert.alert(
//         "No resources available",
//         "All resources are currently occupied or unavailable.",
//       );
//       return;
//     }

//     setSelectedResourceId(availableBookingResources[0].id);

//     setCustomerName("");
//     setCustomerPhone("");
//     setNotes("");

//     setStartModalVisible(true);
//   };

//   // Start session using the existing session service.
//   const handleStartSession = async () => {
//     if (!selectedResourceId) {
//       Alert.alert("Select a resource", "Please choose an available resource.");
//       return;
//     }

//     setSaving(true);

//     try {
//       await sessionService.start(db, {
//         resourceId: selectedResourceId,
//         customerName: customerName.trim() || null,
//         customerPhone: customerPhone.trim() || null,
//         notes: notes.trim() || null,
//       });

//       setStartModalVisible(false);
//       setSelectedResource(null);
//     } catch (err) {
//       Alert.alert(
//         "Could not start session",
//         err instanceof Error ? err.message : "Please try again.",
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleResourcePress = (resource: Resource) => {
//     setSelectedResource(resource);
//   };

//   // Dashboard resource cards.
//   const resourceCards: ResourceCardProps[] = resources
//     .filter((resource) => resource.isActive)
//     .map((resource) => {
//       const presentation = resourcePresentation[resource.id];

//       return {
//         id: resource.id,
//         name: resource.name,
//         image:
//           resourceImages[resource.id] ??
//           require("../../../assets/resources/snooker.avif"),
//         ratePerHour: resource.ratePerHour,
//         status: resource.isMaintenance
//           ? "available"
//           : (presentation?.status ?? "available"),
//         startedAt: presentation?.startedAt,
//         elapsedMinutes: presentation?.elapsedMinutes,
//         variant: presentation?.variant ?? "compact",
//       };
//     });

//   const largeResources = resourceCards.filter(
//     (resource) => resource.variant === "large",
//   );

//   const compactResources = resourceCards.filter(
//     (resource) => resource.variant === "compact",
//   );

//   return (
//     <View style={styles.container}>
//       <ScrollView
//         style={styles.workspace}
//         contentContainerStyle={styles.workspaceContent}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* Header */}
//         <View style={styles.header}>
//           <View style={styles.heading}>
//             <ThemedText variant="heading1">Dashboard</ThemedText>

//             <ThemedText variant="bodySmall" color="secondary">
//               Overview of your club's activity and operations.
//             </ThemedText>
//           </View>

//           <View style={styles.actions}>
//             <ThemedButton
//               title="Start Session"
//               variant="primary"
//               size="md"
//               leftIcon={<Play size={16} />}
//               onPress={openStartSession}
//               disabled={loading || activeSessionsQuery.data === undefined}
//             />

//             <ThemedButton
//               title="Add to Waitlist"
//               variant="secondary"
//               size="md"
//               leftIcon={<Users size={16} />}
//               onPress={() => router.push("/(main)/waitlist")}
//             />
//           </View>
//         </View>

//         {/* Today's Overview */}
//         <View style={styles.section}>
//           <ThemedText variant="heading2">Today's Overview</ThemedText>

//           <View style={styles.kpiGrid}>
//             {kpis.map((kpi) => {
//               const Icon = kpi.icon;

//               return (
//                 <KpiCard
//                   key={kpi.title}
//                   title={kpi.title}
//                   value={kpi.value}
//                   description={kpi.description}
//                   icon={<Icon />}
//                   ready={!loading && activeSessionsQuery.data !== undefined}
//                 />
//               );
//             })}

//             <KpiCard
//               title="Available Resources"
//               value={`${availableResourceCount} / ${resources.length}`}
//               description="Ready for customers"
//               icon={<CircleDot />}
//               ready={!loading && activeSessionsQuery.data !== undefined}
//             />
//           </View>
//         </View>

//         {/* Resources */}
//         <View style={styles.section}>
//           <View style={styles.sectionHeader}>
//             <ThemedText variant="heading2">Resources</ThemedText>

//             <ThemedText variant="caption" color="secondary">
//               {resources.length} resources
//             </ThemedText>
//           </View>

//           {loading ? (
//             <View style={styles.resourceGrid}>
//               {/* Large resource cards */}
//               <View style={styles.resourceRow}>
//                 {Array.from({ length: 2 }).map((_, index) => (
//                   <View
//                     key={`large-skeleton-${index}`}
//                     style={styles.resourceItem}
//                   >
//                     <DashboardResourceSkeleton variant="large" />
//                   </View>
//                 ))}
//               </View>

//               {/* Compact resource cards */}
//               <View style={styles.resourceRow}>
//                 {Array.from({ length: 3 }).map((_, index) => (
//                   <View
//                     key={`compact-skeleton-${index}`}
//                     style={styles.resourceItem}
//                   >
//                     <DashboardResourceSkeleton variant="compact" />
//                   </View>
//                 ))}
//               </View>
//             </View>
//           ) : error ? (
//             <ThemedText color="sage">{error}</ThemedText>
//           ) : (
//             <View style={styles.resourceGrid}>
//               <View style={styles.resourceRow}>
//                 {largeResources.map((resource) => (
//                   <View key={resource.id} style={styles.resourceItem}>
//                     <ResourceCard
//                       {...resource}
//                       onPress={() => {
//                         const selected = resources.find(
//                           (item) => item.id === resource.id,
//                         );

//                         if (selected) {
//                           handleResourcePress(selected);
//                         }
//                       }}
//                     />
//                   </View>
//                 ))}
//               </View>

//               <View style={styles.resourceRow}>
//                 {compactResources.map((resource) => (
//                   <View key={resource.id} style={styles.resourceItem}>
//                     <ResourceCard
//                       {...resource}
//                       onPress={() => {
//                         const selected = resources.find(
//                           (item) => item.id === resource.id,
//                         );

//                         if (selected) {
//                           handleResourcePress(selected);
//                         }
//                       }}
//                     />
//                   </View>
//                 ))}
//               </View>
//             </View>
//           )}
//         </View>

//         {/* Today's Bookings */}
//         <View style={styles.section}>
//           <View style={styles.sectionHeader}>
//             <View style={styles.bookingHeading}>
//               <ThemedText variant="heading2">Today's Bookings</ThemedText>

//               <ThemedText variant="caption" color="secondary">
//                 Today's customer sessions and payments
//               </ThemedText>
//             </View>

//             <ThemedButton
//               rightIcon={<ChevronRight size={14} />}
//               title="View All"
//               variant="ghost"
//               size="sm"
//               onPress={() => router.push("/(main)/booking-history")}
//             />
//           </View>

//           <TodaysBookingsTable bookings={bookings} />
//         </View>
//       </ScrollView>

//       {/* Right Operations Panel */}
//       <RightPanel
//         width={290}
//         selectedResource={
//           selectedResource
//             ? {
//                 id: selectedResource.id,
//                 name: selectedResource.name,
//                 ratePerHour: selectedResource.ratePerHour,
//                 status: "occupied",
//               }
//             : undefined
//         }
//       />

//       {/* Shared Start Session Modal */}
//       <StartSessionModal
//         visible={startModalVisible}
//         resources={availableBookingResources}
//         selectedResourceId={selectedResourceId}
//         customerName={customerName}
//         customerPhone={customerPhone}
//         notes={notes}
//         saving={saving}
//         onClose={() => {
//           if (!saving) {
//             setStartModalVisible(false);
//           }
//         }}
//         onStart={() => void handleStartSession()}
//         onSelectResource={setSelectedResourceId}
//         onCustomerNameChange={setCustomerName}
//         onCustomerPhoneChange={setCustomerPhone}
//         onNotesChange={setNotes}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     flexDirection: "row",
//     minWidth: 0,
//     gap: spacing.md,
//   },
//   workspace: {
//     flex: 1,
//     minWidth: 0,
//   },
//   workspaceContent: {
//     padding: spacing.md,
//     gap: spacing.xl,
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     gap: spacing.md,
//   },
//   heading: {
//     flex: 1,
//     gap: spacing.xs,
//   },
//   actions: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: spacing.sm,
//   },
//   section: {
//     gap: spacing.md,
//   },
//   sectionHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     gap: spacing.md,
//   },
//   resourceGrid: {
//     gap: spacing.sm,
//   },
//   resourceRow: {
//     flexDirection: "row",
//     gap: spacing.sm,
//   },
//   resourceItem: {
//     flex: 1,
//     minWidth: 0,
//   },
//   kpiGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: spacing.md,
//   },
//   bookingHeading: {
//     flex: 1,
//     gap: spacing.xs,
//   },
// });

/* eslint-disable react/no-unescaped-entities */

import { useEffect, useMemo, useState } from "react";
import { Alert, ScrollView, View, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

import {
  Play,
  Users,
  IndianRupee,
  ClipboardList,
  Activity,
  CircleDot,
  ChevronRight,
} from "lucide-react-native";

import { useLiveQuery } from "drizzle-orm/expo-sqlite";

import { RightPanel } from "../../components/layout";
import { ThemedButton, ThemedText } from "../../components/shared";

import ResourceCard, {
  type ResourceCardProps,
} from "../../components/dashboard/ResourceCard";
import DashboardResourceSkeleton from "../../components/dashboard/DashboardResourceSkeleton";
import KpiCard from "../../components/dashboard/KpiCard";
import DashboardTableSkeleton from "../../components/dashboard/DashboardTableSkeleton";

import TodaysBookingsTable, {
  type BookingRow,
} from "../../components/dashboard/TodaysBookingsTable";

import StartSessionModal from "../../components/bookings/StartSessionModal";

import type { BookingResource } from "../../components/bookings/types";
import type { Resource } from "../../types";
import type { Session } from "../../types/session";

import {
  useLiveBookingResources,
  useLiveActiveSessions,
  useLiveAllSessions,
} from "../../hooks/useLiveBookings";

import { useDatabase, useDrizzle } from "../../database";
import { bills } from "../../database/schema";
import { sessionService } from "../../services/session.service";
import { useSessionTiming } from "../../hooks/useSessionTiming";

import { spacing } from "../../theme";

// Retain data between Dashboard navigations.
type BillRow = typeof bills.$inferSelect;

let cachedBills: BillRow[] | undefined;
let dashboardHasLoaded = false;

const resourceImages: Record<Resource["id"], ResourceCardProps["image"]> = {
  res_pool_01: require("../../../assets/resources/pool.avif"),
  res_mini_snooker_01: require("../../../assets/resources/snooker.avif"),
  res_big_snooker_01: require("../../../assets/resources/snooker.avif"),
  res_big_snooker_02: require("../../../assets/resources/snooker.avif"),
  res_ps5_01: require("../../../assets/resources/ps5-dualshocks.avif"),
};

const largeResourceIds = new Set(["res_big_snooker_01", "res_big_snooker_02"]);

function parseDate(value?: string | null): Date | null {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatTime(value?: string | null): string {
  const date = parseDate(value);

  if (!date) return "--:--";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function isToday(value?: string | null): boolean {
  const date = parseDate(value);

  if (!date) return false;

  const today = new Date();

  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

function formatCurrency(amount: number): string {
  return `₹${Math.max(0, amount).toLocaleString("en-IN")}`;
}

function getSessionStatus(status: string): {
  label: string;
  variant: BookingRow["variant"];
} {
  switch (status) {
    case "active":
      return { label: "Active", variant: "active" };
    case "paused":
      return { label: "Paused", variant: "info" };
    case "completed":
      return { label: "Completed", variant: "success" };
    case "cancelled":
      return { label: "Cancelled", variant: "error" };
    default:
      return { label: status, variant: "warning" };
  }
}

export default function DashboardScreen() {
  const router = useRouter();

  const db = useDatabase();
  const drizzleDb = useDrizzle();

  // Live database queries.
  const resourcesQuery = useLiveBookingResources();
  const activeSessionsQuery = useLiveActiveSessions();
  const allSessionsQuery = useLiveAllSessions();

  const billsQuery = useLiveQuery(drizzleDb.select().from(bills));

  // Cache bills for subsequent Dashboard visits.
  useEffect(() => {
    if (billsQuery.updatedAt !== undefined) {
      cachedBills = billsQuery.data;
    }
  }, [billsQuery.data, billsQuery.updatedAt]);

  const resourceRows = resourcesQuery.data;
  const activeSessions = activeSessionsQuery.data ?? [];
  const allSessions = allSessionsQuery.data ?? [];
  const allBills =
    billsQuery.updatedAt !== undefined
      ? billsQuery.data
      : (cachedBills ?? []);

  // All four queries must finish before the initial loading state ends.
  const queriesReady =
    resourcesQuery.updatedAt !== undefined &&
    activeSessionsQuery.updatedAt !== undefined &&
    allSessionsQuery.updatedAt !== undefined &&
    billsQuery.updatedAt !== undefined;

  // Show skeletons only on the first Dashboard visit in this app session.
  const [initialLoading, setInitialLoading] = useState(
    () => !dashboardHasLoaded,
  );

  useEffect(() => {
    if (queriesReady && !dashboardHasLoaded) {
      dashboardHasLoaded = true;
      setInitialLoading(false);
    }
  }, [queriesReady]);

  const loading = initialLoading;

  // Convert Drizzle rows into the application's Resource type.
  const resources = useMemo<Resource[]>(
    () =>
      (resourceRows ?? []).map((resource) => ({
        ...resource,
        isActive: Boolean(resource.isActive),
        isMaintenance: Boolean(resource.isMaintenance),
      })) as Resource[],
    [resourceRows],
  );

  // Start session modal state.
  const [startModalVisible, setStartModalVisible] = useState(false);
  const [selectedResourceId, setSelectedResourceId] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [saving, setSaving] = useState(false);

  const [selectedResource, setSelectedResource] = useState<Resource | null>(
    null,
  );

  // Find active sessions by resource.
  const sessionsByResource = useMemo(
    () =>
      new Map(activeSessions.map((session) => [session.resourceId, session])),
    [activeSessions],
  );

  const { billing, now } = useSessionTiming(activeSessions as Session[]);

  // Resources available for new sessions.
  const availableBookingResources = useMemo<BookingResource[]>(
    () =>
      resources
        .filter(
          (resource) =>
            resource.isActive &&
            !resource.isMaintenance &&
            !sessionsByResource.has(resource.id),
        )
        .map((resource) => ({
          id: resource.id,
          name: resource.name,
          type: resource.type,
          ratePerHour: resource.ratePerHour,
          isActive: resource.isActive,
          isMaintenance: resource.isMaintenance,
        })),
    [resources, sessionsByResource],
  );

  const availableResourceCount = availableBookingResources.length;

  // Today's sessions and bills.
  const todaysSessions = useMemo(
    () => allSessions.filter((session) => isToday(session.startedAt)),
    [allSessions],
  );

  const todaysBills = useMemo(
    () => allBills.filter((bill) => isToday(bill.createdAt)),
    [allBills],
  );

  const todaysRevenue = useMemo(
    () => todaysBills.reduce((total, bill) => total + bill.totalAmount, 0),
    [todaysBills],
  );

  // Open the start session modal.
  const openStartSession = () => {
    if (loading || !queriesReady) {
      return;
    }

    if (availableBookingResources.length === 0) {
      Alert.alert(
        "No resources available",
        "All resources are currently occupied or unavailable.",
      );
      return;
    }

    setSelectedResourceId(availableBookingResources[0].id);

    setCustomerName("");
    setCustomerPhone("");
    setNotes("");

    setStartModalVisible(true);
  };

  // Start session using the existing service.
  const handleStartSession = async () => {
    if (!selectedResourceId) {
      Alert.alert("Select a resource", "Please choose an available resource.");
      return;
    }

    setSaving(true);

    try {
      await sessionService.start(db, {
        resourceId: selectedResourceId,
        customerName: customerName.trim() || null,
        customerPhone: customerPhone.trim() || null,
        notes: notes.trim() || null,
      });

      setStartModalVisible(false);
      setSelectedResource(null);
    } catch (err) {
      Alert.alert(
        "Could not start session",
        err instanceof Error ? err.message : "Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleResourcePress = (resource: Resource) => {
    setSelectedResource(resource);
  };

  // Build resource cards from live resources and sessions.
  const resourceCards: ResourceCardProps[] = useMemo(
    () =>
      resources
        .filter((resource) => resource.isActive)
        .map((resource) => {
          const session = sessionsByResource.get(resource.id);
          const sessionStatus = session?.status;

          const status: ResourceCardProps["status"] = resource.isMaintenance
            ? "maintenance"
            : sessionStatus === "paused"
              ? "paused"
              : sessionStatus === "active"
                ? "occupied"
                : "available";

          return {
            id: resource.id,
            name: resource.name,
            image:
              resourceImages[resource.id] ??
              require("../../../assets/resources/snooker.avif"),
            ratePerHour: resource.ratePerHour,
            status,
            session:
              session && (sessionStatus === "active" || sessionStatus === "paused")
                ? {
                    startedAt: session.startedAt,
                    originalStartedAt: session.originalStartedAt ?? session.startedAt,
                    updatedAt: session.updatedAt,
                    totalPausedSeconds: session.totalPausedSeconds ?? 0,
                    rateSnapshot: session.rateSnapshot,
                    status: sessionStatus,
                  }
                : undefined,
            billing: session ? billing[session.id] : undefined,
            now,
            variant: largeResourceIds.has(resource.id) ? "large" : "compact",
          };
        }),
    [resources, sessionsByResource, billing, now],
  );

  const largeResources = resourceCards.filter(
    (resource) => resource.variant === "large",
  );

  const compactResources = resourceCards.filter(
    (resource) => resource.variant === "compact",
  );

  // Build today's bookings table from session records.
  const bookingRows: BookingRow[] = useMemo(() => {
    const resourceNames = new Map(
      resources.map((resource) => [resource.id, resource.name]),
    );

    return todaysSessions.map((session) => {
      const status = getSessionStatus(session.status);

      return {
        id: session.bookingNumber,
        resource: resourceNames.get(session.resourceId) ?? "Unknown Resource",
        customer: session.customerName?.trim() || "Walk-in Customer",
        startTime: formatTime(session.startedAt),
        endTime: session.endedAt ? formatTime(session.endedAt) : "--:--",
        amount: formatCurrency(session.totalAmount),
        status: status.label,
        variant: status.variant,
      };
    });
  }, [todaysSessions, resources]);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.workspace}
        contentContainerStyle={styles.workspaceContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.heading}>
            <ThemedText variant="heading1">Dashboard</ThemedText>

            <ThemedText variant="bodySmall" color="secondary">
              Overview of your club's activity and operations.
            </ThemedText>
          </View>

          <View style={styles.actions}>
            <ThemedButton
              title="Start Session"
              variant="primary"
              size="md"
              leftIcon={<Play size={16} />}
              onPress={openStartSession}
              disabled={loading || !queriesReady}
            />

            <ThemedButton
              title="Add to Waitlist"
              variant="secondary"
              size="md"
              leftIcon={<Users size={16} />}
              onPress={() => router.push("/(main)/waitlist")}
            />
          </View>
        </View>

        {/* Today's Overview */}
        <View style={styles.section}>
          <ThemedText variant="heading2">Today's Overview</ThemedText>

          <View style={styles.kpiGrid}>
            <KpiCard
              title="Today's Revenue"
              value={formatCurrency(todaysRevenue)}
              description="Total collection today"
              icon={<IndianRupee />}
              ready={!loading}
            />

            <KpiCard
              title="Sessions"
              value={String(todaysSessions.length)}
              description="Sessions handled today"
              icon={<ClipboardList />}
              ready={!loading}
            />

            <KpiCard
              title="Active Sessions"
              value={String(activeSessions.length)}
              description="Currently running"
              icon={<Activity />}
              ready={!loading}
            />

            <KpiCard
              title="Available Resources"
              value={`${availableResourceCount} / ${resources.length}`}
              description="Ready for customers"
              icon={<CircleDot />}
              ready={!loading}
            />
          </View>
        </View>

        {/* Resources */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText variant="heading2">Resources</ThemedText>

            <ThemedText variant="caption" color="secondary">
              {loading ? "Loading..." : `${resources.length} resources`}
            </ThemedText>
          </View>

          {loading ? (
            <View style={styles.resourceGrid}>
              <View style={styles.resourceRow}>
                {Array.from({ length: 2 }).map((_, index) => (
                  <View
                    key={`large-skeleton-${index}`}
                    style={styles.resourceItem}
                  >
                    <DashboardResourceSkeleton variant="large" />
                  </View>
                ))}
              </View>

              <View style={styles.resourceRow}>
                {Array.from({ length: 3 }).map((_, index) => (
                  <View
                    key={`compact-skeleton-${index}`}
                    style={styles.resourceItem}
                  >
                    <DashboardResourceSkeleton variant="compact" />
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.resourceGrid}>
              <View style={styles.resourceRow}>
                {largeResources.map((resource) => (
                  <View key={resource.id} style={styles.resourceItem}>
                    <ResourceCard
                      {...resource}
                      onPress={() => {
                        const selected = resources.find(
                          (item) => item.id === resource.id,
                        );

                        if (selected) {
                          handleResourcePress(selected);
                        }
                      }}
                    />
                  </View>
                ))}
              </View>

              <View style={styles.resourceRow}>
                {compactResources.map((resource) => (
                  <View key={resource.id} style={styles.resourceItem}>
                    <ResourceCard
                      {...resource}
                      onPress={() => {
                        const selected = resources.find(
                          (item) => item.id === resource.id,
                        );

                        if (selected) {
                          handleResourcePress(selected);
                        }
                      }}
                    />
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Today's Bookings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.bookingHeading}>
              <ThemedText variant="heading2">Today's Bookings</ThemedText>

              <ThemedText variant="caption" color="secondary">
                Today's customer sessions and payments
              </ThemedText>
            </View>

            <ThemedButton
              rightIcon={<ChevronRight size={14} />}
              title="View All"
              variant="ghost"
              size="sm"
              onPress={() => router.push("/(main)/booking-history")}
            />
          </View>

          {loading ? (
            <DashboardTableSkeleton />
          ) : (
            <TodaysBookingsTable bookings={bookingRows} />
          )}
        </View>
      </ScrollView>

      {/* Right Operations Panel */}
      <RightPanel
        width={290}
        selectedResource={
          selectedResource
            ? {
                id: selectedResource.id,
                name: selectedResource.name,
                ratePerHour: selectedResource.ratePerHour,
                status: "occupied",
              }
            : undefined
        }
      />

      {/* Start Session Modal */}
      <StartSessionModal
        visible={startModalVisible}
        resources={availableBookingResources}
        selectedResourceId={selectedResourceId}
        customerName={customerName}
        customerPhone={customerPhone}
        notes={notes}
        durationMinutes={null}
        saving={saving}
        onClose={() => {
          if (!saving) {
            setStartModalVisible(false);
          }
        }}
        onStart={() => void handleStartSession()}
        onSelectResource={setSelectedResourceId}
        onCustomerNameChange={setCustomerName}
        onCustomerPhoneChange={setCustomerPhone}
        onNotesChange={setNotes}
        onDurationChange={() => {}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    minWidth: 0,
    gap: spacing.md,
  },
  workspace: {
    flex: 1,
    minWidth: 0,
  },
  workspaceContent: {
    padding: spacing.md,
    gap: spacing.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  heading: {
    flex: 1,
    gap: spacing.xs,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  resourceGrid: {
    gap: spacing.sm,
  },
  resourceRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  resourceItem: {
    flex: 1,
    minWidth: 0,
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  bookingHeading: {
    flex: 1,
    gap: spacing.xs,
  },
});
