/* eslint-disable import/no-duplicates */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";

import { useDrizzle } from "../../database";
import { bills } from "../../database/schema";
import {
  useLiveAllSessions,
  useLiveBookingResources,
} from "../../hooks/useLiveBookings";

import BookingHistoryHeader from "../../components/booking-history/BookingHistoryHeader";
import BookingHistoryTable, {
  type BookingHistoryRow,
} from "../../components/booking-history/BookingHistoryTable";

import { spacing } from "../../theme";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
} from "react-native-reanimated";

import BookingHistoryTableSkeleton from "../../components/booking-history/BookingHistoryTableSkeleton";
import { darkColors, lightColors, useTheme } from "../../theme";

function parseDate(value?: string | null): Date | null {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value: string): string {
  const date = parseDate(value);

  if (!date) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value?: string | null): string {
  const date = parseDate(value);

  if (!date) return "—";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatDuration(seconds: number): string {
  const totalMinutes = Math.max(0, Math.floor(seconds / 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes}m`;

  return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
}

export default function BookingHistoryScreen() {
  const drizzleDb = useDrizzle();

  const [search, setSearch] = useState("");

  const { progress } = useTheme();

  const screenStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [darkColors.background, lightColors.background],
    ),
  }));

  // Live database queries.
  const sessionsQuery = useLiveAllSessions();
  const resourcesQuery = useLiveBookingResources();
  const billsQuery = useLiveQuery(drizzleDb.select().from(bills));

  const sessionRows = sessionsQuery.data ?? [];
  const resourceRows = resourcesQuery.data ?? [];
  const billRows = billsQuery.data ?? [];

  const loading =
    sessionsQuery.updatedAt === undefined ||
    resourcesQuery.updatedAt === undefined ||
    billsQuery.updatedAt === undefined;

  // Map resource IDs to their names.
  const resourceNames = useMemo(
    () => new Map(resourceRows.map((resource) => [resource.id, resource.name])),
    [resourceRows],
  );

  // Map session IDs to their final bill totals.
  const billTotals = useMemo(
    () =>
      new Map(
        billRows
          .filter((bill) => bill.sessionId)
          .map((bill) => [bill.sessionId!, bill.totalAmount]),
      ),
    [billRows],
  );

  // Build historical booking rows.
  const bookings = useMemo<BookingHistoryRow[]>(() => {
    return sessionRows
      .filter(
        (session) =>
          session.status === "completed" || session.status === "cancelled",
      )
      .map((session) => {
        const start = parseDate(session.startedAt);
        const end = parseDate(session.endedAt);

        const elapsedSeconds =
          start && end
            ? Math.max(
                0,
                Math.floor((end.getTime() - start.getTime()) / 1000) -
                  (session.totalPausedSeconds ?? 0),
              )
            : 0;

        return {
          id: session.id,
          bookingNumber: session.bookingNumber,
          customer: session.customerName?.trim() || "Walk-in Customer",
          phone: session.customerPhone ?? "",
          resource: resourceNames.get(session.resourceId) ?? "Unknown Resource",
          date: formatDate(session.startedAt),
          duration: formatDuration(elapsedSeconds),
          startTime: formatTime(session.startedAt),
          endTime: formatTime(session.endedAt),
          amount: billTotals.get(session.id) ?? session.totalAmount ?? 0,
          status: session.status as "completed" | "cancelled",
        };
      });
  }, [sessionRows, resourceNames, billTotals]);

  // Real-time local search.
  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return bookings;

    return bookings.filter((booking) =>
      [
        booking.bookingNumber,
        booking.customer,
        booking.phone,
        booking.resource,
        booking.date,
        booking.duration,
        booking.status,
        String(booking.amount),
      ].some((field) => field.toLowerCase().includes(query)),
    );
  }, [bookings, search]);

  return (
    <Animated.View style={[styles.container, screenStyle]}>
      <View style={styles.content}>
        <BookingHistoryHeader search={search} onSearchChange={setSearch} />

        <View style={styles.tableWrapper}>
          {loading ? (
            <BookingHistoryTableSkeleton />
          ) : (
            <BookingHistoryTable bookings={filteredBookings} />
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minWidth: 0,
  },
  content: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.lg,
    minHeight: 0,
  },
  tableWrapper: {
    flex: 1,
    minHeight: 0,
  },
});
