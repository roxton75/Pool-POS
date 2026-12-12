/* eslint-disable react-hooks/exhaustive-deps */

import React, { useCallback, useEffect, useMemo, useState } from "react";

import { Alert, ScrollView, StyleSheet, View } from "react-native";

import { RightPanel } from "../../components/layout";
//import { ThemedText } from "../../components/shared";
import { useDatabase } from "../../database";
import {
  useLiveActiveSessions,
  useLiveBookingResources,
} from "../../hooks/useLiveBookings";

import { sessionService } from "../../services/session.service";
import { sessionTimeoutService } from "../../services/sessionTimeout.service";
import { useSessionTiming } from "../../hooks/useSessionTiming";
import { getSessionTiming } from "../../stores/useSessionTimingStore";
import { spacing } from "../../theme";
import { useToast } from "../../services/toast.service";

import BookingHeader from "../../components/bookings/BookingHeader";
import BookingStats from "../../components/bookings/BookingStats";
import BookingResourceGrid from "../../components/bookings/BookingResourceGrid";
import ActiveSessionsSection from "../../components/bookings/ActiveSessionsSection";
import StartSessionModal from "../../components/bookings/StartSessionModal";

import type {
  BookingResource,
  Session,
  SessionStatus,
  BillingSnapshot,
  SessionAction,
} from "../../components/bookings/types";

// Show skeletons only on the first Bookings visit in this app session.
let bookingsHasLoaded = false;

export default function BookingsScreen() {
  const db = useDatabase();
  // Live database queries
  const resourceQuery = useLiveBookingResources();
  const sessionQuery = useLiveActiveSessions();

  // Initialize session timeout service with database
  useEffect(() => {
    sessionTimeoutService.initialize(db).catch(console.error);
  }, [db]);

  const resourceRows = resourceQuery.data ?? [];
  const sessionRows = sessionQuery.data ?? [];

  // Map database rows to UI types
  const resources = useMemo<BookingResource[]>(
    () =>
      resourceRows.map((row) => ({
        id: row.id,
        name: row.name,
        type: row.type,
        ratePerHour: row.ratePerHour,
        isActive: row.isActive === 1,
        isMaintenance: row.isMaintenance === 1,
      })),
    [resourceRows],
  );

  const sessions = useMemo<Session[]>(
    () =>
      sessionRows.map((row) => ({
        id: row.id,
        bookingNumber: row.bookingNumber,
        resourceId: row.resourceId,
        customerId: row.customerId,
        customerName: row.customerName,
        customerPhone: row.customerPhone,
        status: row.status as Session["status"],
        rateSnapshot: row.rateSnapshot,
        gracePeriodSnapshot: row.gracePeriodSnapshot,
        startedAt: row.startedAt,
        originalStartedAt: row.originalStartedAt ?? row.startedAt,
        endedAt: row.endedAt,
        totalPausedSeconds: row.totalPausedSeconds,
        totalAmount: row.totalAmount,
        durationMinutes: row.durationMinutes,
        notes: row.notes,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      })),
    [sessionRows],
  );

  // Map session rows to properly typed Session objects
  const typedSessions = useMemo<Session[]>(
    () =>
      sessionRows.map((row) => ({
        id: row.id,
        bookingNumber: row.bookingNumber,
        resourceId: row.resourceId,
        customerId: row.customerId,
        customerName: row.customerName,
        customerPhone: row.customerPhone,
        status: row.status as SessionStatus,
        rateSnapshot: row.rateSnapshot,
        gracePeriodSnapshot: row.gracePeriodSnapshot,
        startedAt: row.startedAt,
        originalStartedAt: row.originalStartedAt ?? row.startedAt,
        endedAt: row.endedAt,
        totalPausedSeconds: row.totalPausedSeconds,
        totalAmount: row.totalAmount,
        durationMinutes: row.durationMinutes,
        notes: row.notes,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      })),
    [sessionRows],
  );

  const { billing, now } = useSessionTiming(typedSessions);
  const [busySessionId, setBusySessionId] = useState<string | null>(null);
  const [resourcesLoaded, setResourcesLoaded] = useState(
    () => bookingsHasLoaded,
  );
  const toast = useToast();

  useEffect(() => {
    if (resourceQuery.data === undefined) return;

    if (bookingsHasLoaded) return;

    // Keep skeleton visible briefly to avoid a flash.
    const timeout = setTimeout(() => {
      bookingsHasLoaded = true;
      setResourcesLoaded(true);
    }, 600);

    return () => clearTimeout(timeout);
  }, [resourceQuery.data]);

  // Register toast callback and schedule auto-ends for active sessions when session data loads
  useEffect(() => {
    if (sessionQuery.data === undefined) return;

    // Register toast callback for auto-end notifications
    sessionTimeoutService.setShowToastCallback((bookingNumber, resourceId) => {
      toast.show(
        `Session ${bookingNumber} auto-ended. Please complete payment.`,
        { duration: 5000, type: "info" }
      );
    });

    // Schedule auto-ends for all active sessions
    sessions.forEach((session) => {
      if (session.status === "active") {
        sessionTimeoutService.scheduleAutoEnd(session);
      }
    });

    // Cleanup on unmount
    return () => {
      sessionTimeoutService.cleanup();
    };
  }, [sessionQuery.data]);

  const [selectedResource, setSelectedResource] =
    useState<BookingResource | null>(null);

  const [bookingDetail, setBookingDetail] = useState<{
    session: Session;
    resource: { id: string; name: string; ratePerHour: number; type: string };
    billing: BillingSnapshot | undefined;
    now: number;
    onAction: (action: "pause" | "resume" | "complete" | "cancel" | "close") => void;
    onUpdateTime: (minutes: number | null) => void;
    onAddFood: () => void;
  } | null>(null);

  const [startModalVisible, setStartModalVisible] = useState(false);
  const [selectedResourceId, setSelectedResourceId] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [durationMinutes, setDurationMinutes] = useState<number | null>(null);

  const [saving, setSaving] = useState(false);
  // Resource/session calculations
  const activeByResource = useMemo(() => {
    const map = new Map<string, Session>();

    for (const session of sessions) {
      map.set(session.resourceId, session);
    }

    return map;
  }, [sessions]);

  const availableResources = useMemo(
    () =>
      resources.filter(
        (resource) =>
          resource.isActive &&
          !resource.isMaintenance &&
          !activeByResource.has(resource.id),
      ),
    [resources, activeByResource],
  );

  const runningCount = sessions.filter(
    (session) => session.status === "active",
  ).length;

  const pausedCount = sessions.filter(
    (session) => session.status === "paused",
  ).length;

  const availableCount = resources.filter(
    (resource) =>
      resource.isActive &&
      !resource.isMaintenance &&
      !sessions.some((session) => session.resourceId === resource.id),
  ).length;

  const totalCount = resources.length;

  // Start session modal
  const openStartModal = useCallback(
    (resourceId?: string) => {
      setSelectedResourceId(resourceId ?? availableResources[0]?.id ?? "");

      setCustomerName("");
      setCustomerPhone("");
      setNotes("");
      setDurationMinutes(null);
      setStartModalVisible(true);
    },
    [availableResources],
  );

  const handleResourcePress = (resource: BookingResource) => {
    const session = activeByResource.get(resource.id);

    if (session) {
      setSelectedResource(resource);
      setBookingDetail({
        session,
        resource: {
          id: resource.id,
          name: resource.name,
          ratePerHour: resource.ratePerHour,
          type: resource.type,
        },
        billing: billing[session.id],
        now,
        onAction: async (action) => {
          if (action === "close") {
            setBookingDetail(null);
            return;
          }
          await runSessionAction(session, action);
        },
        onUpdateTime: async (minutes) => {
          // Update duration in RightPanel
          // This would need a service call to update the session
        },
        onAddFood: () => {
          // TODO: Open food menu
        },
      });
      return;
    }

    if (resource.isActive && !resource.isMaintenance) {
      openStartModal(resource.id);
    }
  };

  // Optimistic session creation - close modal immediately, persist in background
  const handleStart = async () => {
    if (!selectedResourceId) {
      Alert.alert("Select a resource", "Choose an available table or console.");
      return;
    }

    // Prevent duplicate submissions
    if (saving) return;

    // Find the selected resource for optimistic update
    const selectedResource = availableResources.find(
      (r) => r.id === selectedResourceId,
    );
    if (!selectedResource) {
      Alert.alert("Resource not available", "Please select another resource.");
      return;
    }

    // Clear form fields immediately
    setCustomerName("");
    setCustomerPhone("");
    setNotes("");
    setDurationMinutes(null);
    setSelectedResourceId("");
    setStartModalVisible(false); // Close modal immediately

    // Create optimistic session for immediate UI update
    // const now = new Date().toISOString();
    // const optimisticSession: Session = {
    //   id: `sess_optimistic_${Date.now()}`,
    //   bookingNumber: `QZ-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(100000 + Math.random() * 900000)}`,
    //   resourceId: selectedResourceId,
    //   customerId: null,
    //   customerName: customerName.trim() || null,
    //   customerPhone: customerPhone.trim() || null,
    //   status: "active",
    //   rateSnapshot: selectedResource.ratePerHour,
    //   gracePeriodSnapshot: 5,
    //   startedAt: now,
    //   originalStartedAt: now,
    //   endedAt: null,
    //   totalPausedSeconds: 0,
    //   totalAmount: 0,
    //   durationMinutes: durationMinutes, // Include duration selection
    //   notes: notes.trim() || null,
    //   createdAt: now,
    //   updatedAt: now,
    // };

    // // Optimistically add session to UI state
    // const previousSessions = sessions;
    // const previousResources = resources;

    // Update sessions array optimistically
    // Note: We can't directly mutate the LiveQuery state, so we'll let the DB update trigger it
    // But we can track the optimistic session locally for immediate display

    setSaving(true);

    try {
      // Persist in background
      await sessionService.start(db, {
        resourceId: selectedResourceId,
        customerName: customerName.trim() || null,
        customerPhone: customerPhone.trim() || null,
        notes: notes.trim() || null,
        durationMinutes: durationMinutes,
      });
      // LiveQuery will automatically update sessions from DB
    } catch (err) {
      // Rollback: show error, user can retry
      Alert.alert(
        "Could not start session",
        err instanceof Error ? err.message : "Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Session actions
  const runSessionAction = async (session: Session, action: SessionAction) => {
    const actionLabel = action;

    const execute = async () => {
      setBusySessionId(session.id);

      try {
        if (action === "pause") {
          await sessionService.pause(db, session.id);
        }

        if (action === "resume") {
          await sessionService.resume(db, session.id);
        }

        if (action === "complete") {
          const result = await sessionService.complete(db, session.id);

          toast.show(
            `Session ${session.bookingNumber} completed. Bill ${result.bill.billNumber} - ₹${result.bill.totalAmount.toLocaleString("en-IN")}`,
            { duration: 4000, type: "success" }
          );
        }

        if (action === "cancel") {
          await sessionService.cancel(db, session.id);
        }
      } catch (err) {
        toast.show(
          `Could not ${actionLabel} session: ${err instanceof Error ? err.message : "Please try again."}`,
          { type: "error", duration: 4000 }
        );
      } finally {
        setBusySessionId(null);
      }
    };

    if (action === "complete" || action === "cancel") {
      Alert.alert(
        action === "complete"
          ? "Complete this session?"
          : "Cancel this session?",
        action === "complete"
          ? "The final amount will be calculated and a bill will be created."
          : "This session will be marked as cancelled.",
        [
          {
            text: "Keep session",
            style: "cancel",
          },
          {
            text: action === "complete" ? "Complete" : "Cancel session",
            style: action === "cancel" ? "destructive" : "default",
            onPress: () => void execute(),
          },
        ],
      );

      return;
    }

    void execute();
  };

  return (
    <View style={styles.container}>
      {/* Main workspace */}
      <ScrollView
        style={styles.workspace}
        contentContainerStyle={styles.workspaceContent}
        showsVerticalScrollIndicator={false}
      >
        <BookingHeader
          onNewSession={() => openStartModal()}
          disabled={availableResources.length === 0}
        />

        <BookingStats
          available={availableCount}
          running={runningCount}
          paused={pausedCount}
          total={totalCount}
          ready={
            resourceQuery.data !== undefined && sessionQuery.data !== undefined
          }
        />
        <BookingResourceGrid
          resources={resources}
          sessions={sessions}
          billing={billing}
          loading={!resourcesLoaded}
          now={now}
          onResourcePress={handleResourcePress}
          onLayout={(e) => {
            console.log("Resources layout:", e.nativeEvent.layout);
          }}
        />

        <ActiveSessionsSection
          sessions={sessions}
          resources={resources}
          billing={billing}
          now={now}
          busySessionId={busySessionId}
          onAction={runSessionAction}
          onSelectSession={(session) => {
            const resource = resources.find(
              (item) => item.id === session.resourceId,
            );

            if (resource) {
              setSelectedResource(resource);
              setBookingDetail({
                session,
                resource: {
                  id: resource.id,
                  name: resource.name,
                  ratePerHour: resource.ratePerHour,
                  type: resource.type,
                },
                billing: billing[session.id],
                now,
                onAction: async (action) => {
                  if (action === "close") {
                    setBookingDetail(null);
                    return;
                  }
                  await runSessionAction(session, action);
                },
                onUpdateTime: async (minutes) => {
                  // TODO: Implement update time
                },
                onAddFood: () => {
                  // TODO: Open food menu
                },
              });
            }
          }}
          // onLayout={(e) => {
          //   console.log("ActiveSessions layout:", e.nativeEvent.layout);
          // }}
        />

        {/* Testing: Always render ActiveSessionsSection to verify rendering */}
      </ScrollView>

      {/* Right operations panel */}
      <RightPanel
        screen="bookings"
        width={290}
        selectedResource={
          selectedResource
            ? {
                id: selectedResource.id,
                name: selectedResource.name,
                ratePerHour: selectedResource.ratePerHour,
                elapsedMinutes: Math.floor(
                  (() => {
                    const session = activeByResource.get(selectedResource.id);
                    return session
                      ? (billing[session.id] ?? getSessionTiming(session, now))
                          .billableSeconds
                      : 0;
                  })() / 60,
                ),
                amountDue: (() => {
                  const session = activeByResource.get(selectedResource.id);
                  return session
                    ? (billing[session.id] ?? getSessionTiming(session, now))
                        .totalAmount
                    : 0;
                })(),
                status:
                  activeByResource.get(selectedResource.id)?.status === "paused"
                    ? ("paused" as const)
                    : ("occupied" as const),
              }
            : undefined
        }
        bookingDetail={bookingDetail}
      />

      {/* Start session modal */}
      <StartSessionModal
        visible={startModalVisible}
        resources={availableResources}
        selectedResourceId={selectedResourceId}
        customerName={customerName}
        customerPhone={customerPhone}
        notes={notes}
        durationMinutes={durationMinutes}
        saving={saving}
        onClose={() => setStartModalVisible(false)}
        onStart={() => void handleStart()}
        onSelectResource={setSelectedResourceId}
        onCustomerNameChange={setCustomerName}
        onCustomerPhoneChange={setCustomerPhone}
        onNotesChange={setNotes}
        onDurationChange={setDurationMinutes}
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
    paddingBottom: spacing["5xl"],
    gap: spacing.lg,
  },
  error: {
    gap: spacing.sm,
  },
});